import localDbJson from "@/data/localDb.json";

export interface LocalDbCustomer {
  id: string;
  name: string;
  address: string;
  siteName: string;
  recordCount: number;
}

export interface LocalDbRecord {
  id: string;
  clientId: string;
  customerName: string;
  siteName: string;
  uidNo: string;
  reportNo: string;
  dateOfReceipt: string;
  dateOfCasting: string;
  dateOfTesting: string;
  sampleDescription: string;
  grade: string;
}

export interface LocalDbData {
  customers: LocalDbCustomer[];
  records: LocalDbRecord[];
}

export const LOCAL_DB = localDbJson as LocalDbData;

export function formatRecordOptionLabel(record: LocalDbRecord): string {
  const uid = record.uidNo || "No UID";
  const site = record.siteName || "No Site";
  const report = record.reportNo || "No Report No.";
  return `UID: ${uid} | Site: ${site} | Report: ${report}`;
}

export function filterRecords(
  records: LocalDbRecord[],
  selectedCustomerId: string,
  query: string
): LocalDbRecord[] {
  const q = query.trim().toLowerCase();
  return records.filter((r) => {
    if (selectedCustomerId && r.clientId !== selectedCustomerId) {
      return false;
    }
    if (!q) return true;
    return (
      r.customerName.toLowerCase().includes(q) ||
      r.siteName.toLowerCase().includes(q) ||
      r.reportNo.toLowerCase().includes(q) ||
      r.uidNo.toLowerCase().includes(q)
    );
  });
}

export interface CustomerRecordGroup {
  customerName: string;
  clientId: string;
  records: LocalDbRecord[];
}

export function groupRecordsByCustomer(
  records: LocalDbRecord[]
): CustomerRecordGroup[] {
  const groups = new Map<string, CustomerRecordGroup>();
  for (const record of records) {
    const key = record.clientId || record.customerName;
    const existing = groups.get(key);
    if (existing) {
      existing.records.push(record);
    } else {
      groups.set(key, {
        clientId: record.clientId,
        customerName: record.customerName || "Unknown Customer",
        records: [record],
      });
    }
  }
  return Array.from(groups.values());
}
