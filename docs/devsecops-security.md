# CloudCart DevSecOps Security Implementation

## 1. Overview

Implementation date: December 17, 2026.

Pull request: #10.

Security implementation commit:
f0eb274ede9800917b584b30a891093c8c102c97

Stage 12 integrates static code analysis, secret
detection, dependency auditing, container security,
software supply chain inventory, infrastructure
security and automated security regression gates.

## 2. Security Toolchain

| Tool | Responsibility | Execution |
|---|---|---|
| SonarQube | Static code analysis | Local |
| Gitleaks | Secret detection | Local and CI |
| npm audit | Dependency security | Local and CI |
| Trivy | Filesystem and image scanning | Local and CI |
| CycloneDX | Software component inventory | Local and CI |
| Checkov | Infrastructure security | Local and CI |
| TFLint | Terraform linting | Local and CI |
| Python | Security regression validation | Local and CI |
| GitHub Actions | Security automation | Hosted CI |

## 3. Security Architecture

    Developer Commit
          |
    GitHub Pull Request
          |
          +-- Source Security CI
          |     +-- Gitleaks
          |     +-- npm Audit
          |     +-- Trivy Filesystem
          |     +-- Source Security Gate
          |
          +-- Docker CI
          |     +-- Container Build
          |     +-- Trivy Image Scan
          |     +-- CycloneDX SBOM
          |     +-- Container Security Validation
          |
          +-- Infrastructure Security CI
                +-- Checkov
                +-- TFLint
                +-- Infrastructure Regression Gate
                          |
                   Pull Request Review
                          |
                   Manual Merge Decision

Branch protection is not currently enforced.
Passing checks do not independently prevent
an unauthorized or premature merge.

## 4. SonarQube Static Analysis

SonarQube Community Build was configured locally
using Java 21 and SonarScanner.

Application improvements:

- Restricted default CORS origins.
- Disabled Express X-Powered-By header.
- Replaced a potentially inefficient regex.
- Added explicit asynchronous error handling.
- Added frontend environment configuration tests.
- Added frontend API hook tests.
- Integrated backend and frontend LCOV reports.

| Metric | Result |
|---|---|
| Quality gate | Passed |
| New code coverage | 94.6% |
| Overall coverage | 44.9% |
| Open issues | 0 |
| Security hotspots | 0 |
| New code duplication | 0% |
| Backend tests | 28 passed |
| Frontend tests | 13 passed |

Coverage is not equivalent to complete functional
or security testing.

SonarQube remains local-only.
Hosted quality gate integration is outstanding.

The local server uses an evaluation database
and is not intended for production operation.

The final analysis displayed a warning whose
details were not independently investigated.

## 5. Secret Scanning

Gitleaks version: 8.30.1.

Scanned Git history, eligible working tree files
and staged changes.

Final hosted Gitleaks findings: 0.

The hosted workflow uses full Git checkout history
and redacted JSON reports.

Ignored files, inaccessible remote history and
unknown secret patterns remain outside the
guarantee provided by these results.

## 6. Dependency Security

| Audit | Total findings |
|---|---:|
| Backend production | 0 |
| Backend full | 0 |
| Frontend production | 0 |
| Frontend full | 0 |

The hosted gate blocks high and critical findings
and fails on invalid audit reports.

Results represent the dependency inventory and
advisory database available during execution.

## 7. Container Security

Trivy version: 0.77.0.

Local vulnerability remediation results:

| Severity | Before | After |
|---|---:|---:|
| Critical | 5 | 0 |
| High | 53 | 0 |
| Medium | 42 | 0 |
| Low | 57 | 0 |
| Total | 157 | 0 |

| Image | Before | After |
|---|---:|---:|
| Backend | 31 | 0 |
| Frontend | 126 | 0 |

Counts represent reported finding occurrences,
not necessarily distinct CVEs.

Remediation included:

- Updated vulnerable Alpine packages.
- Removed unnecessary npm runtime tooling.
- Removed unused optional Nginx modules.
- Installed a remediated Nginx package version.
- Preserved non-root execution.
- Preserved application assets and health checks.

Original images were retained for comparison.

Final hosted scans independently reported zero
vulnerabilities for both application images.

The PostgreSQL image was not included in this
zero-vulnerability claim.

## 8. Runtime Regression Verification

An isolated Docker Compose project was created
to validate the remediated application images.

Verified controls:

