"""Pipeline de procesamiento de capturas INE.

Etapas: calidad de imagen (re-captura tecnica), lectura de codigos,
OCR de campos impresos y comparacion facial selfie-contra-documento.
Ninguna etapa rechaza identidad: solo pide repetir capturas cuando
tecnicamente no son procesables. Requiere el binario del sistema
`tesseract-ocr` (idiomas spa+eng) y modelos YuNet/SFace en
`FACE_MODELS_DIR` (ver settings).
"""
import re
from dataclasses import dataclass, field

import cv2
import numpy as np
from django.conf import settings

MIN_DIMENSION = 600
BLUR_VARIANCE_MIN = 100
BRIGHTNESS_MIN = 40
FACE_MIN_AREA_RATIO = 0.08

_CURP_RE = re.compile(r"\b[A-Z]{4}\d{6}[HM][A-Z]{5}[0-9A-Z]\d\b")
_CLAVE_RE = re.compile(r"\b[A-Z]{6}\d{8}[0-9A-Z]\d\b")
_VIGENCIA_RE = re.compile(r"\b(20\d{2})\s*[-–]\s*(20\d{2})\b")
_LONG_DIGITS_RE = re.compile(r"\b\d{13,20}\b")


class TechnicalRecaptureError(ValueError):
    """La captura no es procesable; debe repetirse (no es un rechazo)."""

    def __init__(self, stage):
        super().__init__(stage)
        self.stage = stage


@dataclass
class ProcessingResult:
    extracted: dict = field(default_factory=dict)
    ocr_confidence: float | None = None
    qr_read: bool = False
    face_match_score: float | None = None


def _decode(fileobj):
    raw = fileobj.read()
    if hasattr(fileobj, "seek"):
        fileobj.seek(0)
    img = cv2.imdecode(np.frombuffer(raw, dtype=np.uint8), cv2.IMREAD_COLOR)
    if img is None:
        raise TechnicalRecaptureError("decode")
    return img


def _check_quality(name, img):
    height, width = img.shape[:2]
    if min(height, width) < MIN_DIMENSION:
        raise TechnicalRecaptureError(f"{name}_size")
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    if cv2.Laplacian(gray, cv2.CV_64F).var() < BLUR_VARIANCE_MIN:
        raise TechnicalRecaptureError(f"{name}_blur")
    # Sin techo de brillo: el documento real es claro y una imagen
        # casi blanca vacia ya la caza la nitidez (varianza ~0).
    if float(gray.mean()) < BRIGHTNESS_MIN:
        raise TechnicalRecaptureError(f"{name}_brightness")


def _rectify_document(img):
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    blurred = cv2.GaussianBlur(gray, (5, 5), 0)
    edges = cv2.Canny(blurred, 50, 150)
    contours, _ = cv2.findContours(
        edges, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE
    )
    if not contours:
        return img
    largest = max(contours, key=cv2.contourArea)
    peri = cv2.arcLength(largest, True)
    approx = cv2.approxPolyDP(largest, 0.02 * peri, True)
    if len(approx) != 4:
        return img
    points = approx.reshape(4, 2).astype("float32")
    order = np.zeros((4, 2), dtype="float32")
    sums = points.sum(axis=1)
    diffs = np.diff(points, axis=1).ravel()
    order[0] = points[np.argmin(sums)]
    order[2] = points[np.argmax(sums)]
    order[1] = points[np.argmin(diffs)]
    order[3] = points[np.argmax(diffs)]
    return cv2.warpPerspective(
        img, cv2.getPerspectiveTransform(order, np.array(
            [[0, 0], [999, 0], [999, 629], [0, 629]], dtype="float32"
        )), (1000, 630),
    )


def _read_codes(img):
    try:
        import zxingcpp

        results = zxingcpp.read_barcodes(img)
        return len(results) > 0
    except Exception:  # noqa: BLE001 - la decodificacion QR es opcional por modelo
        return False


def _ocr(img):
    import pytesseract

    text = pytesseract.image_to_string(img, lang="spa+eng", config="--psm 6")
    data = pytesseract.image_to_data(
        img, lang="spa+eng", config="--psm 6",
        output_type=pytesseract.Output.DICT,
    )
    confs = [int(c) for c in data.get("conf", []) if str(c) != "-1"]
    confidence = sum(confs) / len(confs) if confs else None
    return text, confidence


