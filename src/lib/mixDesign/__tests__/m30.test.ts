import { describe, expect, it } from "vitest";
import {
  DEFAULT_CONSTANTS,
  DEFAULT_FINE_GRADATION,
  DEFAULT_INPUTS,
} from "../defaults";
import {
  addDaysToIsoDate,
  calculateMixDesign,
  checkFineAggregateConformance,
  formatFineAggregateRemark,
  roundForReport,
  validateGradationOrder,
} from "../m30";

describe("M30 mix design calculation engine", () => {
  it("matches Excel cached values within 0.01 for default inputs", () => {
    const res = calculateMixDesign(DEFAULT_INPUTS, DEFAULT_CONSTANTS);

    expect(res.targetStrength).toBeCloseTo(38.25, 2);
    expect(res.waterFinalFormula).toBeCloseTo(185.33, 2);
    expect(res.cementFormula).toBeCloseTo(411.85, 2);
    expect(res.massCA).toBeCloseTo(1071.42, 2);
    expect(res.ca10mm).toBeCloseTo(428.57, 2);
    expect(res.ca20mm).toBeCloseTo(642.85, 2);
    expect(res.massFA).toBeCloseTo(851.02, 2);
    expect(res.plasticDensity).toBeCloseTo(2523.62, 2);
  });

  it("computes second input set (W/C=0.42, admix=4.4, CA SG=2.92)", () => {
    const res = calculateMixDesign(
      {
        ...DEFAULT_INPUTS,
        wcRatio: 0.42,
        admixDosageKg: 4.4,
        sgCoarseAggregate: 2.92,
      },
      DEFAULT_CONSTANTS
    );

    expect(res.targetStrength).toBeCloseTo(38.25, 2);
    expect(res.waterFinalFormula).toBeCloseTo(185.33, 2);
    expect(res.cementFormula).toBeCloseTo(441.26, 2);
    expect(res.volAggregate).toBeCloseTo(0.6606, 4);
    expect(res.massCA).toBeCloseTo(1041.65, 2);
    expect(res.ca10mm).toBeCloseTo(416.66, 2);
    expect(res.ca20mm).toBeCloseTo(624.99, 2);
    expect(res.massFA).toBeCloseTo(838.71, 2);
    expect(res.plasticDensity).toBeCloseTo(2511.35, 2);
  });

  it("supports manual override for water & cement while keeping formula aggregates & density", () => {
    const res = calculateMixDesign(
      {
        ...DEFAULT_INPUTS,
        overrideActive: true,
        overrideWaterKg: 183,
        overrideCementKg: 407,
      },
      DEFAULT_CONSTANTS
    );
    const rounded = roundForReport(res);

    expect(rounded.cementPerCum).toBe(407);
    expect(rounded.waterPerCum).toBe(183);
    expect(rounded.faPerCum).toBe(851);
    expect(rounded.ca10mmPerCum).toBe(429);
    expect(rounded.ca20mmPerCum).toBe(643);
    expect(rounded.plasticDensity).toBe(2524);

    expect(rounded.batchCement).toBe(50);
    expect(rounded.batchFA).toBe(105);
    expect(rounded.batchCA10mm).toBe(53);
    expect(rounded.batchCA20mm).toBe(79);
    expect(rounded.batchWater).toBe("22.48");
    expect(rounded.batchAdmixtureMl).toBe(491);
  });

  it("checks IS 383 Zone I conformance, PDF remark text, and non-increasing gradation order", () => {
    expect(checkFineAggregateConformance(DEFAULT_FINE_GRADATION).conforms).toBe(
      true
    );
    expect(formatFineAggregateRemark(DEFAULT_FINE_GRADATION)).toBe(
      "Conforming to Grading zone of IS : 383- I"
    );

    const failing = DEFAULT_FINE_GRADATION.map((r) =>
      r.sieve === "2.36 mm" ? { ...r, passingPct: "98" } : r
    );
    const check = checkFineAggregateConformance(failing);
    expect(check.conforms).toBe(false);
    expect(check.failingSieves).toContain("2.36 mm");
    expect(formatFineAggregateRemark(failing)).toBe(
      "Non-conforming to IS : 383 Zone I (2.36 mm)"
    );

    expect(validateGradationOrder(["100", "90", "85"]).valid).toBe(true);
    expect(validateGradationOrder(["100", "85", "90"]).valid).toBe(false);
  });

  it("adds 28 days to casting date accurately", () => {
    expect(addDaysToIsoDate("2026-07-31", 28)).toBe("2026-08-28");
  });

  it("never produces NaN or Infinity when inputs are cleared or zero", () => {
    const res = calculateMixDesign(
      { ...DEFAULT_INPUTS, wcRatio: 0, sgCoarseAggregate: Number.NaN },
      DEFAULT_CONSTANTS
    );
    const rounded = roundForReport(res);
    expect(Number.isFinite(rounded.batchFA)).toBe(true);
    expect(Number.isFinite(rounded.batchCA10mm)).toBe(true);
    expect(rounded.batchWater).toBe("0.00");
  });
});