- Three healthy containers.
- Backend runtime UID 1000.
- Frontend runtime UID 101.
- Application container capabilities dropped.
- No-new-privileges enabled.
- Backend health and readiness endpoints.
- Frontend HTTP and Nginx health endpoints.
- Product API returning four seeded products.
- Isolated database volume and networks.
- Temporary regression resources removed.
- Original application volume retained.

This was targeted runtime compatibility testing,
not an exhaustive application regression suite.

## 9. Software Bill of Materials

CycloneDX SBOMs were generated using Trivy.

| Image | Format | Version | Components |
|---|---|---|---:|
| Backend | CycloneDX | 1.7 | 105 |
| Frontend | CycloneDX | 1.7 | 32 |

Total component entries: 137.

These are inventory entries across two images,
not necessarily 137 unique software components.

Each hosted image artifact contains:

- image-id.txt
- image-vulnerabilities.json
- image-sbom.cdx.json
- SHA256SUMS

All six recorded internal file checksums passed.

SBOM verification covers basic format, version
and component inventory checks.

Full schema validation, cryptographic signing
and independent provenance attestation are
not implemented.

## 10. Infrastructure Security

Checkov version: 3.4.15.
TFLint version: 0.66.0.

Checkov scans tracked Terraform configuration
from bootstrap, environments and modules.

Terraform training labs are excluded from
Checkov security regression scanning.

TFLint performs recursive Terraform linting.

| Metric | Count |
|---|---:|
| Checkov passed checks | 65 |
| Checkov failed checks | 10 |
| Existing findings | 10 |
| New findings | 0 |
| Baseline findings no longer detected | 0 |
| Skipped checks | 0 |
| Parsing errors | 0 |
| TFLint issues | 0 |
| TFLint errors | 0 |

Baseline configuration:

    infrastructure/terraform/checkov-baseline.json

The baseline is a regression reference, not
formal risk acceptance or production approval.

Infrastructure security approval: NOT PASSED.

Formal risk acceptance: NOT APPROVED.

## 11. Checkov Regression Gate

Python evaluator:

    scripts/security/checkov-regression.py

Finding identity consists of check ID,
resource identity and Terraform file path.

New findings cause the regression gate to fail.

Parsing errors, skipped checks, empty scans,
inconsistent finding counts and inconsistent
scanner exit codes also cause failure.

| Controlled local test | Expected result |
|---|---|
| Existing baseline findings | Pass |
| Newly introduced finding | Fail |
| Parsing error | Fail |
| Skipped check | Fail |
| Empty scan | Fail |
| Finding count mismatch | Fail |
| Scanner exit mismatch | Fail |
| Baseline finding no longer detected | Pass |

Actual result: 8 of 8 tests passed.

Synthetic fixtures were created outside the
repository and removed after testing.

The baseline, evaluator and original report
were verified unchanged during these tests.

The evaluator cannot independently detect
risk worsening under an unchanged identity.

Baseline and evaluator changes require review.

## 12. GitHub Actions Security Automation

### Source Security CI

    .github/workflows/security-ci.yml

Jobs:

- Gitleaks secret scanning.
- Backend npm dependency audit.
- Frontend npm dependency audit.
- Trivy filesystem scanning.
- Source Security Quality Gate.

### Docker CI

    .github/workflows/docker-ci.yml

Implementation:

- Container image vulnerability scanning.
- High and critical vulnerability enforcement.
- CycloneDX SBOM generation.
- Image identity recording.
- Internal SHA256 checksums.
- Security evidence artifact uploads.

Trivy scans exported image archives without
requiring access to the Docker socket.

### Infrastructure Security CI

    .github/workflows/infrastructure-security-ci.yml

Jobs:

- Checkov Security Regression.
- TFLint Infrastructure Linting.
- Infrastructure Regression Gate.

Security workflows use restricted permissions
and read-only scanner inputs where applicable.

Security artifact retention: seven days.

## 13. Hosted CI Verification

Pull request #10.

Verified security implementation commit:

    f0eb274ede9800917b584b30a891093c8c102c97

| Workflow | Run | Result |
|---|---:|---|
| Backend CI | 23 | Passed |
| Frontend CI | 22 | Passed |
| Docker CI | 23 | Passed |
| Terraform CI | 20 | Passed |
| Compose Integration CI | 18 | Passed |
| PR Quality Gate | 8 | Passed |
| Source Security CI | 2 | Passed |
| Infrastructure Security CI | 2 | Passed |

