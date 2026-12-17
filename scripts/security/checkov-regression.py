import json
import sys
from pathlib import Path


def identity(finding):
    return (
        finding["check_id"],
        finding["resource"],
        finding["file_path"],
    )


baseline_path = Path(sys.argv[1])
report_path = Path(sys.argv[2])
scanner_exit = int(sys.argv[3])

baseline = json.loads(
    baseline_path.read_text(encoding="utf-8")
)

report = json.loads(
    report_path.read_text(encoding="utf-8")
)

reports = report if isinstance(report, list) else [report]

known = {
    identity(finding)
    for finding in baseline["findings"]
}

current = set()

passed = 0
failed = 0
skipped = 0
parsing_errors = 0

for item in reports:
    summary = item["summary"]

    passed += summary["passed"]
    failed += summary["failed"]
    skipped += summary["skipped"]
    parsing_errors += summary["parsing_errors"]

    for finding in item["results"]["failed_checks"]:
        current.add(identity(finding))

if parsing_errors:
    raise RuntimeError("Checkov parsing errors detected")

if skipped:
    raise RuntimeError("Unexpected skipped security checks")

if passed + failed == 0:
    raise RuntimeError("No security checks executed")

if failed != len(current):
    raise RuntimeError("Finding count mismatch")

if scanner_exit != int(failed > 0):
    raise RuntimeError("Unexpected Checkov exit status")

existing = current & known
new = current - known
resolved = known - current

print("=== Infrastructure Security Summary ===")
print("Passed checks:", passed)
print("Failed checks:", failed)
print("Existing findings:", len(existing))
print("New findings:", len(new))
print("Baseline findings no longer detected:", len(resolved))

for finding in sorted(existing):
    print("OPEN:", *finding)

for finding in sorted(resolved):
    print("NOT DETECTED:", *finding)

for finding in sorted(new):
    print("NEW:", *finding)

if current:
    print("Infrastructure security approval: NOT PASSED")
    print("Formal risk acceptance: NOT APPROVED")

if new:
    print("FAIL: Checkov regression gate")
    sys.exit(1)

print("PASS: No new Checkov findings")
print("NOTE: Regression success is not security approval")
