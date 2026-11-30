"use client";

import type { MixDesignCalculated, MixDesignInputs, RoundedReportValues } from "@/lib/mixDesign/types";

interface LivePreviewPanelProps {
  inputs: MixDesignInputs;
  calculated: MixDesignCalculated;
  rounded: RoundedReportValues;
  batchCementKg: number;
  onOpenPreview: () => void;
  onPrintPdf: () => void;
  hasErrors: boolean;
}

export function LivePreviewPanel({
  inputs,
  calculated,
  rounded,
  batchCementKg,
  onOpenPreview,
  onPrintPdf,
  hasErrors,
}: LivePreviewPanelProps) {
  return (
    <aside className="bg-white border border-slate-200 rounded-xl shadow-sm p-5 sticky top-4 space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Live Mix Summary
          </h2>
          <p className="text-xs text-slate-500">
            Updates automatically as you type
          </p>
        </div>
        <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
          {inputs.grade}
        </span>
      </div>

      {inputs.overrideActive && (
        <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">
          <strong>Manual override active</strong> – aggregates &amp; density
          remain from formula.
        </div>
      )}

      <div className="grid grid-cols-2 gap-2.5 text-xs">
        <div className="rounded-lg bg-slate-50 p-2.5 border border-slate-100">
          <div className="text-slate-500">Target Strength</div>
          <div className="text-sm font-semibold text-slate-900 mt-0.5">
            {rounded.targetStrength} N/mm²
          </div>
        </div>
        <div className="rounded-lg bg-slate-50 p-2.5 border border-slate-100">
          <div className="text-slate-500">Plastic Density</div>
          <div className="text-sm font-semibold text-slate-900 mt-0.5">
            {rounded.plasticDensity} kg/m³
            <span className="block text-[10px] font-normal text-slate-400">
              exact: {calculated.plasticDensity.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
          Per 1 m³ (Formula vs Report)
        </h3>
        <div className="overflow-hidden rounded-lg border border-slate-200">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="text-left py-1.5 px-2.5 font-medium">Material</th>
                <th className="text-right py-1.5 px-2.5 font-medium">Exact</th>
                <th className="text-right py-1.5 px-2.5 font-medium">Report</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-800">
              <tr>
                <td className="py-1.5 px-2.5">Cement (kg)</td>
                <td className="py-1.5 px-2.5 text-right font-mono text-slate-500">
                  {calculated.cementFormula.toFixed(2)}
                </td>
                <td className="py-1.5 px-2.5 text-right font-semibold">
                  {rounded.cementPerCum}
                  {inputs.overrideActive && "*"}
                </td>
              </tr>
              <tr>
                <td className="py-1.5 px-2.5">Water (L)</td>
                <td className="py-1.5 px-2.5 text-right font-mono text-slate-500">
                  {calculated.waterFinalFormula.toFixed(2)}
                </td>
                <td className="py-1.5 px-2.5 text-right font-semibold">
                  {rounded.waterPerCum}
                  {inputs.overrideActive && "*"}
                </td>
              </tr>
              <tr>
                <td className="py-1.5 px-2.5">Crush Sand / FA (kg)</td>
                <td className="py-1.5 px-2.5 text-right font-mono text-slate-500">
                  {calculated.massFA.toFixed(2)}
                </td>
                <td className="py-1.5 px-2.5 text-right font-semibold">
                  {rounded.faPerCum}
                </td>
              </tr>
              <tr>
                <td className="py-1.5 px-2.5">CA 10 mm (kg)</td>
                <td className="py-1.5 px-2.5 text-right font-mono text-slate-500">
                  {calculated.ca10mm.toFixed(2)}
                </td>
                <td className="py-1.5 px-2.5 text-right font-semibold">
                  {rounded.ca10mmPerCum}
                </td>
              </tr>
              <tr>
                <td className="py-1.5 px-2.5">CA 20 mm (kg)</td>
                <td className="py-1.5 px-2.5 text-right font-mono text-slate-500">
                  {calculated.ca20mm.toFixed(2)}
                </td>
                <td className="py-1.5 px-2.5 text-right font-semibold">
                  {rounded.ca20mmPerCum}
                </td>
              </tr>
              <tr>
                <td className="py-1.5 px-2.5">Admixture (ml)</td>
                <td className="py-1.5 px-2.5 text-right font-mono text-slate-500">
                  {calculated.admixtureMl.toFixed(0)}
                </td>
                <td className="py-1.5 px-2.5 text-right font-semibold">
                  {rounded.admixturePerCumMl}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
          Per Batch of {batchCementKg} kg Cement
        </h3>
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div className="rounded border border-slate-200 p-2">
            <div className="text-slate-500">Crush Sand</div>
            <div className="font-semibold text-slate-900">{rounded.batchFA} kg</div>
          </div>
          <div className="rounded border border-slate-200 p-2">
            <div className="text-slate-500">10 mm</div>
            <div className="font-semibold text-slate-900">{rounded.batchCA10mm} kg</div>
          </div>
          <div className="rounded border border-slate-200 p-2">
            <div className="text-slate-500">20 mm</div>
            <div className="font-semibold text-slate-900">{rounded.batchCA20mm} kg</div>
          </div>
          <div className="rounded border border-slate-200 p-2">
            <div className="text-slate-500">Water</div>
            <div className="font-semibold text-slate-900">{rounded.batchWater} L</div>
          </div>
          <div className="rounded border border-slate-200 p-2 col-span-2">
            <div className="text-slate-500">Admixture</div>
            <div className="font-semibold text-slate-900">
              {rounded.batchAdmixtureMl} ml
            </div>
          </div>
        </div>
      </div>

      <div className="pt-2 flex flex-col gap-2">
        <button
          type="button"
          onClick={onOpenPreview}
          className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 transition"
        >
          Preview 2-Page A4 Report
        </button>
        <button
          type="button"
          onClick={onPrintPdf}
          disabled={hasErrors}
          className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          Download / Print PDF
        </button>
        {hasErrors && (
          <p className="text-[11px] text-red-600 text-center">
            Fix validation errors in the form before printing.
          </p>
        )}
      </div>
    </aside>
  );
}
