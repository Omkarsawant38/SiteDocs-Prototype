"use client";

import {
  formatDateDDMMYYYY,
  formatFineAggregateRemark,
} from "@/lib/mixDesign/m30";
import type {
  LabSettings,
  MixDesignReportDocument,
  RoundedReportValues,
} from "@/lib/mixDesign/types";

interface ReportPrintViewProps {
  doc: MixDesignReportDocument;
  rounded: RoundedReportValues;
  settings: LabSettings;
}

function formatLimit(min?: number, max?: number): string {
  if (min === undefined || max === undefined) return "-----";
  if (min === max) return min === 100 ? "100.00" : String(min);
  return `${min} - ${max}`;
}

export function ReportPrintView({
  doc,
  rounded,
  settings,
}: ReportPrintViewProps) {
  const fineRemark = formatFineAggregateRemark(doc.fineGradation);

  const formatStrength = (val: string) => {
    const trimmed = val.trim();
    if (!trimmed || trimmed.toUpperCase() === "NA" || trimmed.toUpperCase() === "N.A.") {
      return trimmed || "NA";
    }
    const num = Number.parseFloat(trimmed);
    return Number.isNaN(num) ? trimmed : `${num.toFixed(2)} N/mm2`;
  };

  const renderCustomerAndDates = () => (
    <div className="grid grid-cols-12 gap-3 text-[11px] leading-snug">
      <div className="col-span-7 space-y-0.5">
        <div>
          <span className="font-bold">Customer Name:</span>{" "}
          {doc.metadata.customerName}
        </div>
        <div>
          <span className="font-bold">Customer Address:</span>{" "}
          {doc.metadata.customerAddress}
        </div>
        <div>
          <span className="font-bold">Name of Site:</span>{" "}
          {doc.metadata.siteName}
        </div>
      </div>
      <div className="col-span-5 space-y-0.5 pl-4">
        <div>
          <span className="font-bold">Date of Receipt:</span>{" "}
          {formatDateDDMMYYYY(doc.metadata.dateOfReceipt)}
        </div>
        <div>
          <span className="font-bold">Date of Casting:</span>{" "}
          {formatDateDDMMYYYY(doc.metadata.dateOfCasting)}
        </div>
        <div>
          <span className="font-bold">Date of Testing:</span>{" "}
          {formatDateDDMMYYYY(doc.metadata.dateOfTesting)}
        </div>
        <div>
          <span className="font-bold">Report Date:</span>{" "}
          {formatDateDDMMYYYY(doc.metadata.reportDate)}
        </div>
        <div>
          <span className="font-bold">UID No. :</span> {doc.metadata.uidNo}
        </div>
      </div>
    </div>
  );

  return (
    <div
      className="report-print-root text-black"
      style={{ fontFamily: '"Times New Roman", Times, serif' }}
    >
      {/* ==================== PAGE 1 ==================== */}
      <section className="report-a4-page bg-white mx-auto shadow-md print:shadow-none flex flex-col justify-between">
        <div>
          {/* Letterhead */}
          {settings.headerImageDataUrl ? (
            <div className="mb-2 border-b-2 border-amber-700/70 pb-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={settings.headerImageDataUrl}
                alt="Lab Header"
                className="w-full max-h-24 object-contain"
              />
            </div>
          ) : (
            <div className="flex items-center justify-between border-b-2 border-amber-700/70 pb-2 mb-2">
              <div className="flex items-center gap-3">
                {settings.logoDataUrl && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={settings.logoDataUrl}
                    alt="Lab Logo"
                    className="h-14 w-14 object-contain"
                  />
                )}
                <div>
                  <div className="text-2xl font-extrabold tracking-wide text-slate-700 leading-none">
                    {settings.labName}
                  </div>
                  <div className="text-[11px] font-bold tracking-wider text-slate-600 mt-1 border-b border-amber-700/60 pb-0.5">
                    {settings.labSubtitle}
                  </div>
                </div>
              </div>
              <div className="text-right text-[10px] leading-tight text-slate-700 whitespace-pre-line">
                <div className="font-bold">CERTIFICATIONS:</div>
                {settings.certifications}
              </div>
            </div>
          )}

          {/* Title */}
          <div className="text-center mb-2">
            <div className="text-[12px] font-bold tracking-wide">
              TEST REPORT
            </div>
            <div className="text-[12px] font-bold">
              Concrete Mix Design for {doc.inputs.grade} Grade
            </div>
          </div>

          <div className="text-[11px] font-bold mb-1">
            Report No.: {doc.metadata.reportNo}
          </div>

          {renderCustomerAndDates()}

          <div className="text-[11px] mt-2 mb-2 leading-snug">
            <span className="font-bold">Sample Description:</span>{" "}
            {doc.metadata.sampleDescription}
          </div>

          {/* Main Proportions Table */}
          <table className="w-full border-collapse border border-black text-[10.5px] leading-tight">
            <thead>
              <tr className="bg-slate-50 font-bold text-center">
                <th rowSpan={2} className="border border-black px-1.5 py-1">
                  Material For
                </th>
                <th className="border border-black px-1.5 py-1">Cement</th>
                <th className="border border-black px-1.5 py-1">
                  Mineral Admixture
                </th>
                <th colSpan={2} className="border border-black px-1.5 py-1">
                  Fine Aggregate
                </th>
                <th colSpan={2} className="border border-black px-1.5 py-1">
                  Coarse Aggregate
                </th>
                <th rowSpan={2} className="border border-black px-1.5 py-1">
                  Water in liter
                </th>
                <th className="border border-black px-1.5 py-1">
                  Chemical Admixture
                </th>
              </tr>
              <tr className="bg-slate-50 font-bold text-center">
                <th className="border border-black px-1 py-0.5" />
                <th className="border border-black px-1 py-0.5">Fly Ash</th>
                <th className="border border-black px-1 py-0.5">Natural Sand</th>
                <th className="border border-black px-1 py-0.5">Crush Sand</th>
                <th className="border border-black px-1 py-0.5">10 mm Avg.</th>
                <th className="border border-black px-1 py-0.5">20 mm Avg.</th>
                <th className="border border-black px-1 py-0.5">
                  Admixture in ml
                </th>
              </tr>
            </thead>
            <tbody className="text-center">
              <tr>
                <td className="border border-black px-1.5 py-1 font-bold">
                  PER CUM IN KG
                </td>
                <td className="border border-black px-1 py-1">
                  {rounded.cementPerCum}
                </td>
                <td className="border border-black px-1 py-1">NA</td>
                <td className="border border-black px-1 py-1">NA</td>
                <td className="border border-black px-1 py-1">
                  {rounded.faPerCum}
                </td>
                <td className="border border-black px-1 py-1">
                  {rounded.ca10mmPerCum}
                </td>
                <td className="border border-black px-1 py-1">
                  {rounded.ca20mmPerCum}
                </td>
                <td className="border border-black px-1 py-1">
                  {rounded.waterPerCum}
                </td>
                <td className="border border-black px-1 py-1">
                  {rounded.admixturePerCumMl}
                </td>
              </tr>
              <tr>
                <td className="border border-black px-1.5 py-1 font-bold">
                  PER BATCH OF {doc.constants.batchCementKg} KG
                </td>
                <td className="border border-black px-1 py-1">
                  {rounded.batchCement}
                </td>
                <td className="border border-black px-1 py-1">NA</td>
                <td className="border border-black px-1 py-1">NA</td>
                <td className="border border-black px-1 py-1">
                  {rounded.batchFA}
                </td>
                <td className="border border-black px-1 py-1">
                  {rounded.batchCA10mm}
                </td>
                <td className="border border-black px-1 py-1">
                  {rounded.batchCA20mm}
                </td>
                <td className="border border-black px-1 py-1">
                  {rounded.batchWater}
                </td>
                <td className="border border-black px-1 py-1">
                  {rounded.batchAdmixtureMl}
                </td>
              </tr>
            </tbody>
          </table>

          {/* Test Details + Material Properties + Assumptions + References */}
          <table className="w-full border-collapse border border-t-0 border-black text-[10px] leading-tight">
            <tbody>
              <tr>
                <td className="border border-black px-1.5 py-1 w-[30%]">
                  <div>W/C RATIO = {doc.inputs.wcRatio}</div>
                  <div>Trial mix observations : {doc.testResults.trialMixNo}</div>
                </td>
                <td className="border border-black px-1.5 py-1 w-[26%]">
                  Yield (Plastic density) of concrete in kg/cum :- (
                  {rounded.plasticDensity})
                </td>
                <td className="border border-black px-1.5 py-1 w-[30%]">
                  Accelerated Cube Test 1 days compressive strength N/mm²
                </td>
                <td className="border border-black px-1.5 py-1 w-[14%]">
                  {formatStrength(doc.testResults.strengthAccelerated)}
                </td>
              </tr>
              <tr>
                <td className="border border-black px-1.5 py-1">
                  <div>Obtained Initial Slump :-</div>
                  <div>1 Hours Slump :-</div>
                  <div>2 Hours Slump :-</div>
                </td>
                <td className="border border-black px-1.5 py-1">
                  <div>{doc.testResults.slumpInitialMm} mm</div>
                  <div>{doc.testResults.slump1HrMm} mm</div>
                  <div>{doc.testResults.slump2HrMm} mm</div>
                </td>
                <td className="border border-black px-1.5 py-1">
                  <div>3 days compressive strength in N/mm²</div>
                  <div>7 days compressive strength N/mm²</div>
                  <div>28 days compressive strength N/mm²</div>
                </td>
                <td className="border border-black px-1.5 py-1">
                  <div>{formatStrength(doc.testResults.strength3Day)}</div>
                  <div>{formatStrength(doc.testResults.strength7Day)}</div>
                  <div>{formatStrength(doc.testResults.strength28Day)}</div>
                </td>
              </tr>
              <tr>
                <td
                  colSpan={4}
                  className="border border-black px-1.5 py-1 font-semibold bg-slate-50"
                >
                  Properties of material used in the proportioning:
                </td>
              </tr>
              <tr>
                <td colSpan={2} className="border border-black px-1.5 py-1">
                  <div>
                    Type &amp; brand of cement :{" "}
                    {doc.materials.cementTypeAndBrand}
                  </div>
                  <div>
                    Specific Gravity of cement : {doc.materials.cementSg}
                  </div>
                </td>
                <td colSpan={2} className="border border-black px-1.5 py-1">
                  <div>
                    Specific Gravity – 10 mm Agg. : {doc.materials.agg10mmSg}
                  </div>
                  <div>
                    % Water Absorption : {doc.materials.agg10mmWaterAbs}
                  </div>
                  <div>DLBD : {doc.materials.agg10mmDlbd}</div>
                </td>
              </tr>
              <tr>
                <td colSpan={2} className="border border-black px-1.5 py-1">
                  <div>Brand of Fly Ash : {doc.materials.flyAshBrand}</div>
                  <div>
                    Specific gravity of Fly Ash : {doc.materials.flyAshSg}
                  </div>
                </td>
                <td
                  colSpan={2}
                  rowSpan={2}
                  className="border border-black px-1.5 py-1 align-top"
                >
                  <div>
                    Specific Gravity – 20 mm Agg. : {doc.materials.agg20mmSg}
                  </div>
                  <div>
                    % Water Absorption – 20 mm :{" "}
                    {doc.materials.agg20mmWaterAbs}
                  </div>
                  <div>DLBD : {doc.materials.agg20mmDlbd}</div>
                </td>
              </tr>
              <tr>
                <td colSpan={2} className="border border-black px-1.5 py-1">
                  <div>
                    Specific Gravity of Natural Sand:{" "}
                    {doc.materials.naturalSandSg}
                  </div>
                  <div>
                    % Water Absorption Natural Sand:{" "}
                    {doc.materials.naturalSandWaterAbs}
                  </div>
                  <div>DLBD : {doc.materials.naturalSandDlbd}</div>
                </td>
              </tr>
              <tr>
                <td
                  colSpan={2}
                  rowSpan={2}
                  className="border border-black px-1.5 py-1 align-top"
                >
                  <div>
                    Specific Gravity of Crushed Sand :{" "}
                    {doc.materials.crushSandSg}
                  </div>
                  <div>
                    % Water Absorption Crushed Sand :{" "}
                    {doc.materials.crushSandWaterAbs}
                  </div>
                  <div>DLBD : {doc.materials.crushSandDlbd}</div>
                </td>
                <td colSpan={2} className="border border-black px-1.5 py-1">
                  Maximum nominal Size of Aggregate, MSA (mm) :{" "}
                  {doc.materials.maxNominalSize}
                </td>
              </tr>
              <tr>
                <td colSpan={2} className="border border-black px-1.5 py-1">
                  Brand name of the admixture : {doc.materials.admixtureBrand}
                </td>
              </tr>
              <tr>
                <td colSpan={4} className="border border-black px-1.5 py-1">
                  <div>Design Assumptions</div>
                  <div className="flex justify-between pr-12 pl-4">
                    <span>
                      1) Exposure Condition for RCC :{" "}
                      {doc.materials.exposureCondition}
                    </span>
                    <span>
                      2) Degree of Supervision :{" "}
                      {doc.materials.degreeOfSupervision}
                    </span>
                  </div>
                </td>
              </tr>
              <tr>
                <td colSpan={4} className="border border-black px-1.5 py-1">
                  Method of concrete placing: {doc.materials.methodOfPlacing}
                </td>
              </tr>
              <tr>
                <td
                  colSpan={4}
                  className="border border-black px-1.5 py-1 text-[9.5px] leading-snug"
                >
                  <div>
                    References : 1) IS 10262 : 2019 Recommended guidelines for
                    concrete mix design
                  </div>
                  <div className="pl-12">
                    2) IS 9013: 1978 (Reaff 1999) for determining Comp. Strength
                    of accelerated cured concrete test specimen.
                  </div>
                  <div className="pl-12">
                    3) IS 456: 2000 Code of Practice is an Indian Standard code
                    of practice for general structural use of plain and
                    reinforced concrete.
                  </div>
                  <div className="pl-12">
                    4) IS 383: 1987 Specification for Coarse and Fine
                    Aggregates. From Natural Sources For Concrete
                  </div>
                  <div className="mt-0.5">
                    Note : 1) The test report and result relate to the
                    particular specimen/sample (s) of the material as
                    delivered/received and Tested in the laboratory.
                  </div>
                </td>
              </tr>
            </tbody>
          </table>

          {/* Signatories */}
          <div className="grid grid-cols-3 items-end mt-3 px-6 text-[11px] text-center">
            <div className="space-y-1">
              <div className="font-bold">Checked By:</div>
              <div className="h-10 flex items-center justify-center">
                {settings.checkedBySignatureDataUrl && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={settings.checkedBySignatureDataUrl}
                    alt="Checked By Signature"
                    className="max-h-10 object-contain"
                  />
                )}
              </div>
              <div className="font-bold">{settings.checkedByName}</div>
              <div className="font-bold">{settings.checkedByDesignation}</div>
            </div>
            <div className="flex items-center justify-center">
              {settings.stampDataUrl && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={settings.stampDataUrl}
                  alt="Lab Stamp"
                  className="h-20 w-20 object-contain"
                />
              )}
            </div>
            <div className="space-y-1">
              <div className="font-bold">Authorised Signatory</div>
              <div className="h-10 flex items-center justify-center">
                {settings.authorisedSignatureDataUrl && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={settings.authorisedSignatureDataUrl}
                    alt="Authorised Signature"
                    className="max-h-10 object-contain"
                  />
                )}
              </div>
              <div className="font-bold">{settings.authorisedByName}</div>
              <div className="font-bold">
                {settings.authorisedByDesignation}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div>
          {settings.footerImageDataUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={settings.footerImageDataUrl}
              alt="Lab Footer"
              className="w-full max-h-20 object-contain"
            />
          ) : (
            <div className="text-center pt-2">
              <div className="text-[11px] font-bold italic mb-1">
                {settings.tagline}
              </div>
              <div className="border-t-2 border-amber-700/70 pt-1 text-[10.5px] text-slate-800 space-y-0.5">
                <div>{settings.address}</div>
                <div>
                  {settings.email} &nbsp;|&nbsp; {settings.website}
                </div>
                <div>{settings.phone}</div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ==================== PAGE 2 ==================== */}
      <section className="report-a4-page report-page-break bg-white mx-auto shadow-md print:shadow-none mt-6 print:mt-0 flex flex-col justify-between">
        <div>
          <div className="text-center mb-3 mt-2">
            <div className="text-[12px] font-bold tracking-wide">
              TEST REPORT
            </div>
            <div className="text-[12px] font-bold">
              Concrete Mix Design for {doc.inputs.grade} Grade
            </div>
          </div>

          {renderCustomerAndDates()}

          <div className="text-[11px] font-bold mt-3 mb-1.5">
            A. Gradation of the aggregate:
          </div>

          <table className="w-full border-collapse border border-black text-[10.5px] text-center">
            <thead>
              <tr className="font-bold">
                <th rowSpan={2} className="border border-black px-1.5 py-1 w-12">
                  Sr. No.
                </th>
                <th className="border border-black px-1.5 py-1">
                  Percent, used
                </th>
                <th className="border border-black px-1.5 py-1">100 %</th>
                <th rowSpan={2} className="border border-black px-1.5 py-1">
                  Limits FA ( IS : 383 )
                </th>
                <th rowSpan={2} className="border border-black px-1.5 py-1 w-40">
                  Remarks
                </th>
              </tr>
              <tr className="font-bold">
                <th className="border border-black px-1.5 py-1">Sieve Size</th>
                <th className="border border-black px-1.5 py-1">
                  Percentage Passing Crush Sand
                </th>
              </tr>
            </thead>
            <tbody>
              {doc.fineGradation.map((row, idx) => (
                <tr key={row.sieve}>
                  <td className="border border-black px-1 py-1 font-bold">
                    {idx + 1}
                  </td>
                  <td className="border border-black px-1 py-1 font-bold">
                    {row.sieve}
                  </td>
                  <td className="border border-black px-1 py-1 font-bold">
                    {row.passingPct || "-"}
                  </td>
                  <td className="border border-black px-1 py-1">
                    {formatLimit(row.limitMin, row.limitMax)}
                  </td>
                  {idx === 0 && (
                    <td
                      rowSpan={doc.fineGradation.length}
                      className="border border-black px-2 py-1 align-middle"
                    >
                      {fineRemark}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>

          <div className="text-[11px] font-bold mt-3 mb-1.5">
            B. Gradation of Coarse aggregate:
          </div>

          <table className="w-full border-collapse border border-black text-[10.5px] text-center">
            <thead>
              <tr className="font-bold">
                <th rowSpan={3} className="border border-black px-1.5 py-1 w-12">
                  Sr. No.
                </th>
                <th className="border border-black px-1.5 py-1">
                  Percent, used
                </th>
                <th colSpan={2} className="border border-black px-1.5 py-1">
                  {doc.constants.ca20mmSplitPct} % 20 mm and{" "}
                  {doc.constants.ca10mmSplitPct}% 10 mm
                </th>
                <th rowSpan={3} className="border border-black px-1.5 py-1">
                  Limits ( IS:383 ) CA :- 20 mm ( Single Size )
                </th>
                <th rowSpan={3} className="border border-black px-1.5 py-1">
                  Limits ( IS:383 ) CA :- 10 mm ( Graded )
                </th>
              </tr>
              <tr className="font-bold">
                <th rowSpan={2} className="border border-black px-1.5 py-1">
                  Sieve Size
                </th>
                <th colSpan={2} className="border border-black px-1.5 py-1">
                  Percentage Passing
                </th>
              </tr>
              <tr className="font-bold">
                <th className="border border-black px-1.5 py-1">20 mm</th>
                <th className="border border-black px-1.5 py-1">10 mm</th>
              </tr>
            </thead>
            <tbody>
              {doc.coarseGradation.map((row, idx) => (
                <tr key={row.sieve}>
                  <td className="border border-black px-1 py-1 font-bold">
                    {idx + 1}
                  </td>
                  <td className="border border-black px-1 py-1 font-bold">
                    {row.sieve}
                  </td>
                  <td className="border border-black px-1 py-1 font-bold">
                    {row.passing20mm || "----"}
                  </td>
                  <td className="border border-black px-1 py-1 font-bold">
                    {row.passing10mm || "----"}
                  </td>
                  <td className="border border-black px-1 py-1">
                    {row.limit20mmMin !== undefined
                      ? row.limit20mmMin === row.limit20mmMax
                        ? row.limit20mmMin
                        : `${row.limit20mmMin} - ${row.limit20mmMax}`
                      : "-----"}
                  </td>
                  <td className="border border-black px-1 py-1">
                    {row.limit10mmMin !== undefined
                      ? row.limit10mmMin === row.limit10mmMax
                        ? row.limit10mmMin
                        : `${row.limit10mmMin} - ${row.limit10mmMax}`
                      : "-----"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* General Notes */}
          <div className="mt-4 text-[10.5px] leading-snug space-y-1">
            <div className="font-bold">General Notes:</div>
            <ol className="list-decimal pl-5 space-y-1">
              <li>
                Design quantities are based on the properties of materials as
                found in laboratory and degree of quality control expected to be
                follow at site as per design data provided by the client.
              </li>
              <li>
                In case of change in source, properties/specification of the
                ingredients and deviation from the design consideration, the mix
                should be redesigned.
              </li>
              <li>
                You are requested to take a site trial and give us feedback,
                which will enable us to give you the corrections in the mix,
                before your actual concreting.
              </li>
              <li>
                *Proportions given in this report is based on the saturated
                surface dry condition of the aggregate, if otherwise, computing
                the requirement of mixing water, allowance shall be made for the
                free moisture contributed by the fine and coarse aggregates on
                the other absorbed by the aggregates. Necessary adjustments are
                also required to be made in mass of aggregate. The surface water
                and percentage water absorption of aggregates shall be
                determined according to IS 2386
              </li>
            </ol>
          </div>

          <div className="text-center font-bold text-[11px] mt-5">
            End of Report
          </div>

          <div className="flex items-center justify-center gap-6 mt-5">
            {settings.stampDataUrl && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={settings.stampDataUrl}
                alt="Lab Stamp"
                className="h-20 w-20 object-contain"
              />
            )}
            <div className="text-center text-[11px]">
              {settings.checkedBySignatureDataUrl && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={settings.checkedBySignatureDataUrl}
                  alt="Checked By Signature"
                  className="max-h-10 mx-auto object-contain mb-1"
                />
              )}
              <div className="font-bold">{settings.checkedByName}</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
