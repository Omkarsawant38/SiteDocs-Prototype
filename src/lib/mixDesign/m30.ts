import type {
  CoarseGradationRow,
  FineGradationRow,
  GradeCode,
  GradeConfig,
  MixDesignCalculated,
  MixDesignConstants,
  MixDesignInputs,
  RoundedReportValues,
} from "./types";

export const GRADE_CONFIGS: Record<GradeCode, GradeConfig> = {
  M30: {
    grade: "M30",
    label: "M30 Grade",
    fck: 30,
    standardDeviation: 5,
    baseWater20mm: 186,
  },
  M35: {
    grade: "M35",
    label: "M35 Grade (Future)",
    fck: 35,
    standardDeviation: 5,
    baseWater20mm: 186,
    supportsGgbs: true,
    supportsVma: true,
    supportsSteelFibre: true,
  },
  M40: {
    grade: "M40",
    label: "M40 Grade (Future)",
    fck: 40,
    standardDeviation: 5,
    baseWater20mm: 186,
    supportsGgbs: true,
    supportsVma: true,
    supportsSteelFibre: true,
  },
};

/**
 * Pure M30 concrete mix design calculation engine matching
 * Excel sheet "Mix Design M30 C  (3)" cell-for-cell.
 */
export function calculateMixDesign(
  inputs: MixDesignInputs,
  constants: MixDesignConstants
): MixDesignCalculated {
  const targetStrength = constants.fck + 1.65 * constants.standardDeviation;

  const waterBase =
    constants.baseWater20mm +
    (inputs.slumpAdjustmentPct / 100) * constants.baseWater20mm;

  const waterReduction = (waterBase * inputs.admixWaterReductionPct) / 100;
  const waterFinalFormula = waterBase - waterReduction;
  const cementFormula =
    inputs.wcRatio > 0 ? waterFinalFormula / inputs.wcRatio : 0;

  const caFraction = constants.caVolumeBase * constants.caVolumeCorrection;
  const faFraction = 1 - caFraction;

  const volCement =
    constants.sgCement > 0
      ? (cementFormula / constants.sgCement) * (1 / 1000)
      : 0;
  const volWater = (waterFinalFormula / 1) * (1 / 1000);
  const volAdmixture =
    constants.sgAdmixture > 0
      ? (inputs.admixDosageKg / constants.sgAdmixture) * (1 / 1000)
      : 0;

  const volAggregate =
    constants.concreteVolume -
    (constants.entrappedAirVol + volCement + volWater + volAdmixture);

  const massCA =
    volAggregate * caFraction * inputs.sgCoarseAggregate * 1000;
  const massFA =
    volAggregate * faFraction * inputs.sgFineAggregate * 1000;

  const ca10mm = massCA * (constants.ca10mmSplitPct / 100);
  const ca20mm = massCA * (constants.ca20mmSplitPct / 100);

  // Plastic density always uses the formula values (matches sample PDF)
  const plasticDensity =
    cementFormula + massCA + massFA + waterFinalFormula + inputs.admixDosageKg;

  const effectiveWaterKg = inputs.overrideActive
    ? inputs.overrideWaterKg
    : waterFinalFormula;
  const effectiveCementKg = inputs.overrideActive
    ? inputs.overrideCementKg
    : cementFormula;

  const admixtureMl = inputs.admixDosageKg * 1000;

  const batchFactor =
    effectiveCementKg > 0 ? constants.batchCementKg / effectiveCementKg : 0;

  const batchFAKg = massFA * batchFactor;
  const batchCA10mmKg = ca10mm * batchFactor;
  const batchCA20mmKg = ca20mm * batchFactor;
  const batchWaterLitre = effectiveWaterKg * batchFactor;
  const batchAdmixtureMl = admixtureMl * batchFactor;

  return {
    targetStrength,
    waterBase,
    waterReduction,
    waterFinalFormula,
    cementFormula,
    caFraction,
    faFraction,
    volCement,
    volWater,
    volAdmixture,
    volAggregate,
    massCA,
    massFA,
    ca10mm,
    ca20mm,
    plasticDensity,
    effectiveWaterKg,
    effectiveCementKg,
    admixtureMl,
    batchFactor,
    batchCementKg: constants.batchCementKg,
    batchFAKg,
    batchCA10mmKg,
    batchCA20mmKg,
    batchWaterLitre,
    batchAdmixtureMl,
  };
}

