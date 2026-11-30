"use client";

import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { LabSettingsModal } from "@/components/LabSettingsModal";
import { LivePreviewPanel } from "@/components/LivePreviewPanel";
import { MixDesignForm } from "@/components/MixDesignForm";
import { ReportPrintView } from "@/components/ReportPrintView";
import {
  DEFAULT_LAB_SETTINGS,
  SAMPLE_REPORT_DOCUMENT,
} from "@/lib/mixDesign/defaults";
import { calculateMixDesign, roundForReport } from "@/lib/mixDesign/m30";
import {
  exportReportJson,
  loadLabSettings,
  loadReportDraft,
  parseImportedReportJson,
  saveLabSettings,
  saveReportDraft,
} from "@/lib/mixDesign/storage";
import type { LabSettings, MixDesignReportDocument } from "@/lib/mixDesign/types";
import { validateReport } from "@/lib/mixDesign/validation";

export default function HomePage() {
  const [doc, setDoc] = useState<MixDesignReportDocument>(
    SAMPLE_REPORT_DOCUMENT
  );
  const [settings, setSettings] = useState<LabSettings>(DEFAULT_LAB_SETTINGS);
  const [hydrated, setHydrated] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"editor" | "report">("editor");
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      setDoc(loadReportDraft());
      setSettings(loadLabSettings());
      setHydrated(true);
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (hydrated) {
      saveReportDraft(doc);
    }
  }, [doc, hydrated]);

  useEffect(() => {
    if (hydrated) {
      saveLabSettings(settings);
    }
  }, [settings, hydrated]);

  const calculated = useMemo(
    () => calculateMixDesign(doc.inputs, doc.constants),
    [doc.inputs, doc.constants]
  );
  const rounded = useMemo(() => roundForReport(calculated), [calculated]);
  const errors = useMemo(() => validateReport(doc), [doc]);
  const hasErrors = Object.keys(errors).length > 0;

  const handleExportJson = () => {
    const json = exportReportJson(doc);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const safeReport = doc.metadata.reportNo
      .replace(/[^a-z0-9_-]+/gi, "_")
      .replace(/^_+|_+$/g, "");
    a.download = `mix-design-${safeReport || "report"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      const parsed = parseImportedReportJson(reader.result);
      if (!parsed.ok) {
        setImportError(parsed.error);
        return;
      }
      setDoc(parsed.data);
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handlePrintPdf = () => {
    if (hasErrors) return;
    window.print();
  };

  return (
    <>
      {/* Interactive App Shell (hidden when printing) */}
      <div className="min-h-screen bg-slate-50 print:hidden">
        <header className="bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-lg font-bold text-slate-900">
                Concrete Mix Design Report Generator
              </h1>
              <p className="text-xs text-slate-500">
                IS 10262:2019 · M30 Prototype · Draft saved locally
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg border border-slate-300 bg-slate-100 p-0.5 mr-1">
                <button
                  type="button"
                  onClick={() => setViewMode("editor")}
                  className={`rounded-md px-3 py-1 text-xs font-medium transition ${
                    viewMode === "editor"
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Form Editor
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("report")}
                  className={`rounded-md px-3 py-1 text-xs font-medium transition ${
                    viewMode === "report"
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  A4 Report View
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDoc(SAMPLE_REPORT_DOCUMENT);
                  setImportError(null);
                }}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Reset Sample
              </button>
              <button
                type="button"
                onClick={handleExportJson}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Export JSON
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Import JSON
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportJson}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Lab Settings
              </button>
            </div>
          </div>
        </header>

        {importError && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-3">
            <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
              {importError}
            </div>
          </div>
        )}

        {viewMode === "editor" ? (
          <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8">
              <MixDesignForm doc={doc} onChange={setDoc} errors={errors} />
            </div>
            <div className="lg:col-span-4">
              <LivePreviewPanel
                inputs={doc.inputs}
                calculated={calculated}
                rounded={rounded}
                batchCementKg={doc.constants.batchCementKg}
                onOpenPreview={() => {
                  setViewMode("report");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                onPrintPdf={handlePrintPdf}
                hasErrors={hasErrors}
              />
            </div>
          </main>
        ) : (
          <main className="bg-slate-200/80 min-h-[calc(100vh-65px)] py-6 px-4 overflow-x-auto">
            <div className="max-w-[210mm] mx-auto mb-4 flex flex-wrap items-center justify-between gap-2 bg-white rounded-lg px-4 py-2.5 shadow-sm border border-slate-200">
              <span className="text-xs font-semibold text-slate-700">
                2-Page A4 Report View (Times New Roman)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setViewMode("editor")}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Back to Form
                </button>
                <button
                  type="button"
                  onClick={handlePrintPdf}
                  disabled={hasErrors}
                  className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-50"
                >
                  Download / Print PDF
                </button>
              </div>
            </div>
            <ReportPrintView doc={doc} rounded={rounded} settings={settings} />
          </main>
        )}
      </div>

      {/* Print-only root (always rendered for window.print()) */}
      <div className="hidden print:block">
        <ReportPrintView doc={doc} rounded={rounded} settings={settings} />
      </div>

      <LabSettingsModal
        open={settingsOpen}
        settings={settings}
        onChange={setSettings}
        onClose={() => setSettingsOpen(false)}
      />
    </>
  );
}
