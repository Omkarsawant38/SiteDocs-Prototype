export type GradeCode = "M30" | "M35" | "M40";

export interface GradeConfig {
  grade: GradeCode;
  label: string;
  fck: number;
  standardDeviation: number;
  baseWater20mm: number;
  supportsGgbs?: boolean;
  supportsVma?: boolean;
  supportsSteelFibre?: boolean;
}

export interface MixDesignInputs {
  grade: GradeCode;
  wcRatio: number; // E8 (0.45)
  slumpAdjustmentPct: number; // H11 (6)
  admixWaterReductionPct: number; // J13 (6)
  admixDosageKg: number; // G37 (4)
  sgCoarseAggregate: number; // H48 (2.96)
  sgFineAggregate: number; // H53 (2.76)

  // Manual override for final water & cement
  overrideActive: boolean;
  overrideWaterKg: number;
  overrideCementKg: number;
}

export interface MixDesignConstants {
  fck: number; // 30
  standardDeviation: number; // 5
  baseWater20mm: number; // 186
  sgCement: number; // 3.15
  sgAdmixture: number; // 1.106
  entrappedAirVol: number; // 0.01
  concreteVolume: number; // 1
  caVolumeBase: number; // 0.6
  caVolumeCorrection: number; // 0.9
  ca10mmSplitPct: number; // 40
  ca20mmSplitPct: number; // 60
  batchCementKg: number; // 50
}

export interface MixDesignCalculated {
  targetStrength: number; // E6
  waterBase: number; // E12
  waterReduction: number; // E14
  waterFinalFormula: number; // E15
  cementFormula: number; // E17
  caFraction: number; // H21
  faFraction: number; // H22
  volCement: number; // G30
  volWater: number; // G35
  volAdmixture: number; // G39
  volAggregate: number; // D44
  massCA: number; // D49
  massFA: number; // D54
  ca10mm: number; // F61
  ca20mm: number; // G61
  plasticDensity: number; // L58 (always from formula)

  // Effective values used in report tables (formula or manual override)
  effectiveWaterKg: number;
  effectiveCementKg: number;
  admixtureMl: number;

  // Per-batch of batchCementKg (e.g. 50 kg)
  batchFactor: number;
  batchCementKg: number;
  batchFAKg: number;
  batchCA10mmKg: number;
  batchCA20mmKg: number;
  batchWaterLitre: number;
  batchAdmixtureMl: number;
}

export interface RoundedReportValues {
  targetStrength: string; // 2 decimals
  cementPerCum: number; // whole kg
  faPerCum: number; // whole kg
  ca10mmPerCum: number; // whole kg
  ca20mmPerCum: number; // whole kg
  waterPerCum: number; // whole L
  admixturePerCumMl: number; // whole ml
  plasticDensity: number; // whole kg/cum
  batchCement: number; // whole kg
  batchFA: number; // whole kg
  batchCA10mm: number; // whole kg
  batchCA20mm: number; // whole kg
  batchWater: string; // 2 decimals
  batchAdmixtureMl: number; // whole ml
}

export interface IS383Limit {
  min: number;
  max: number;
}

export interface FineGradationRow {
  sieve: string;
  passingPct: string; // numeric string or "-" for Pan
  limitMin?: number;
  limitMax?: number;
}

export interface CoarseGradationRow {
  sieve: string;
  passing20mm: string; // numeric string or ""
  passing10mm: string; // numeric string or ""
  limit20mmMin?: number;
  limit20mmMax?: number;
  limit10mmMin?: number;
  limit10mmMax?: number;
}

export interface ReportMetadata {
  customerName: string;
  customerAddress: string;
  siteName: string;
  reportNo: string;
  uidNo: string;
  dateOfReceipt: string; // YYYY-MM-DD
  dateOfCasting: string; // YYYY-MM-DD
  dateOfTesting: string; // YYYY-MM-DD
  reportDate: string; // YYYY-MM-DD
  sampleDescription: string;
}

export interface MaterialProperties {
  cementTypeAndBrand: string;
  cementSg: string;
  flyAshBrand: string;
  flyAshSg: string;
  naturalSandSg: string;
  naturalSandWaterAbs: string;
  naturalSandDlbd: string;
  crushSandSg: string;
  crushSandWaterAbs: string;
  crushSandDlbd: string;
  agg10mmSg: string;
  agg10mmWaterAbs: string;
  agg10mmDlbd: string;
  agg20mmSg: string;
  agg20mmWaterAbs: string;
  agg20mmDlbd: string;
  maxNominalSize: string;
  admixtureBrand: string;
  exposureCondition: string;
  degreeOfSupervision: string;
  methodOfPlacing: string;
}

export interface TestResults {
  trialMixNo: string;
  slumpInitialMm: string;
  slump1HrMm: string;
  slump2HrMm: string;
  strengthAccelerated: string;
  strength3Day: string;
  strength7Day: string;
  strength28Day: string;
}

export interface LabSettings {
  labName: string;
  labSubtitle: string;
  certifications: string;
  address: string;
  email: string;
  website: string;
  phone: string;
  tagline: string;
  checkedByName: string;
  checkedByDesignation: string;
  authorisedByName: string;
  authorisedByDesignation: string;
  logoDataUrl?: string;
  headerImageDataUrl?: string;
  footerImageDataUrl?: string;
  checkedBySignatureDataUrl?: string;
  authorisedSignatureDataUrl?: string;
  stampDataUrl?: string;
}

export interface MixDesignReportDocument {
  version: 1;
  metadata: ReportMetadata;
  inputs: MixDesignInputs;
  constants: MixDesignConstants;
  materials: MaterialProperties;
  testResults: TestResults;
  fineGradation: FineGradationRow[];
  coarseGradation: CoarseGradationRow[];
}
