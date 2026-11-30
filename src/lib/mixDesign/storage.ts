import {
  DEFAULT_LAB_SETTINGS,
  SAMPLE_REPORT_DOCUMENT,
} from "./defaults";
import type { LabSettings, MixDesignReportDocument } from "./types";

const REPORT_DRAFT_KEY = "sitedocs:m30:draft:v1";
const LAB_SETTINGS_KEY = "sitedocs:lab:settings:v1";

export function loadReportDraft(): MixDesignReportDocument {
  if (typeof window === "undefined") return SAMPLE_REPORT_DOCUMENT;
  try {
    const raw = window.localStorage.getItem(REPORT_DRAFT_KEY);
    if (!raw) return SAMPLE_REPORT_DOCUMENT;
    const parsed = JSON.parse(raw) as Partial<MixDesignReportDocument>;
    if (!parsed || parsed.version !== 1) return SAMPLE_REPORT_DOCUMENT;
    return {
      version: 1,
      metadata: { ...SAMPLE_REPORT_DOCUMENT.metadata, ...parsed.metadata },
      inputs: { ...SAMPLE_REPORT_DOCUMENT.inputs, ...parsed.inputs },
      constants: { ...SAMPLE_REPORT_DOCUMENT.constants, ...parsed.constants },
      materials: { ...SAMPLE_REPORT_DOCUMENT.materials, ...parsed.materials },
      testResults: {
        ...SAMPLE_REPORT_DOCUMENT.testResults,
        ...parsed.testResults,
      },
      fineGradation: Array.isArray(parsed.fineGradation)
        ? parsed.fineGradation
        : SAMPLE_REPORT_DOCUMENT.fineGradation,
      coarseGradation: Array.isArray(parsed.coarseGradation)
        ? parsed.coarseGradation
        : SAMPLE_REPORT_DOCUMENT.coarseGradation,
    };
  } catch {
    return SAMPLE_REPORT_DOCUMENT;
  }
}

export function saveReportDraft(doc: MixDesignReportDocument): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(REPORT_DRAFT_KEY, JSON.stringify(doc));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function loadLabSettings(): LabSettings {
  if (typeof window === "undefined") return DEFAULT_LAB_SETTINGS;
  try {
    const raw = window.localStorage.getItem(LAB_SETTINGS_KEY);
    if (!raw) return DEFAULT_LAB_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<LabSettings>;
    return { ...DEFAULT_LAB_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_LAB_SETTINGS;
  }
}

export function saveLabSettings(settings: LabSettings): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LAB_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function exportReportJson(doc: MixDesignReportDocument): string {
  return JSON.stringify(doc, null, 2);
}

export function parseImportedReportJson(
  jsonText: string
): { ok: true; data: MixDesignReportDocument } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(jsonText) as Partial<MixDesignReportDocument>;
    if (!parsed || typeof parsed !== "object" || !parsed.inputs || !parsed.metadata) {
      return { ok: false, error: "Invalid report JSON structure." };
    }
    return {
      ok: true,
      data: {
        version: 1,
        metadata: { ...SAMPLE_REPORT_DOCUMENT.metadata, ...parsed.metadata },
        inputs: { ...SAMPLE_REPORT_DOCUMENT.inputs, ...parsed.inputs },
        constants: { ...SAMPLE_REPORT_DOCUMENT.constants, ...parsed.constants },
        materials: { ...SAMPLE_REPORT_DOCUMENT.materials, ...parsed.materials },
        testResults: {
          ...SAMPLE_REPORT_DOCUMENT.testResults,
          ...parsed.testResults,
        },
        fineGradation: Array.isArray(parsed.fineGradation)
          ? parsed.fineGradation
          : SAMPLE_REPORT_DOCUMENT.fineGradation,
        coarseGradation: Array.isArray(parsed.coarseGradation)
          ? parsed.coarseGradation
          : SAMPLE_REPORT_DOCUMENT.coarseGradation,
      },
    };
  } catch {
    return { ok: false, error: "Could not parse JSON file." };
  }
}
