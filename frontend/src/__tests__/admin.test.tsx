import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

const mocks = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));

vi.mock("../api/client", () => ({
  api: { get: mocks.get, post: mocks.post },
}));

import { AdminPage } from "../pages/AdminPage";

const verification = {
  id: "v1",
  worker: "u1",
  worker_email: "worker@example.com",
  worker_name: "Ana López",
  document_type: "ine",
  status: "pending",
  capture_mode: "live",
  liveness_passed: true,
  extracted_name: "ANA PRUEBA",
  extracted_curp: "ABCD110101HDFXXX01",
  extracted_clave_elector: "ABCDEF12345678A1",
  extracted_cic: "1234567890123",
  extracted_vigencia: "2026-2036",
  ocr_confidence: 41,
  qr_read: false,
  face_match_score: 0.32,
  verified_at: null,
  rejection_reason: "",
  created_at: "2026-12-14T00:00:00Z",
};

describe("AdminPage verification review", () => {
  beforeEach(() => {
    mocks.get.mockReset();
    mocks.post.mockReset();
    URL.createObjectURL = vi.fn(() => "blob:fake");
    URL.revokeObjectURL = vi.fn();
    mocks.get.mockImplementation((url: string) => {
      if (url === "/verifications/")
        return Promise.resolve({
          data: { count: 1, next: null, previous: null, results: [verification] },
        });
      if (url === "/categories/")
        return Promise.resolve({
          data: { count: 0, next: null, previous: null, results: [] },
        });
      return Promise.resolve({
        data: new Blob(["x"], { type: "image/jpeg" }),
      });
    });
    mocks.post.mockResolvedValue({ data: {} });
  });

  it("muestra comparativa y puntajes y permite aprobar con puntaje bajo", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <AdminPage />
      </MemoryRouter>,
    );

    expect(await screen.findByText("Ana López")).toBeInTheDocument();
    expect(screen.getByText("ABCD110101HDFXXX01")).toBeInTheDocument();
    expect(screen.getByText(/OCR: 41%/)).toBeInTheDocument();
    expect(screen.getByText(/Rostro: 0.32/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Aprobar" }));
    expect(mocks.post).toHaveBeenCalledWith(
      "/verifications/v1/approve/",
      expect.objectContaining({ reason: "" }),
    );
  });
});
