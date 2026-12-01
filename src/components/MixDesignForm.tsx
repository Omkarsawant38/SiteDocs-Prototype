"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  filterRecords,
  formatRecordOptionLabel,
  LOCAL_DB,
} from "@/lib/localDb";
import {
  addDaysToIsoDate,
  checkFineAggregateConformance,
  GRADE_CONFIGS,
} from "@/lib/mixDesign/m30";
import type {
  MixDesignConstants,
  MixDesignInputs,
  MixDesignReportDocument,
} from "@/lib/mixDesign/types";
import type { ValidationErrors } from "@/lib/mixDesign/validation";

export type SectionId =
  | "customer"
  | "mix"
  | "materials"
  | "tests"
  | "gradation";

interface MixDesignFormProps {
  doc: MixDesignReportDocument;
  onChange: (next: MixDesignReportDocument) => void;
  errors: ValidationErrors;
  resetSignal?: number;
  activeSection?: SectionId;
  onSectionChange?: (section: SectionId) => void;
}

const SECTIONS: { id: SectionId; label: string }[] = [
  { id: "customer", label: "1. Customer & Report" },
  { id: "mix", label: "2. Mix Design" },
  { id: "materials", label: "3. Materials" },
  { id: "tests", label: "4. Test Results" },
  { id: "gradation", label: "5. Gradation" },
];

