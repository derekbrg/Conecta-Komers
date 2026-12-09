import { describe, it, expect, beforeEach } from "vitest";
import {
  ACCESS_KEY,
  REFRESH_KEY,
  clearTokens,
  storeTokens,
} from "../api/client";

describe("tokens", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("guarda access y refresh", () => {
    storeTokens({ access: "a", refresh: "r" });
    expect(localStorage.getItem(ACCESS_KEY)).toBe("a");
    expect(localStorage.getItem(REFRESH_KEY)).toBe("r");
  });

  it("limpia los tokens", () => {
    storeTokens({ access: "a", refresh: "r" });
    clearTokens();
    expect(localStorage.getItem(ACCESS_KEY)).toBeNull();
    expect(localStorage.getItem(REFRESH_KEY)).toBeNull();
  });
});
