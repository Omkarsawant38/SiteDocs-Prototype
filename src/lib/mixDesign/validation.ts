import { validateCoarseGradation, validateGradationOrder } from "./m30";
import type { MixDesignReportDocument } from "./types";

export interface ValidationErrors {
  wcRatio?: string;
  slumpAdjustmentPct?: string;
  admixWaterReductionPct?: string;
  admixDosageKg?: string;
  sgCoarseAggregate?: string;
  sgFineAggregate?: string;
  overrideWaterKg?: string;
  overrideCementKg?: string;
  customerName?: string;
  reportNo?: string;
  fineGradation?: string;
  coarse20mmGradation?: string;
  coarse10mmGradation?: string;
}

export function validateReport(doc: MixDesignReportDocument): ValidationErrors {
  const errors: ValidationErrors = {};
  const { inputs, metadata } = doc;

  if (!metadata.customerName.trim()) {
    errors.customerName = "Customer Name is required.";
  }
  if (!metadata.reportNo.trim()) {
    errors.reportNo = "Report No. is required.";
  }

  if (Number.isNaN(inputs.wcRatio) || inputs.wcRatio < 0.2 || inputs.wcRatio > 0.7) {
    errors.wcRatio = "W/C ratio must be between 0.20 and 0.70.";
  }
  if (
    Number.isNaN(inputs.slumpAdjustmentPct) ||
    inputs.slumpAdjustmentPct < 0 ||
    inputs.slumpAdjustmentPct > 100
  ) {
    errors.slumpAdjustmentPct = "Slump adjustment must be between 0 and 100%.";
  }
  if (
    Number.isNaN(inputs.admixWaterReductionPct) ||
    inputs.admixWaterReductionPct < 0 ||
    inputs.admixWaterReductionPct > 100
  ) {
    errors.admixWaterReductionPct =
      "Water reduction must be between 0 and 100%.";
  }
  if (Number.isNaN(inputs.admixDosageKg) || inputs.admixDosageKg < 0) {
    errors.admixDosageKg = "Admixture dosage must be >= 0.";
  }
  if (Number.isNaN(inputs.sgCoarseAggregate) || inputs.sgCoarseAggregate <= 0) {
    errors.sgCoarseAggregate = "Coarse aggregate SG must be > 0.";
  }
  if (Number.isNaN(inputs.sgFineAggregate) || inputs.sgFineAggregate <= 0) {
    errors.sgFineAggregate = "Fine aggregate SG must be > 0.";
  }

  if (inputs.overrideActive) {
    if (Number.isNaN(inputs.overrideWaterKg) || inputs.overrideWaterKg <= 0) {
      errors.overrideWaterKg = "Override water must be > 0.";
    }
    if (Number.isNaN(inputs.overrideCementKg) || inputs.overrideCementKg <= 0) {
      errors.overrideCementKg = "Override cement must be > 0.";
    }
  }

  const fineOrder = validateGradationOrder(
    doc.fineGradation.map((r) => r.passingPct)
  );
  if (!fineOrder.valid) {
    errors.fineGradation = fineOrder.error;
  }

  const coarseOrder = validateCoarseGradation(doc.coarseGradation);
  if (!coarseOrder.valid20mm) {
    errors.coarse20mmGradation = coarseOrder.error20mm;
  }
  if (!coarseOrder.valid10mm) {
    errors.coarse10mmGradation = coarseOrder.error10mm;
  }

  return errors;
}
