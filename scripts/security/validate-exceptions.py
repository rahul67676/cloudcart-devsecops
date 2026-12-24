import argparse
import json
from datetime import date
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument("baseline")
parser.add_argument(
    "--as-of",
    type=date.fromisoformat,
    default=date.today()
)
args = parser.parse_args()

baseline = json.loads(
    Path(args.baseline).read_text(encoding="utf-8")
)

exceptions = baseline["development_exceptions"]
errors = []
seen = set()

if not exceptions:
    errors.append("Development exception list is empty")

for item in exceptions:
    name = item["exception_id"]
    approved = date.fromisoformat(item["approved_on"])
    review = date.fromisoformat(item["review_date"])

    if name in seen:
        errors.append(f"{name}: duplicate exception ID")

    seen.add(name)

    if item["scope"] != "development-only":
        errors.append(f"{name}: invalid exception scope")

    if item["production_approval"] != "not-approved":
        errors.append(f"{name}: unexpected production approval")

    if item["status"] != "approved-development-exception":
        errors.append(f"{name}: invalid exception status")

    if not approved <= args.as_of <= review:
        errors.append(f"{name}: approval or review date invalid")

    if not item.get("approved_by"):
        errors.append(f"{name}: missing approver")

    documentation = Path(item["documentation"])

    if not documentation.is_file():
        errors.append(f"{name}: missing documentation")

    remaining = (review - args.as_of).days

    print(f"{name}: review due {review}, days remaining {remaining}")

if baseline["risk_acceptance"] != "not-approved":
    errors.append("Unexpected formal risk acceptance")

if errors:
    for error in errors:
        print(f"FAIL: {error}")
    raise SystemExit(1)

print(f"PASS: {len(exceptions)} exception records validated")
print("NOTE: Metadata validation is not production security approval")