Independent workflows: 8 of 8 passed.

Individual pull request checks: 17 of 17 passed.

These results refer to the security implementation
commit before the documentation closure commit.

## 14. Hosted Security Evidence

| Artifact | Workflow run ID |
|---|---|
| cloudcart-gitleaks-report | 50039156534 |
| cloudcart-npm-backend-reports | 50039156534 |
| cloudcart-npm-frontend-reports | 50039156534 |
| cloudcart-trivy-filesystem-report | 50039156534 |
| cloudcart-checkov-reports | 50039156533 |
| cloudcart-tflint-reports | 50039156533 |
| cloudcart-backend-image-security | 50039156516 |
| cloudcart-frontend-image-security | 50039156516 |

Evidence verification completed at 17:01:24 IST
on December 17, 2026.

| Verification | Result |
|---|---|
| Security archives inspected | 8 |
| Full published SHA256 matches | 7 |
| TFLint digest prefix and local hash | Passed |
| ZIP integrity checks | 8 passed |
| Gitleaks findings | 0 |
| npm audit reports | 4 passed |
| Trivy filesystem reported findings | 0 |
| Backend image findings | 0 |
| Frontend image findings | 0 |
| Internal image report checksums | 6 passed |
| Checkov new findings | 0 |
| TFLint issues | 0 |
| TFLint errors | 0 |

Final evidence verification exit code: 0.

The complete published TFLint digest was not
available in the copied GitHub output.

The published digest prefix, previously calculated
local SHA256, ZIP integrity and report contents
were verified.

This is not equivalent to independent full
published SHA256 verification.

The filesystem scan was configured for high
and critical vulnerabilities. Zero reported
findings do not establish that lower-severity
filesystem vulnerabilities are absent.

## 15. Troubleshooting and Remediation

### TFLint hosted failure

The initial infrastructure security CI failed
because the application module lacked a
Terraform version constraint.

Remediation file:

    infrastructure/terraform/modules/application/versions.tf

Configuration:

    terraform {
      required_version = ">= 1.5.0"
    }

Local containerized TFLint and hosted recursive
linting passed after the correction.

TFLint issues were reduced from one to zero.

### Checkov artifact digest mismatch

The verification script selected an older ZIP
archive from the Downloads directory.

The correct archive was identified by matching
its complete published SHA256 digest.

### Duplicate TFLint artifacts

Two downloaded TFLint archives were present.

The correct archive was identified using the
published digest prefix and local SHA256.

The older archive contained one linting issue.
The corrected archive contained zero issues.

### Windows shell compatibility

A CRLF conversion issue affected local Bash
syntax validation.

The validation harness was corrected to normalize
line endings and provide binary input to Bash.

No workflow modification was required for that
local validation issue.

## 16. Known Risks and Limitations

- Ten existing Checkov findings remain open.
- Infrastructure production approval is pending.
- Formal risk acceptance has not been granted.
- SonarQube is local-only.
- Hosted SonarQube integration is outstanding.
- Automated Trivy IaC integration is outstanding.
- Branch protection is not currently enforced.
- PostgreSQL requires separate image scanning.
- Full published TFLint digest is unavailable.
- SBOM signing is not implemented.
- Full SBOM schema validation is not implemented.
- Artifact upload steps may warn on missing files.
- Security artifacts expire after seven days.
- Baseline and evaluator changes require review.
- Some scanner and base images use mutable tags.
- The exact Nginx package pin requires maintenance.
- Future vulnerability databases may introduce findings.
- Hosted frontend test execution and coverage
  enforcement require separate confirmation.

Zero detected vulnerabilities is a point-in-time
scanner result, not a guarantee of security.

## 17. Operational Security Review

Before production deployment:

1. Review all existing infrastructure findings.
2. Remediate or formally assess remaining risks.
3. Verify production access controls.
4. Enforce appropriate merge protections.
5. Rebuild and rescan deployment images.
6. Verify deployment image identities.
7. Confirm runtime and monitoring controls.
8. Establish ongoing vulnerability management.

No new AWS infrastructure resources were
provisioned during Stage 12.

## 18. Stage Completion Criteria

Implementation and evidence verification
criteria for Stage 12 have been satisfied.

Documentation review, final pull request checks,
merge and main branch verification are required
before recording final stage closure.

This stage demonstrates a working DevSecOps
security regression process.

It does not represent formal production
security certification or approval.
