import { describe, it, expect } from "vitest";
import { detectTransferErrors, getCatalogue } from "./transferErrors";

describe("getCatalogue", () => {
  it("returns the TR catalogue with at least 30 entries", () => {
    const c = getCatalogue("tr");
    expect(c).toBeDefined();
    expect(c?.transfer_errors.length).toBeGreaterThanOrEqual(30);
  });

  it("returns the ES catalogue (seed)", () => {
    const c = getCatalogue("es");
    expect(c).toBeDefined();
    expect(c?.transfer_errors.length).toBeGreaterThanOrEqual(5);
  });

  it("returns the ZH catalogue (seed)", () => {
    const c = getCatalogue("zh");
    expect(c).toBeDefined();
    expect(c?.transfer_errors.length).toBeGreaterThanOrEqual(5);
  });

  it("returns undefined for unknown L1", () => {
    expect(getCatalogue("xx")).toBeUndefined();
  });
});

describe("detectTransferErrors — TR", () => {
  it("fires tr-art-02 on the canonical 'Carriage waited at door.'", () => {
    const errors = detectTransferErrors("Carriage waited at door.", "tr");
    expect(errors.some((e) => e.id === "tr-art-02")).toBe(true);
  });

  it("fires tr-prep-02 on 'arrived to'", () => {
    const errors = detectTransferErrors("We arrived to London.", "tr");
    expect(errors.some((e) => e.id === "tr-prep-02")).toBe(true);
  });

  it("does not fire on a clean utterance", () => {
    const errors = detectTransferErrors("She opened the door.", "tr");
    expect(errors.length).toBe(0);
  });
});

describe("detectTransferErrors — ES", () => {
  it("fires es-aspect-01 on simple-past + today", () => {
    const errors = detectTransferErrors("I went to the gym today.", "es");
    expect(errors.some((e) => e.id === "es-aspect-01")).toBe(true);
  });

  it("fires es-agreement-01 on adjective-after-noun", () => {
    const errors = detectTransferErrors("I saw the house white yesterday.", "es");
    expect(errors.some((e) => e.id === "es-agreement-01")).toBe(true);
  });
});

describe("detectTransferErrors — ZH", () => {
  it("fires zh-aspect-01 on uninflected past", () => {
    const errors = detectTransferErrors("Yesterday I go to market.", "zh");
    expect(errors.some((e) => e.id === "zh-aspect-01")).toBe(true);
  });

  it("fires zh-copula-01 on missing be + adjective", () => {
    const errors = detectTransferErrors("The weather very cold today.", "zh");
    expect(errors.some((e) => e.id === "zh-copula-01")).toBe(true);
  });

  it("does not fire when 'is' is present", () => {
    const errors = detectTransferErrors("The weather is very cold today.", "zh");
    expect(errors.some((e) => e.id === "zh-copula-01")).toBe(false);
  });
});