def _extract_fields(front_text, back_text):
    extracted = {}
    upper_front = front_text.upper()
    curp = _CURP_RE.search(upper_front)
    if curp:
        extracted["curp"] = curp.group(0)
    clave = _CLAVE_RE.search(upper_front)
    if clave:
        extracted["clave_elector"] = clave.group(0)
    vigencia = _VIGENCIA_RE.search(upper_front)
    if vigencia:
        extracted["vigencia"] = f"{vigencia.group(1)}-{vigencia.group(2)}"

    # Nombre: lineas posteriores a la etiqueta NOMBRE, antes de DOMICILIO/CURP.
    lines = [line.strip() for line in upper_front.splitlines() if line.strip()]
    for index, line in enumerate(lines):
        if line == "NOMBRE" and index + 1 < len(lines):
            name_lines = []
            for following in lines[index + 1: index + 4]:
                if any(
                    key in following
                    for key in ("DOMICILIO", "CURP", "CLAVE", "FECHA")
                ):
                    break
                name_lines.append(following)
            if name_lines:
                extracted["name"] = " ".join(name_lines).title()
            break

    digits = _LONG_DIGITS_RE.search(back_text.replace(" ", ""))
    if not digits:
        digits = _LONG_DIGITS_RE.search(back_text)
    if digits:
        extracted["cic"] = digits.group(0)
    return extracted


_detector = None
_recognizer = None


def _face_models():
    global _detector, _recognizer
    import os

    models_dir = getattr(settings, "FACE_MODELS_DIR", "")
    yunet = os.path.join(models_dir, "face_detection_yunet.onnx")
    sface = os.path.join(models_dir, "face_recognition_sface.onnx")
    if not (os.path.exists(yunet) and os.path.exists(sface)):
        raise TechnicalRecaptureError("face_models_unavailable")
    if _detector is None:
        _detector = cv2.FaceDetectorYN_create(yunet, "", (320, 320), 0.6, 0.3, 5000)
    if _recognizer is None:
        _recognizer = cv2.FaceRecognizerSF_create(sface, "")
    return _detector, _recognizer


def _detect_face(img):
    detector, _ = _face_models()
    detector.setInputSize((img.shape[1], img.shape[0]))
    _, faces = detector.detect(img)
    if faces is None or len(faces) == 0:
        raise TechnicalRecaptureError("face_not_found")
    face = max(faces, key=lambda f: f[2] * f[3])
    area_ratio = (face[2] * face[3]) / (img.shape[0] * img.shape[1])
    if area_ratio < FACE_MIN_AREA_RATIO:
        raise TechnicalRecaptureError("face_too_small")
    return face


def _face_embedding(img, face):
    _, recognizer = _face_models()
    aligned = recognizer.alignCrop(img, face)
    return recognizer.feature(aligned).flatten()


def _face_match_score(document_img, selfie_img):
    emb_document = _face_embedding(document_img, _detect_face(document_img))
    emb_selfie = _face_embedding(selfie_img, _detect_face(selfie_img))
    denom = np.linalg.norm(emb_document) * np.linalg.norm(emb_selfie)
    if denom == 0:
        return None
    return round(float(np.dot(emb_document, emb_selfie) / denom), 4)


def process_verification_images(front_file, back_file, selfie_file):
    """Procesa las tres capturas; lanza TechnicalRecaptureError si una
    etapa tecnica falla. Nunca decide identidad."""
    front = _decode(front_file)
    back = _decode(back_file)
    selfie = _decode(selfie_file)

    _check_quality("front", front)
    _check_quality("back", back)
    _check_quality("selfie", selfie)

    front_rectified = _rectify_document(front)
    back_rectified = _rectify_document(back)

    qr_read = _read_codes(back_rectified) or _read_codes(front_rectified)

    front_text, front_conf = _ocr(front_rectified)
    back_text, back_conf = _ocr(back_rectified)
    confidences = [c for c in (front_conf, back_conf) if c is not None]
    ocr_confidence = (
        round(sum(confidences) / len(confidences), 2) if confidences else None
    )

    face_score = _face_match_score(front_rectified, selfie)

    return ProcessingResult(
        extracted=_extract_fields(front_text, back_text),
        ocr_confidence=ocr_confidence,
        qr_read=bool(qr_read),
        face_match_score=face_score,
    )