/**
 * Formats calculated values using the exact rounding rules of the PDF report:
 * - kg per m³: whole numbers
 * - batch weights: whole numbers except water (2 decimals)
 * - admixture: whole ml
 * - plastic density: whole number
 * - strengths: 2 decimals
 */
export function roundForReport(calc: MixDesignCalculated): RoundedReportValues {
  const safeRound = (n: number) => (Number.isFinite(n) ? Math.round(n) : 0);
  const safeFixed2 = (n: number) =>
    Number.isFinite(n) ? n.toFixed(2) : "0.00";

  return {
    targetStrength: safeFixed2(calc.targetStrength),
    cementPerCum: safeRound(calc.effectiveCementKg),
    faPerCum: safeRound(calc.massFA),
    ca10mmPerCum: safeRound(calc.ca10mm),
    ca20mmPerCum: safeRound(calc.ca20mm),
    waterPerCum: safeRound(calc.effectiveWaterKg),
    admixturePerCumMl: safeRound(calc.admixtureMl),
    plasticDensity: safeRound(calc.plasticDensity),
    batchCement: safeRound(calc.batchCementKg),
    batchFA: safeRound(calc.batchFAKg),
    batchCA10mm: safeRound(calc.batchCA10mmKg),
    batchCA20mm: safeRound(calc.batchCA20mmKg),
    batchWater: safeFixed2(calc.batchWaterLitre),
    batchAdmixtureMl: safeRound(calc.batchAdmixtureMl),
  };
}

/**
 * Checks if all fine aggregate sieves (excluding Pan) fall within IS 383 Zone I limits.
 */
export function checkFineAggregateConformance(rows: FineGradationRow[]): {
  conforms: boolean;
  failingSieves: string[];
} {
  const failingSieves: string[] = [];
  for (const row of rows) {
    if (row.limitMin === undefined || row.limitMax === undefined) continue;
    const val = Number.parseFloat(row.passingPct);
    if (Number.isNaN(val) || val < row.limitMin || val > row.limitMax) {
      failingSieves.push(row.sieve);
    }
  }
  return {
    conforms: failingSieves.length === 0,
    failingSieves,
  };
}

export function formatFineAggregateRemark(rows: FineGradationRow[]): string {
  const { conforms, failingSieves } = checkFineAggregateConformance(rows);
  return conforms
    ? "Conforming to Grading zone of IS : 383- I"
    : `Non-conforming to IS : 383 Zone I (${failingSieves.join(", ")})`;
}

/**
 * Validates that passing percentages are between 0 and 100 and non-increasing
 * as sieves get finer.
 */
export function validateGradationOrder(
  values: string[]
): { valid: boolean; error?: string } {
  let prev: number | null = null;
  for (const raw of values) {
    const trimmed = raw.trim();
    if (!trimmed || trimmed === "-" || trimmed === "----") continue;
    const num = Number.parseFloat(trimmed);
    if (Number.isNaN(num) || num < 0 || num > 100) {
      return { valid: false, error: "Passing % must be between 0 and 100." };
    }
    if (prev !== null && num > prev) {
      return {
        valid: false,
        error: "Passing % must be non-increasing as sieves get finer.",
      };
    }
    prev = num;
  }
  return { valid: true };
}

export function validateCoarseGradation(rows: CoarseGradationRow[]): {
  valid20mm: boolean;
  valid10mm: boolean;
  error20mm?: string;
  error10mm?: string;
} {
  const r20 = validateGradationOrder(rows.map((r) => r.passing20mm));
  const r10 = validateGradationOrder(rows.map((r) => r.passing10mm));
  return {
    valid20mm: r20.valid,
    valid10mm: r10.valid,
    error20mm: r20.error,
    error10mm: r10.error,
  };
}

export function addDaysToIsoDate(isoDate: string, days: number): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return "";
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

export function formatDateDDMMYYYY(isoDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate;
  const [y, m, d] = isoDate.split("-");
  return `${d}/${m}/${y}`;
}
