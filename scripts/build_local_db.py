import json
import zipfile
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ZIP_PATH = ROOT / "constrotrait_db_backup_2026-11-26T07-41-54-963Z.zip"
OUT_PATH = ROOT / "src" / "data" / "localDb.json"
IST = timezone(timedelta(hours=5, minutes=30))


def iso_date_only(value: str | None) -> str:
    if not value or not isinstance(value, str):
        return ""
    s = value.strip()
    if not s:
        return ""
    if "T" in s:
        try:
            dt = datetime.fromisoformat(s.replace("Z", "+00:00"))
            if dt.tzinfo is not None:
                dt = dt.astimezone(IST)
            return dt.strftime("%Y-%m-%d")
        except ValueError:
            pass
    return s[:10] if len(s) >= 10 else ""


def main() -> None:
    with zipfile.ZipFile(ZIP_PATH, "r") as z:
        clients = json.loads(z.read("Clients & Branches/clients.json"))
        jobs = json.loads(z.read("Lab & Testing/job_entries.json"))
        tests = json.loads(z.read("Lab & Testing/job_entry_tests.json"))

    client_map = {c["id"]: c for c in clients}

    tests_by_job: dict[str, list[dict]] = {}
    for t in tests:
        jid = t.get("job_entry_id")
        if jid:
            tests_by_job.setdefault(jid, []).append(t)

    records = []
    record_counts: dict[str, int] = {}

    for j in jobs:
        cid = j.get("client_id") or ""
        client = client_map.get(cid, {})
        tlist = tests_by_job.get(j["id"], [])
        first_t = tlist[0] if tlist else {}
        adv = first_t.get("additional_details_values") or {}

        report_no = ""
        date_receiving = ""
        date_casting = ""
        date_testing = ""
        sample_desc = ""
        grade = ""

        for t in tlist:
            t_adv = t.get("additional_details_values") or {}
            if not report_no:
                report_no = (
                    t.get("qc_number")
                    or t.get("ulr_number")
                    or (t_adv.get("sample_code_no") if isinstance(t_adv, dict) else "")
                    or ""
                )
            if not date_receiving:
                date_receiving = iso_date_only(t.get("date_of_receiving"))
            if not date_casting:
                date_casting = iso_date_only(t.get("date_of_casting"))
            if not date_testing:
                date_testing = iso_date_only(t.get("date_of_testing"))
            if not sample_desc:
                sample_desc = (t.get("material_description") or "").strip()
            if not grade:
                grade = (t.get("grade") or "").strip()

        if "," in report_no:
            report_no = report_no.split(",")[0].strip()

        uid_no = (j.get("uid_label") or j.get("uid") or first_t.get("uid_label") or "").strip()
        site_name = (j.get("site_name") or client.get("site_name") or "").strip()
        customer_name = (client.get("name") or "").strip()

        record_counts[cid] = record_counts.get(cid, 0) + 1
        records.append(
            {
                "id": j["id"],
                "clientId": cid,
                "customerName": customer_name,
                "siteName": site_name,
                "uidNo": uid_no,
                "reportNo": report_no.strip(),
                "dateOfReceipt": date_receiving or iso_date_only(j.get("inward_on")),
                "dateOfCasting": date_casting,
                "dateOfTesting": date_testing,
                "sampleDescription": sample_desc,
                "grade": grade,
            }
        )

    customers = sorted(
        [
            {
                "id": c["id"],
                "name": (c.get("name") or "").strip(),
                "address": (c.get("address") or "").strip(),
                "siteName": (c.get("site_name") or "").strip(),
                "recordCount": record_counts.get(c["id"], 0),
            }
            for c in clients
            if (c.get("name") or "").strip()
        ],
        key=lambda c: c["name"].lower(),
    )

    records.sort(key=lambda r: (r["customerName"].lower(), r["uidNo"].lower(), r["siteName"].lower()))

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(
        json.dumps({"customers": customers, "records": records}, ensure_ascii=False),
        encoding="utf-8",
    )
    print(f"Wrote {len(customers)} customers and {len(records)} records to {OUT_PATH}")


if __name__ == "__main__":
    main()
