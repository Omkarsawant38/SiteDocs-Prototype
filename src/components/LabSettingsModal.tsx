"use client";

import type { ChangeEvent } from "react";
import type { LabSettings } from "@/lib/mixDesign/types";
import { DEFAULT_LAB_SETTINGS } from "@/lib/mixDesign/defaults";

interface LabSettingsModalProps {
  open: boolean;
  settings: LabSettings;
  onChange: (next: LabSettings) => void;
  onClose: () => void;
}

function ImageUploadField({
  label,
  hint,
  value,
  onSelect,
  onClear,
}: {
  label: string;
  hint: string;
  value?: string;
  onSelect: (dataUrl: string) => void;
  onClear: () => void;
}) {
  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onSelect(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="rounded-lg border border-slate-200 p-3 space-y-2">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-xs font-semibold text-slate-800">{label}</div>
          <div className="text-[11px] text-slate-500">{hint}</div>
        </div>
        {value && (
          <button
            type="button"
            onClick={onClear}
            className="text-xs text-red-600 hover:underline"
          >
            Remove
          </button>
        )}
      </div>
      {value && (
        <div className="bg-slate-50 border border-slate-100 rounded p-1.5 flex justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt={label}
            className="max-h-16 object-contain"
          />
        </div>
      )}
      <input
        type="file"
        accept="image/*"
        onChange={handleFile}
        className="block w-full text-xs text-slate-600 file:mr-3 file:rounded file:border-0 file:bg-slate-100 file:px-2.5 file:py-1 file:text-xs file:font-medium file:text-slate-700 hover:file:bg-slate-200"
      />
    </div>
  );
}

export function LabSettingsModal({
  open,
  settings,
  onChange,
  onClose,
}: LabSettingsModalProps) {
  if (!open) return null;

  const update = <K extends keyof LabSettings>(key: K, val: LabSettings[K]) => {
    onChange({ ...settings, [key]: val });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 print:hidden">
      <div className="bg-white rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Lab Settings &amp; Letterhead
            </h2>
            <p className="text-xs text-slate-500">
              Saved automatically in your browser. No sample logos or signatures
              are bundled.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100"
          >
            Close
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Lab Name
              </label>
              <input
                type="text"
                value={settings.labName}
                onChange={(e) => update("labName", e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Lab Subtitle
              </label>
              <input
                type="text"
                value={settings.labSubtitle}
                onChange={(e) => update("labSubtitle", e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Certifications (one per line)
              </label>
              <textarea
                rows={3}
                value={settings.certifications}
                onChange={(e) => update("certifications", e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Address
              </label>
              <textarea
                rows={3}
                value={settings.address}
                onChange={(e) => update("address", e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Email
              </label>
              <input
                type="text"
                value={settings.email}
                onChange={(e) => update("email", e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Website
              </label>
              <input
                type="text"
                value={settings.website}
                onChange={(e) => update("website", e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Phone
              </label>
              <input
                type="text"
                value={settings.phone}
                onChange={(e) => update("phone", e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Footer Tagline
              </label>
              <input
                type="text"
                value={settings.tagline}
                onChange={(e) => update("tagline", e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              />
            </div>
          </div>

          <div className="border-t border-slate-200 pt-4">
            <h3 className="text-sm font-semibold text-slate-900 mb-3">
              Default Signatories
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Checked By Name
                </label>
                <input
                  type="text"
                  value={settings.checkedByName}
                  onChange={(e) => update("checkedByName", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Checked By Designation
                </label>
                <input
                  type="text"
                  value={settings.checkedByDesignation}
                  onChange={(e) => update("checkedByDesignation", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Authorised Signatory Name
                </label>
                <input
                  type="text"
                  value={settings.authorisedByName}
                  onChange={(e) => update("authorisedByName", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Authorised Signatory Designation
                </label>
                <input
                  type="text"
                  value={settings.authorisedByDesignation}
                  onChange={(e) =>
                    update("authorisedByDesignation", e.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-4">
            <h3 className="text-sm font-semibold text-slate-900 mb-3">
              Letterhead, Signatures &amp; Stamp Images
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <ImageUploadField
                label="Full Header Image (Letterhead Stripe)"
                hint="Optional full-width banner replacing text header"
                value={settings.headerImageDataUrl}
                onSelect={(d) => update("headerImageDataUrl", d)}
                onClear={() => update("headerImageDataUrl", undefined)}
              />
              <ImageUploadField
                label="Footer Image"
                hint="Optional full-width banner replacing text footer"
                value={settings.footerImageDataUrl}
                onSelect={(d) => update("footerImageDataUrl", d)}
                onClear={() => update("footerImageDataUrl", undefined)}
              />
              <ImageUploadField
                label="Lab Logo"
                hint="Used when Full Header Image is not uploaded"
                value={settings.logoDataUrl}
                onSelect={(d) => update("logoDataUrl", d)}
                onClear={() => update("logoDataUrl", undefined)}
              />
              <ImageUploadField
                label="Company Stamp"
                hint="Placed between signatories on Page 1 & Page 2"
                value={settings.stampDataUrl}
                onSelect={(d) => update("stampDataUrl", d)}
                onClear={() => update("stampDataUrl", undefined)}
              />
              <ImageUploadField
                label="Checked By Signature"
                hint="PNG with transparent background recommended"
                value={settings.checkedBySignatureDataUrl}
                onSelect={(d) => update("checkedBySignatureDataUrl", d)}
                onClear={() => update("checkedBySignatureDataUrl", undefined)}
              />
              <ImageUploadField
                label="Authorised Signatory Signature"
                hint="PNG with transparent background recommended"
                value={settings.authorisedSignatureDataUrl}
                onSelect={(d) => update("authorisedSignatureDataUrl", d)}
                onClear={() => update("authorisedSignatureDataUrl", undefined)}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between px-6 py-3 border-t border-slate-200 bg-slate-50">
          <button
            type="button"
            onClick={() => onChange({ ...DEFAULT_LAB_SETTINGS })}
            className="text-xs text-slate-600 hover:text-slate-900 underline"
          >
            Reset to defaults
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
