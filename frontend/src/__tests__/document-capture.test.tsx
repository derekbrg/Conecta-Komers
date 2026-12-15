import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  DocumentCapture,
  type CapturedDocuments,
} from "../components/DocumentCapture";

const emptyValue: CapturedDocuments = {
  front: null,
  back: null,
  selfie: null,
  captureMode: "upload",
  livenessPassed: null,
};

describe("DocumentCapture", () => {
  it("sin consentimiento no permite capturar ni subir", async () => {
    const onConsentChange = vi.fn();
    const user = userEvent.setup();
    render(
      <DocumentCapture
        value={emptyValue}
        onChange={vi.fn()}
        consentAccepted={false}
        onConsentChange={onConsentChange}
      />,
    );

    expect(screen.getByLabelText(/anverso de la ine/i)).toBeDisabled();
    await user.click(screen.getByRole("checkbox"));
    expect(onConsentChange).toHaveBeenCalledWith(true);
  });

  it("con consentimiento la subida notifica el archivo", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(
      <DocumentCapture
        value={emptyValue}
        onChange={onChange}
        consentAccepted
        onConsentChange={vi.fn()}
      />,
    );

    const file = new File(["fake"], "anverso.jpg", { type: "image/jpeg" });
    await user.upload(screen.getByLabelText(/anverso de la ine/i), file);

    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ front: file, captureMode: "upload" }),
    );
  });
});
