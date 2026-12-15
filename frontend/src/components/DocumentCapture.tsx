import { useEffect, useRef, useState } from "react";
import { Button } from "./Button";

export interface CapturedDocuments {
  front: File | null;
  back: File | null;
  selfie: File | null;
  captureMode: "live" | "upload";
  livenessPassed: boolean | null;
}

type CaptureSide = "front" | "back" | "selfie";

const SIDE_LABELS: Record<CaptureSide, string> = {
  front: "Anverso de la INE",
  back: "Reverso de la INE",
  selfie: "Selfie",
};

const SIDE_GUIDE: Record<CaptureSide, string> = {
  front: "Coloca el anverso dentro del marco, sin brillo ni sombras.",
  back: "Ahora el reverso, donde vienen los códigos.",
  selfie: "Mira a la cámara y sigue el reto.",
};

function hasCamera(): boolean {
  return (
    typeof navigator !== "undefined" &&
    !!navigator.mediaDevices &&
    typeof navigator.mediaDevices.getUserMedia === "function"
  );
}

/**
 * Captura guiada de INE + selfie con reto de vida (MediaPipe en el
 * navegador) y fallback de archivos. Solo produce imagenes fijas:
 * nunca transmite video al servidor.
 */
export function DocumentCapture({
  value,
  onChange,
  consentAccepted,
  onConsentChange,
}: {
  value: CapturedDocuments;
  onChange: (patch: Partial<CapturedDocuments>) => void;
  consentAccepted: boolean;
  onConsentChange: (accepted: boolean) => void;
}) {
  const [mode, setMode] = useState<"live" | "upload">(() =>
    hasCamera() ? "live" : "upload",
  );
  const [side, setSide] = useState<CaptureSide>("front");
  const [cameraError, setCameraError] = useState("");
  const [cameraActive, setCameraActive] = useState(false);
  const [challenge, setChallenge] = useState<"blink" | "turn" | "done" | "unavailable">(
    "blink",
  );
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const landmarkerRef = useRef<unknown>(null);
  const rafRef = useRef<number | null>(null);

  const canCaptureSelfie =
    mode === "upload" || challenge === "done" || challenge === "unavailable";

  function stopStream() {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    landmarkerRef.current = null;
    setCameraActive(false);
    if (videoRef.current) videoRef.current.srcObject = null;
  }

  useEffect(() => stopStream, []);

  async function startCamera() {
    setCameraError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => undefined);
      }
      onChange({ captureMode: "live" });
    } catch {
      setMode("upload");
      setCameraError(
        "Sin acceso a la cámara. Puedes subir las fotos desde tus archivos.",
      );
    }
  }

  async function startLivenessChallenge() {
    setChallenge("blink");
    try {
      const vision = await import("@mediapipe/tasks-vision");
      const fileset = await vision.FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.4.0/wasm",
      );
      const landmarker = await vision.FaceLandmarker.createFromOptions(
        fileset,
        {
          baseOptions: {
            modelAssetPath:
              "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
            delegate: "GPU",
          },
          runningMode: "VIDEO",
          numFaces: 1,
          outputFaceBlendshapes: true,
        },
      );
      landmarkerRef.current = landmarker;
      let blinkSeen = false;
      const tick = () => {
        const video = videoRef.current;
        const lm = landmarkerRef.current as {
          detectForVideo: (v: HTMLVideoElement, t: number) => {
            faceBlendshapes?: Array<Array<{ categoryName: string; score: number }>>;
            faceLandmarks?: Array<Array<{ x: number; y: number }>>;
          };
        } | null;
        if (video && lm && video.readyState >= 2) {
          const result = lm.detectForVideo(video, performance.now());
          const shapes = result.faceBlendshapes?.[0] ?? [];
          const blink = Math.max(
            shapes.find((s) => s.categoryName === "eyeBlinkLeft")?.score ?? 0,
            shapes.find((s) => s.categoryName === "eyeBlinkRight")?.score ?? 0,
          );
          if (blink > 0.55) blinkSeen = true;
          const landmarks = result.faceLandmarks?.[0];
          if (blinkSeen && landmarks && landmarks.length > 263) {
            const eyeMid = (landmarks[33].x + landmarks[263].x) / 2;
            const eyeWidth = Math.abs(landmarks[263].x - landmarks[33].x) || 1;
            const turned = Math.abs(landmarks[1].x - eyeMid) / eyeWidth > 0.22;
            if (turned) {
              setChallenge("done");
              onChange({ livenessPassed: true });
              return;
            }
            setChallenge("turn");
          }
        }
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } catch {
      setChallenge("unavailable");
      onChange({ livenessPassed: false });
    }
  }

  async function captureFromVideo() {
    const video = videoRef.current;
    if (!video || video.readyState < 2) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/png"),
    );
    if (!blob) return;
    acceptFile(side, new File([blob], `captura-${side}.png`, { type: "image/png" }));
  }

  function acceptFile(targetSide: CaptureSide, file: File) {
    onChange({
      [targetSide]: file,
      captureMode: mode,
      livenessPassed:
        targetSide === "selfie" && mode === "live"
          ? challenge === "done"
          : targetSide === "selfie"
            ? null
            : value.livenessPassed,
    });
    if (targetSide === "front") {
      setSide("back");
    } else if (targetSide === "back") {
      setSide("selfie");
      if (mode === "live" && streamRef.current) {
        void startLivenessChallenge();
      }
    }
  }

  function handleUpload(targetSide: CaptureSide, file: File | null) {
    if (!file) return;
    onChange({
      [targetSide]: file,
      captureMode: "upload",
      livenessPassed: targetSide === "selfie" ? null : value.livenessPassed,
    });
    if (targetSide === "front") setSide("back");
    if (targetSide === "back") setSide("selfie");
  }

  function repeat(targetSide: CaptureSide) {
    onChange({ [targetSide]: null });
    setSide(targetSide);
    if (targetSide === "selfie" && mode === "live") {
      setChallenge("blink");
      void startLivenessChallenge();
    }
  }

  const capturedEntries = (
    [
      ["front", value.front],
      ["back", value.back],
      ["selfie", value.selfie],
    ] as const
  ).filter(([, file]) => file !== null);

  return (
    <div>
      <label className="flex min-h-[44px] items-start gap-2.5 text-body text-ink-2">
        <input
          type="checkbox"
          className="mt-1 h-5 w-5 shrink-0 accent-violet-strong"
          checked={consentAccepted}
          onChange={(event) => onConsentChange(event.target.checked)}
        />
        <span>
          Acepto el aviso de privacidad y autorizo procesar las imágenes de
          mi INE y mi selfie únicamente para verificar mi identidad. Se
          eliminarán a los 90 días de la decisión.
        </span>
      </label>

      <div className="mt-4 flex gap-2" role="tablist" aria-label="Método de captura">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "live"}
          disabled={!consentAccepted}
          onClick={() => {
            setMode("live");
            setCameraError("");
          }}
          className={`inline-flex min-h-[44px] flex-1 items-center justify-center rounded-action px-3 text-meta font-semibold transition-colors disabled:opacity-50 ${
            mode === "live"
              ? "bg-action text-white"
              : "border border-line bg-surface text-ink hover:bg-violet-soft"
          }`}
        >
          Usar cámara
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "upload"}
          disabled={!consentAccepted}
          onClick={() => {
            setMode("upload");
            stopStream();
          }}
          className={`inline-flex min-h-[44px] flex-1 items-center justify-center rounded-action px-3 text-meta font-semibold transition-colors disabled:opacity-50 ${
            mode === "upload"
              ? "bg-action text-white"
              : "border border-line bg-surface text-ink hover:bg-violet-soft"
          }`}
        >
          Subir archivos
        </button>
      </div>

      {mode === "live" ? (
        <div className="mt-4">
          {!cameraActive ? (
            <Button
              type="button"
              disabled={!consentAccepted}
              className="w-full"
              onClick={() => void startCamera()}
            >
              Abrir cámara
            </Button>
          ) : null}
          {cameraError ? (
            <p className="mt-2 text-meta text-danger">{cameraError}</p>
          ) : null}
          <div className="relative mt-3 overflow-hidden rounded-sheet border border-line bg-black">
            <video
              ref={videoRef}
              playsInline
              muted
              className="aspect-[4/3] w-full object-cover"
              aria-label={`Vista previa de cámara para ${SIDE_LABELS[side]}`}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-4 rounded-sheet border-2 border-dashed border-white/70"
            />
          </div>
          <p className="mt-2 text-body text-ink-2">{SIDE_GUIDE[side]}</p>
          {side === "selfie" && cameraActive ? (
            <p className="mt-1 text-meta font-semibold text-violet-strong" aria-live="polite">
              {challenge === "blink" && "Reto: parpadea mirando a la cámara."}
              {challenge === "turn" && "Bien. Ahora gira la cabeza a un lado."}
              {challenge === "done" && "Reto completado. Captura tu selfie."}
              {challenge === "unavailable" &&
                "No pudimos ejecutar el reto en vivo; la captura se marcará sin-liveness para revisión manual."}
            </p>
          ) : null}
          <Button
            type="button"
            className="mt-3 w-full"
            disabled={!consentAccepted || !cameraActive || (side === "selfie" && !canCaptureSelfie)}
            onClick={() => void captureFromVideo()}
          >
            Capturar {SIDE_LABELS[side].toLowerCase()}
          </Button>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          {(["front", "back", "selfie"] as CaptureSide[]).map((uploadSide) => (
            <div key={uploadSide}>
              <label className="label" htmlFor={`doc-upload-${uploadSide}`}>
                {SIDE_LABELS[uploadSide]}
              </label>
              <input
                id={`doc-upload-${uploadSide}`}
                type="file"
                accept="image/*,.pdf"
                disabled={!consentAccepted}
                className="field file:mr-3 file:rounded-pill file:border-0 file:bg-violet-soft file:px-3 file:py-1 file:text-meta file:font-semibold file:text-violet-strong disabled:opacity-50"
                onChange={(event) =>
                  handleUpload(uploadSide, event.target.files?.[0] ?? null)
                }
              />
            </div>
          ))}
          <p className="text-meta text-ink-2">
            La subida manual se marca sin-liveness y la revisará un
            administrador.
          </p>
        </div>
      )}

      {capturedEntries.length > 0 ? (
        <ul className="mt-4 space-y-2">
          {capturedEntries.map(([capturedSide, file]) => (
            <li
              key={capturedSide}
              className="flex min-h-[44px] items-center justify-between gap-3 rounded-input border border-line bg-surface px-3 py-2"
            >
              <span className="min-w-0">
                <span className="block truncate text-body font-medium text-ink">
                  {SIDE_LABELS[capturedSide]}
                </span>
                <span className="block truncate font-mono text-meta text-ink-2">
                  {file?.name}
                </span>
              </span>
              <button
                type="button"
                onClick={() => repeat(capturedSide)}
                className="inline-flex min-h-[44px] shrink-0 items-center rounded-pill px-3 text-meta font-semibold text-violet-strong hover:bg-violet-soft"
              >
                Repetir
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