export function MixDesignForm({
  doc,
  onChange,
  errors,
  resetSignal = 0,
  activeSection: controlledSection,
  onSectionChange,
}: MixDesignFormProps) {
  const [internalSection, setInternalSection] = useState<SectionId>("customer");
  const activeSection = controlledSection ?? internalSection;
  const setActiveSection = (section: SectionId) => {
    setInternalSection(section);
    onSectionChange?.(section);
  };
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [dbSearch, setDbSearch] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [selectedRecordId, setSelectedRecordId] = useState("");

  useEffect(() => {
    if (resetSignal === 0) return;
    setDbSearch("");
    setSelectedCustomerId("");
    setSelectedRecordId("");
  }, [resetSignal]);

  const filteredCustomers = useMemo(() => {
    const q = dbSearch.trim().toLowerCase();
    if (!q) return LOCAL_DB.customers;
    const matchingClientIds = new Set(
      LOCAL_DB.records
        .filter(
          (r) =>
            r.customerName.toLowerCase().includes(q) ||
            r.siteName.toLowerCase().includes(q) ||
            r.reportNo.toLowerCase().includes(q) ||
            r.uidNo.toLowerCase().includes(q)
        )
        .map((r) => r.clientId)
    );
    return LOCAL_DB.customers.filter(
      (c) => c.name.toLowerCase().includes(q) || matchingClientIds.has(c.id)
    );
  }, [dbSearch]);

  const customerRecords = useMemo(() => {
    if (!selectedCustomerId) return [];
    return filterRecords(LOCAL_DB.records, selectedCustomerId, dbSearch).filter(
      (r) => r.uidNo.trim().length > 0
    );
  }, [selectedCustomerId, dbSearch]);

  const handleSelectCustomer = (customerId: string) => {
    setSelectedCustomerId(customerId);
    setSelectedRecordId("");
    if (!customerId) return;
    const customer = LOCAL_DB.customers.find((c) => c.id === customerId);
    if (!customer) return;
    onChange({
      ...doc,
      metadata: {
        ...doc.metadata,
        customerName: customer.name,
        customerAddress: customer.address || "",
        siteName: customer.siteName || "",
        reportNo: "",
        uidNo: "",
        dateOfReceipt: "",
        dateOfCasting: "",
        dateOfTesting: "",
        sampleDescription: "",
      },
    });
  };

  const handleSelectRecord = (recordId: string) => {
    setSelectedRecordId(recordId);
    if (!recordId) return;
    const record = LOCAL_DB.records.find((r) => r.id === recordId);
    if (!record) return;
    if (record.clientId) {
      setSelectedCustomerId(record.clientId);
    }
    const customer = LOCAL_DB.customers.find((c) => c.id === record.clientId);
    const nextCasting = record.dateOfCasting || "";
    const nextTesting =
      record.dateOfTesting ||
      (record.dateOfCasting
        ? addDaysToIsoDate(record.dateOfCasting, 28) || ""
        : "");

    onChange({
      ...doc,
      metadata: {
        ...doc.metadata,
        customerName: record.customerName || customer?.name || "",
        customerAddress: customer?.address || "",
        siteName: record.siteName || customer?.siteName || "",
        reportNo: record.reportNo || "",
        uidNo: record.uidNo || "",
        dateOfReceipt: record.dateOfReceipt || "",
        dateOfCasting: nextCasting,
        dateOfTesting: nextTesting,
        sampleDescription: record.sampleDescription || "",
      },
    });
  };

  const updateMeta = <K extends keyof MixDesignReportDocument["metadata"]>(
    key: K,
    value: MixDesignReportDocument["metadata"][K]
  ) => {
    const nextMeta = { ...doc.metadata, [key]: value };
    if (key === "dateOfCasting" && typeof value === "string") {
      const plus28 = addDaysToIsoDate(value, 28);
      if (plus28) {
        nextMeta.dateOfTesting = plus28;
      }
    }
    onChange({ ...doc, metadata: nextMeta });
  };

  const updateInputs = <K extends keyof MixDesignInputs>(
    key: K,
    value: MixDesignInputs[K]
  ) => {
    onChange({ ...doc, inputs: { ...doc.inputs, [key]: value } });
  };

  const updateConstants = <K extends keyof MixDesignConstants>(
    key: K,
    value: MixDesignConstants[K]
  ) => {
    onChange({ ...doc, constants: { ...doc.constants, [key]: value } });
  };

  const updateMaterials = <
    K extends keyof MixDesignReportDocument["materials"],
  >(
    key: K,
    value: MixDesignReportDocument["materials"][K]
  ) => {
    onChange({ ...doc, materials: { ...doc.materials, [key]: value } });
  };

  const updateTests = <K extends keyof MixDesignReportDocument["testResults"]>(
    key: K,
    value: MixDesignReportDocument["testResults"][K]
  ) => {
    onChange({ ...doc, testResults: { ...doc.testResults, [key]: value } });
  };

  // Compute SG difference for soft warning (> 0.05)
  const sg10 = Number.parseFloat(doc.materials.agg10mmSg);
  const sg20 = Number.parseFloat(doc.materials.agg20mmSg);
  const sgCrush = Number.parseFloat(doc.materials.crushSandSg);
  const avgCaSg =
    !Number.isNaN(sg10) && !Number.isNaN(sg20)
      ? (sg10 + sg20) / 2
      : !Number.isNaN(sg20)
        ? sg20
        : sg10;

  const caSgDiff =
    !Number.isNaN(avgCaSg) &&
    Math.abs(doc.inputs.sgCoarseAggregate - avgCaSg) > 0.05;
  const faSgDiff =
    !Number.isNaN(sgCrush) &&
    Math.abs(doc.inputs.sgFineAggregate - sgCrush) > 0.05;

  const handleSyncSg = () => {
    if (Number.isNaN(avgCaSg) && Number.isNaN(sgCrush)) return;
    const nextCa = !Number.isNaN(avgCaSg)
      ? Number(avgCaSg.toFixed(3))
      : doc.inputs.sgCoarseAggregate;
    const nextFa = !Number.isNaN(sgCrush)
      ? Number(sgCrush.toFixed(3))
      : doc.inputs.sgFineAggregate;

    const ok = window.confirm(
      `Sync mix-design specific gravities from Material Properties?\n\nCoarse Aggregate SG: ${doc.inputs.sgCoarseAggregate} → ${nextCa}\nFine Aggregate SG: ${doc.inputs.sgFineAggregate} → ${nextFa}`
    );
    if (!ok) return;

    onChange({
      ...doc,
      inputs: {
        ...doc.inputs,
        sgCoarseAggregate: nextCa,
        sgFineAggregate: nextFa,
      },
    });
  };

  const fineConformance = checkFineAggregateConformance(doc.fineGradation);

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
      {/* Section Tabs */}
      <div className="flex flex-wrap border-b border-slate-200 bg-slate-50 px-2 pt-2 gap-1">
        {SECTIONS.map((sec) => {
          const isActive = activeSection === sec.id;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => setActiveSection(sec.id)}
              className={`px-3.5 py-2 text-xs font-medium rounded-t-lg border-b-2 transition ${
                isActive
                  ? "bg-white text-slate-900 border-slate-900"
                  : "text-slate-600 border-transparent hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              {sec.label}
            </button>
          );
        })}
      </div>

      <div className="p-5 space-y-5">
        {activeSection === "customer" && (
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-900">
              Customer &amp; Report Details
            </h3>

            {/* Local Database Customer-wise Lookup */}
            <div className="rounded-lg border border-slate-200 bg-slate-50/80 p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-slate-800">
                    Load from Local Database (Customer-wise)
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {LOCAL_DB.customers.length} customers ·{" "}
                    {LOCAL_DB.records.length} records from backup
                  </p>
                </div>
                {(dbSearch || selectedCustomerId || selectedRecordId) && (
                  <button
                    type="button"
                    onClick={() => {
                      setDbSearch("");
                      setSelectedCustomerId("");
                      setSelectedRecordId("");
                    }}
                    className="text-[11px] font-medium text-slate-600 hover:text-slate-900 underline"
                  >
                    Clear selection
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Search Customer / Site / Report / UID
                  </label>
                  <input
                    type="text"
                    value={dbSearch}
                    onChange={(e) => setDbSearch(e.target.value)}
                    placeholder="Type to filter..."
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Customer Name ({filteredCustomers.length})
                  </label>
                  <div className="relative">
                    <select
                      value={selectedCustomerId}
                      onChange={(e) => handleSelectCustomer(e.target.value)}
                      className="w-full appearance-none rounded-lg border border-slate-300 bg-white pl-2.5 pr-8 py-1.5 text-xs text-slate-900 focus:border-slate-500 focus:outline-none"
                    >
                      <option value="">Select a customer...</option>
                      {filteredCustomers.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.recordCount})
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    UID No. {selectedCustomerId ? `(${customerRecords.length})` : ""}
                  </label>
                  <div className="relative">
                    <select
                      value={selectedRecordId}
                      disabled={!selectedCustomerId}
                      onChange={(e) => handleSelectRecord(e.target.value)}
                      className="w-full appearance-none rounded-lg border border-slate-300 bg-white pl-2.5 pr-8 py-1.5 text-xs text-slate-900 focus:border-slate-500 focus:outline-none disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed"
                    >
                      <option value="">
                        {selectedCustomerId
                          ? customerRecords.length > 0
                            ? "Select UID under this customer..."
                            : "No UIDs found for this customer"
                          : "Select a customer first..."}
                      </option>
                      {customerRecords.map((r) => (
                        <option key={r.id} value={r.id}>
                          {formatRecordOptionLabel(r)}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className={`pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 ${
                        selectedCustomerId ? "text-slate-500" : "text-slate-400"
                      }`}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Customer Name *
                </label>
                <input
                  type="text"
                  value={doc.metadata.customerName}
                  onChange={(e) => updateMeta("customerName", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
                {errors.customerName && (
                  <p className="text-xs text-red-600 mt-1">
                    {errors.customerName}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Name of Site
                </label>
                <input
                  type="text"
                  value={doc.metadata.siteName}
                  onChange={(e) => updateMeta("siteName", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Customer Address
                </label>
                <textarea
                  rows={2}
                  value={doc.metadata.customerAddress}
                  onChange={(e) =>
                    updateMeta("customerAddress", e.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Report No. *
                </label>
                <input
                  type="text"
                  value={doc.metadata.reportNo}
                  onChange={(e) => updateMeta("reportNo", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
                {errors.reportNo && (
                  <p className="text-xs text-red-600 mt-1">{errors.reportNo}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  UID No.
                </label>
                <input
                  type="text"
                  value={doc.metadata.uidNo}
                  onChange={(e) => updateMeta("uidNo", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Date of Receipt
                </label>
                <input
                  type="date"
                  value={doc.metadata.dateOfReceipt}
                  onChange={(e) => updateMeta("dateOfReceipt", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Date of Casting
                </label>
                <input
                  type="date"
                  value={doc.metadata.dateOfCasting}
                  onChange={(e) => updateMeta("dateOfCasting", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Date of Testing{" "}
                  <span className="text-[11px] font-normal text-slate-400">
                    (auto-filled +28 days, editable)
                  </span>
                </label>
                <input
                  type="date"
                  value={doc.metadata.dateOfTesting}
                  onChange={(e) => updateMeta("dateOfTesting", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Report Date
                </label>
                <input
                  type="date"
                  value={doc.metadata.reportDate}
                  onChange={(e) => updateMeta("reportDate", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Sample Description
                </label>
                <textarea
                  rows={2}
                  value={doc.metadata.sampleDescription}
                  onChange={(e) =>
                    updateMeta("sampleDescription", e.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
            </div>
          </div>
        )}

        {activeSection === "mix" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Mix Design Inputs (Excel Orange Cells)
                </h3>
                <p className="text-xs text-slate-500">
                  Grade: {GRADE_CONFIGS[doc.inputs.grade].label}
                </p>
              </div>
              <button
                type="button"
                onClick={handleSyncSg}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Sync SG from Material Properties
              </button>
            </div>

            {(caSgDiff || faSgDiff) && (
              <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">
                <strong>Specific Gravity notice:</strong> Mix-design SG differs
                from Material Properties SG by more than 0.05 (
                {caSgDiff &&
                  `CA: ${doc.inputs.sgCoarseAggregate} vs avg ${avgCaSg.toFixed(2)}`}
                {caSgDiff && faSgDiff ? "; " : ""}
                {faSgDiff &&
                  `FA: ${doc.inputs.sgFineAggregate} vs ${sgCrush.toFixed(2)}`}
                ).
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Water-Cement Ratio (E8)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={doc.inputs.wcRatio}
                  onChange={(e) =>
                    updateInputs("wcRatio", Number.parseFloat(e.target.value) || 0)
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
                {errors.wcRatio && (
                  <p className="text-xs text-red-600 mt-1">{errors.wcRatio}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Slump Adjustment % (H11)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={doc.inputs.slumpAdjustmentPct}
                  onChange={(e) =>
                    updateInputs(
                      "slumpAdjustmentPct",
                      Number.parseFloat(e.target.value) || 0
                    )
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
                {errors.slumpAdjustmentPct && (
                  <p className="text-xs text-red-600 mt-1">
                    {errors.slumpAdjustmentPct}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Admixture Water Reduction % (J13)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={doc.inputs.admixWaterReductionPct}
                  onChange={(e) =>
                    updateInputs(
                      "admixWaterReductionPct",
                      Number.parseFloat(e.target.value) || 0
                    )
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
                {errors.admixWaterReductionPct && (
                  <p className="text-xs text-red-600 mt-1">
                    {errors.admixWaterReductionPct}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Admixture Dosage kg/m³ (G37)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={doc.inputs.admixDosageKg}
                  onChange={(e) =>
                    updateInputs(
                      "admixDosageKg",
                      Number.parseFloat(e.target.value) || 0
                    )
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
                {errors.admixDosageKg && (
                  <p className="text-xs text-red-600 mt-1">
                    {errors.admixDosageKg}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Coarse Aggregate SG (H48)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={doc.inputs.sgCoarseAggregate}
                  onChange={(e) =>
                    updateInputs(
                      "sgCoarseAggregate",
                      Number.parseFloat(e.target.value) || 0
                    )
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
                {errors.sgCoarseAggregate && (
                  <p className="text-xs text-red-600 mt-1">
                    {errors.sgCoarseAggregate}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Fine Aggregate SG (H53)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={doc.inputs.sgFineAggregate}
                  onChange={(e) =>
                    updateInputs(
                      "sgFineAggregate",
                      Number.parseFloat(e.target.value) || 0
                    )
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
                {errors.sgFineAggregate && (
                  <p className="text-xs text-red-600 mt-1">
                    {errors.sgFineAggregate}
                  </p>
                )}
              </div>
            </div>

            {/* Manual Override Section */}
            <div className="rounded-lg border border-slate-200 p-4 space-y-3 bg-slate-50/60">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={doc.inputs.overrideActive}
                  onChange={(e) =>
                    updateInputs("overrideActive", e.target.checked)
                  }
                  className="h-4 w-4 rounded border-slate-300"
                />
                <span className="text-xs font-semibold text-slate-800">
                  Manual override for final water and cement
                </span>
              </label>

              {doc.inputs.overrideActive && (
                <>
                  <div className="rounded bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">
                    Manual override active – aggregates &amp; density remain
                    from formula
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Override Final Water (L / kg)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={doc.inputs.overrideWaterKg}
                        onChange={(e) =>
                          updateInputs(
                            "overrideWaterKg",
                            Number.parseFloat(e.target.value) || 0
                          )
                        }
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                      />
                      {errors.overrideWaterKg && (
                        <p className="text-xs text-red-600 mt-1">
                          {errors.overrideWaterKg}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Override Cement (kg/m³)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={doc.inputs.overrideCementKg}
                        onChange={(e) =>
                          updateInputs(
                            "overrideCementKg",
                            Number.parseFloat(e.target.value) || 0
                          )
                        }
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                      />
                      {errors.overrideCementKg && (
                        <p className="text-xs text-red-600 mt-1">
                          {errors.overrideCementKg}
                        </p>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Collapsible Advanced / IS Code Constants */}
            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <button
                type="button"
                onClick={() => setShowAdvanced((s) => !s)}
                className="w-full flex items-center justify-between px-4 py-2.5 bg-slate-50 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                <span>Advanced / IS Code Constants</span>
                <span>{showAdvanced ? "Hide" : "Show"}</span>
              </button>
              {showAdvanced && (
                <div className="p-4 grid grid-cols-2 md:grid-cols-3 gap-3 bg-white">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      fck (N/mm²)
                    </label>
                    <input
                      type="number"
                      value={doc.constants.fck}
                      onChange={(e) =>
                        updateConstants(
                          "fck",
                          Number.parseFloat(e.target.value) || 0
                        )
                      }
                      className="w-full rounded border border-slate-300 px-2.5 py-1 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Std. Deviation s
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={doc.constants.standardDeviation}
                      onChange={(e) =>
                        updateConstants(
                          "standardDeviation",
                          Number.parseFloat(e.target.value) || 0
                        )
                      }
                      className="w-full rounded border border-slate-300 px-2.5 py-1 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Base Water 20mm (kg)
                    </label>
                    <input
                      type="number"
                      value={doc.constants.baseWater20mm}
                      onChange={(e) =>
                        updateConstants(
                          "baseWater20mm",
                          Number.parseFloat(e.target.value) || 0
                        )
                      }
                      className="w-full rounded border border-slate-300 px-2.5 py-1 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      SG Cement
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={doc.constants.sgCement}
                      onChange={(e) =>
                        updateConstants(
                          "sgCement",
                          Number.parseFloat(e.target.value) || 0
                        )
                      }
                      className="w-full rounded border border-slate-300 px-2.5 py-1 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      SG Admixture
                    </label>
                    <input
                      type="number"
                      step="0.001"
                      value={doc.constants.sgAdmixture}
                      onChange={(e) =>
                        updateConstants(
                          "sgAdmixture",
                          Number.parseFloat(e.target.value) || 0
                        )
                      }
                      className="w-full rounded border border-slate-300 px-2.5 py-1 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Entrapped Air (m³)
                    </label>
                    <input
                      type="number"
                      step="0.005"
                      value={doc.constants.entrappedAirVol}
                      onChange={(e) =>
                        updateConstants(
                          "entrappedAirVol",
                          Number.parseFloat(e.target.value) || 0
                        )
                      }
                      className="w-full rounded border border-slate-300 px-2.5 py-1 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      CA Volume Base (D21)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={doc.constants.caVolumeBase}
                      onChange={(e) =>
                        updateConstants(
                          "caVolumeBase",
                          Number.parseFloat(e.target.value) || 0
                        )
                      }
                      className="w-full rounded border border-slate-300 px-2.5 py-1 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      CA Correction (F21)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={doc.constants.caVolumeCorrection}
                      onChange={(e) =>
                        updateConstants(
                          "caVolumeCorrection",
                          Number.parseFloat(e.target.value) || 0
                        )
                      }
                      className="w-full rounded border border-slate-300 px-2.5 py-1 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Batch Cement (kg)
                    </label>
                    <input
                      type="number"
                      value={doc.constants.batchCementKg}
                      onChange={(e) =>
                        updateConstants(
                          "batchCementKg",
                          Number.parseFloat(e.target.value) || 0
                        )
                      }
                      className="w-full rounded border border-slate-300 px-2.5 py-1 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      CA 10 mm Split %
                    </label>
                    <input
                      type="number"
                      value={doc.constants.ca10mmSplitPct}
                      onChange={(e) => {
                        const v = Number.parseFloat(e.target.value) || 0;
                        onChange({
                          ...doc,
                          constants: {
                            ...doc.constants,
                            ca10mmSplitPct: v,
                            ca20mmSplitPct: 100 - v,
                          },
                        });
                      }}
                      className="w-full rounded border border-slate-300 px-2.5 py-1 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      CA 20 mm Split %
                    </label>
                    <input
                      type="number"
                      value={doc.constants.ca20mmSplitPct}
                      onChange={(e) => {
                        const v = Number.parseFloat(e.target.value) || 0;
                        onChange({
                          ...doc,
                          constants: {
                            ...doc.constants,
                            ca20mmSplitPct: v,
                            ca10mmSplitPct: 100 - v,
                          },
                        });
                      }}
                      className="w-full rounded border border-slate-300 px-2.5 py-1 text-xs"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeSection === "materials" && (
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-900">
              Material Properties &amp; Design Assumptions
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Type &amp; Brand of Cement
                </label>
                <input
                  type="text"
                  value={doc.materials.cementTypeAndBrand}
                  onChange={(e) =>
                    updateMaterials("cementTypeAndBrand", e.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Specific Gravity of Cement
                </label>
                <input
                  type="text"
                  value={doc.materials.cementSg}
                  onChange={(e) => updateMaterials("cementSg", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  10 mm Agg. Specific Gravity
                </label>
                <input
                  type="text"
                  value={doc.materials.agg10mmSg}
                  onChange={(e) => updateMaterials("agg10mmSg", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  10 mm % Water Absorption / DLBD (kg/l)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Water Abs."
                    value={doc.materials.agg10mmWaterAbs}
                    onChange={(e) =>
                      updateMaterials("agg10mmWaterAbs", e.target.value)
                    }
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="DLBD (kg/l)"
                    value={doc.materials.agg10mmDlbd}
                    onChange={(e) =>
                      updateMaterials("agg10mmDlbd", e.target.value)
                    }
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  20 mm Agg. Specific Gravity
                </label>
                <input
                  type="text"
                  value={doc.materials.agg20mmSg}
                  onChange={(e) => updateMaterials("agg20mmSg", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  20 mm % Water Absorption / DLBD (kg/l)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Water Abs."
                    value={doc.materials.agg20mmWaterAbs}
                    onChange={(e) =>
                      updateMaterials("agg20mmWaterAbs", e.target.value)
                    }
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="DLBD (kg/l)"
                    value={doc.materials.agg20mmDlbd}
                    onChange={(e) =>
                      updateMaterials("agg20mmDlbd", e.target.value)
                    }
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Crushed Sand Specific Gravity
                </label>
                <input
                  type="text"
                  value={doc.materials.crushSandSg}
                  onChange={(e) =>
                    updateMaterials("crushSandSg", e.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Crushed Sand % Water Abs. / DLBD (kg/l)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={doc.materials.crushSandWaterAbs}
                    onChange={(e) =>
                      updateMaterials("crushSandWaterAbs", e.target.value)
                    }
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                  />
                  <input
                    type="text"
                    value={doc.materials.crushSandDlbd}
                    onChange={(e) =>
                      updateMaterials("crushSandDlbd", e.target.value)
                    }
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Max Nominal Size (MSA)
                </label>
                <input
                  type="text"
                  value={doc.materials.maxNominalSize}
                  onChange={(e) =>
                    updateMaterials("maxNominalSize", e.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Admixture Brand Name
                </label>
                <input
                  type="text"
                  value={doc.materials.admixtureBrand}
                  onChange={(e) =>
                    updateMaterials("admixtureBrand", e.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Exposure Condition
                </label>
                <input
                  type="text"
                  value={doc.materials.exposureCondition}
                  onChange={(e) =>
                    updateMaterials("exposureCondition", e.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Degree of Supervision
                </label>
                <input
                  type="text"
                  value={doc.materials.degreeOfSupervision}
                  onChange={(e) =>
                    updateMaterials("degreeOfSupervision", e.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Method of Concrete Placing
                </label>
                <input
                  type="text"
                  value={doc.materials.methodOfPlacing}
                  onChange={(e) =>
                    updateMaterials("methodOfPlacing", e.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
            </div>
          </div>
        )}

        {activeSection === "tests" && (
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-900">
              Trial Mix Observations &amp; Compressive Strength
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Trial Mix Observations No.
                </label>
                <input
                  type="text"
                  value={doc.testResults.trialMixNo}
                  onChange={(e) => updateTests("trialMixNo", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Initial Slump (mm)
                </label>
                <input
                  type="text"
                  value={doc.testResults.slumpInitialMm}
                  onChange={(e) =>
                    updateTests("slumpInitialMm", e.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  1 Hour Slump (mm)
                </label>
                <input
                  type="text"
                  value={doc.testResults.slump1HrMm}
                  onChange={(e) => updateTests("slump1HrMm", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  2 Hours Slump (mm)
                </label>
                <input
                  type="text"
                  value={doc.testResults.slump2HrMm}
                  onChange={(e) => updateTests("slump2HrMm", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Accelerated Cube Test 1 day (N/mm² or NA)
                </label>
                <input
                  type="text"
                  value={doc.testResults.strengthAccelerated}
                  onChange={(e) =>
                    updateTests("strengthAccelerated", e.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  3 Days Strength (N/mm² or NA)
                </label>
                <input
                  type="text"
                  value={doc.testResults.strength3Day}
                  onChange={(e) => updateTests("strength3Day", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  7 Days Strength (N/mm² or NA)
                </label>
                <input
                  type="text"
                  value={doc.testResults.strength7Day}
                  onChange={(e) => updateTests("strength7Day", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  28 Days Strength (N/mm² or NA)
                </label>
                <input
                  type="text"
                  value={doc.testResults.strength28Day}
                  onChange={(e) => updateTests("strength28Day", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
            </div>
          </div>
        )}

        {activeSection === "gradation" && (
          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-semibold text-slate-900">
                  A. Fine Aggregate Gradation (Crush Sand — IS 383 Zone I)
                </h3>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    fineConformance.conforms
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-red-50 text-red-700 border border-red-200"
                  }`}
                >
                  {fineConformance.conforms
                    ? "Conforming to Zone I"
                    : `Out of Zone I (${fineConformance.failingSieves.join(", ")})`}
                </span>
              </div>
              {errors.fineGradation && (
                <p className="text-xs text-red-600 mb-2">
                  {errors.fineGradation}
                </p>
              )}
              <div className="overflow-x-auto border border-slate-200 rounded-lg">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 text-slate-700">
                    <tr>
                      <th className="text-left py-2 px-3">Sieve Size</th>
                      <th className="text-left py-2 px-3">% Passing</th>
                      <th className="text-left py-2 px-3">IS 383 Zone I</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {doc.fineGradation.map((row, idx) => (
                      <tr key={row.sieve}>
                        <td className="py-1.5 px-3 font-medium">{row.sieve}</td>
                        <td className="py-1.5 px-3">
                          <input
                            type="text"
                            value={row.passingPct}
                            onChange={(e) => {
                              const next = doc.fineGradation.map((r, i) =>
                                i === idx
                                  ? { ...r, passingPct: e.target.value }
                                  : r
                              );
                              onChange({ ...doc, fineGradation: next });
                            }}
                            className="w-28 rounded border border-slate-300 px-2 py-1 text-xs"
                          />
                        </td>
                        <td className="py-1.5 px-3 text-slate-500">
                          {row.limitMin !== undefined &&
                          row.limitMax !== undefined
                            ? row.limitMin === row.limitMax
                              ? `${row.limitMin}`
                              : `${row.limitMin} – ${row.limitMax}`
                            : "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-2">
                B. Coarse Aggregate Gradation ({doc.constants.ca20mmSplitPct}% 20
                mm &amp; {doc.constants.ca10mmSplitPct}% 10 mm)
              </h3>
              {(errors.coarse20mmGradation || errors.coarse10mmGradation) && (
                <p className="text-xs text-red-600 mb-2">
                  {errors.coarse20mmGradation || errors.coarse10mmGradation}
                </p>
              )}
              <div className="overflow-x-auto border border-slate-200 rounded-lg">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 text-slate-700">
                    <tr>
                      <th className="text-left py-2 px-3">Sieve Size</th>
                      <th className="text-left py-2 px-3">% Passing 20 mm</th>
                      <th className="text-left py-2 px-3">% Passing 10 mm</th>
                      <th className="text-left py-2 px-3">IS 383 Limits</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {doc.coarseGradation.map((row, idx) => (
                      <tr key={row.sieve}>
                        <td className="py-1.5 px-3 font-medium">{row.sieve}</td>
                        <td className="py-1.5 px-3">
                          <input
                            type="text"
                            placeholder="----"
                            value={row.passing20mm}
                            onChange={(e) => {
                              const next = doc.coarseGradation.map((r, i) =>
                                i === idx
                                  ? { ...r, passing20mm: e.target.value }
                                  : r
                              );
                              onChange({ ...doc, coarseGradation: next });
                            }}
                            className="w-24 rounded border border-slate-300 px-2 py-1 text-xs"
                          />
                        </td>
                        <td className="py-1.5 px-3">
                          <input
                            type="text"
                            placeholder="----"
                            value={row.passing10mm}
                            onChange={(e) => {
                              const next = doc.coarseGradation.map((r, i) =>
                                i === idx
                                  ? { ...r, passing10mm: e.target.value }
                                  : r
                              );
                              onChange({ ...doc, coarseGradation: next });
                            }}
                            className="w-24 rounded border border-slate-300 px-2 py-1 text-xs"
                          />
                        </td>
                        <td className="py-1.5 px-3 text-slate-500">
                          {row.limit20mmMin !== undefined
                            ? `20mm: ${row.limit20mmMin}–${row.limit20mmMax}`
                            : ""}
                          {row.limit20mmMin !== undefined &&
                          row.limit10mmMin !== undefined
                            ? " | "
                            : ""}
                          {row.limit10mmMin !== undefined
                            ? `10mm: ${row.limit10mmMin}–${row.limit10mmMax}`
                            : ""}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
