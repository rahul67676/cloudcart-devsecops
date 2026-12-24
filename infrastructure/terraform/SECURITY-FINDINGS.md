# CloudCart Terraform Security Findings

## Assessment Information

- Assessment date: 2026-12-14
- Project: CloudCart DevSecOps
- Stage: 9 - Terraform Infrastructure as Code
- Environment: Development
- AWS region: us-east-1
- Proposed remediation owner: CloudCart DevSecOps maintainer
- Risk acceptance: Not approved
- Production readiness: Not approved

## Infrastructure Baseline

- Reusable Terraform VPC module
- Two availability zones
- Two public and two private subnets
- Restricted default security group
- Dedicated ALB, application and database security groups
- S3 remote state with versioning and encryption
- Native S3 state locking
- 23 managed development networking resources
- 15 development Terraform outputs
- Post-deployment Terraform plan: No changes

## Security Tool Results

| Tool | Version | Result |
| --- | --- | --- |
| Checkov | 3.4.15 | 65 passed, 10 failed, 0 skipped |
| Trivy | 0.77.0 | 3 findings |
| TFLint | 0.66.0 | 0 reported issues |
| TFLint Terraform ruleset | 0.17.0 | Passed |
| TFLint AWS ruleset | 0.38.0 | Passed |
| Gitleaks Git history | 8.30.1 | 6 commits, 0 leaks |
| Gitleaks source scan | 8.30.1 | 74 files prepared, 0 leaks |

## Scan Scope and Limitations

- Checkov, Trivy and TFLint evaluated 19 Terraform
  source files from bootstrap, dev and VPC modules.
- Trivy used embedded checks rather than updated
  downloadable checks.
- Trivy could not resolve the aws_account_id variable.
- Checkov could not retrieve external Prisma guidelines.
- TFLint used static Terraform and AWS rulesets.
- Gitleaks history scanning covered local Git refs.
- Gitleaks source scanning covered prepared Git-eligible
  Terraform files.
- Ignored state files, plans, caches and private variable
  files were excluded from the source scan.
- Final staged secret scanning remains pending.
- Passing static scans does not guarantee security.

## Consolidated Findings

Checkov reported 10 findings.
Trivy reported 3 findings.
All 3 Trivy findings overlap with Checkov findings.
Total distinct findings: 10.

### SEC-001 - Customer-managed KMS encryption

- Policies: CKV_AWS_145, AWS-0132
- Trivy severity: HIGH
- Resource: Terraform state S3 bucket
- Current control: SSE-S3 AES256 encryption
- Risk: Limited customer control over encryption keys.
- Remediation: Evaluate customer-managed KMS encryption,
  key policies, permissions and additional costs.
- Target: Remote state security hardening
- Status: OPEN

### SEC-002 - S3 access logging

- Policies: CKV_AWS_18, AWS-0089
- Trivy severity: LOW
- Resource: Terraform state S3 bucket
- Risk: Reduced visibility into bucket access activity.
- Remediation: Configure a suitable access logging
  destination with retention and access controls.
- Target: Security and logging hardening
- Status: OPEN

### SEC-003 - VPC Flow Logs

- Policies: CKV2_AWS_11, AWS-0178
- Trivy severity: MEDIUM
- Resource: Development VPC
- Risk: Reduced visibility into network traffic.
- Remediation: Enable VPC Flow Logs with appropriate
  destination, IAM permissions and retention.
- Target: Infrastructure monitoring and security
- Status: OPEN

### SEC-004 - Public HTTP ingress

- Policy: CKV_AWS_260
- Resource: ALB security group ingress rule
- Current configuration: TCP port 80 from 0.0.0.0/0
- Risk: Potential unencrypted HTTP communication.
- Remediation: Configure HTTP-to-HTTPS redirection
  when the ALB and TLS certificate are deployed.
  Remove port 80 if redirection is not required.
- Target: ALB and TLS implementation
- Status: OPEN - Planned architecture dependency

### SEC-005 - S3 event notifications

- Policy: CKV2_AWS_62
- Resource: Terraform state S3 bucket
- Risk: Missing configured event-driven notifications.
- Remediation: Evaluate relevant state change events
  and secure notification destinations.
- Target: Security monitoring
- Status: OPEN

### SEC-006 - S3 cross-region replication

- Policy: CKV_AWS_144
- Resource: Terraform state S3 bucket
- Risk: Reduced resilience to regional disruption.
- Remediation: Evaluate recovery requirements,
  replication permissions and additional costs.
- Target: Backup and disaster recovery
- Status: OPEN - Cost and recovery review required

### SEC-007 - S3 lifecycle configuration

- Policy: CKV2_AWS_61
- Resource: Terraform state S3 bucket
- Risk: Uncontrolled accumulation of old state versions.
- Remediation: Define appropriate noncurrent version
  retention and lifecycle rules without expiring
  the current Terraform state object.
- Target: Remote state lifecycle hardening
- Status: OPEN

### SEC-008 - Unattached ALB security group

- Policy: CKV2_AWS_5
- Resource: ALB security group
- Reason: Application Load Balancer not yet deployed.
- Remediation: Attach to the intended ALB and verify.
- Target: Load balancer deployment
- Status: OPEN - Deployment dependency

### SEC-009 - Unattached application security group

- Policy: CKV2_AWS_5
- Resource: Application security group
- Reason: Application workload not yet deployed.
- Remediation: Attach to intended application resources
  and verify network access.
- Target: Application infrastructure deployment
- Status: OPEN - Deployment dependency

### SEC-010 - Unattached database security group

- Policy: CKV2_AWS_5
- Resource: Database security group
- Reason: Database infrastructure not yet deployed.
- Remediation: Attach to intended database resources
  and verify restricted database access.
- Target: Database infrastructure deployment
- Status: OPEN - Deployment dependency

## Additional Security Hardening Backlog

These items are separate from the 10 scanner findings.

- Enforce HTTPS-only access to the remote state bucket.
- Enable MFA for the dedicated CloudCart IAM user.
- Configure AWS billing and budget alerts.
- Secure bootstrap local state outside OneDrive.
- Review least-privilege IAM permissions.
- Review default network ACL configuration.
- Improve subnet CIDR overlap and containment validation.
- Evaluate stronger dev and production state isolation.
- Verify recovery from historical S3 state versions.
- Integrate security scanners into CI/CD pipelines.

## Reproducibility

The shared TFLint configuration is stored at:

infrastructure/terraform/.tflint.hcl

The AWS ruleset version is pinned to 0.38.0.

Security tools should use verified versions or image
digests in future CI/CD implementations.

## Security Gate Status

- Terraform validation: PASS
- Terraform post-deployment plan: PASS
- Checkov security gate: NOT PASSED
- Trivy security gate: NOT PASSED
- TFLint linting: PASS
- Gitleaks history scan: PASS
- Gitleaks source scan: PASS
- Final staged secret scan: PENDING

## Remediation Policy

- Do not suppress findings merely to pass a pipeline.
- Do not claim unresolved findings are remediated.
- Review costs before provisioning additional services.
- Verify remediation using repeatable security scans.
- Record formal risk acceptance when applicable.
- Keep credentials, state and saved plans out of Git.
- Do not deploy production workloads until applicable
  security requirements have been reviewed and satisfied.

## Final Pre-Commit Verification

Verification date: 2026-12-14

| Verification | Result |
|---|---|
| Partial S3 backend configuration | PASS |
| Account-specific backend file excluded from Git | PASS |
| Actual AWS account identifier absent from Git index | PASS |
| Backend reinitialization | PASS |
| Existing managed resources | 23 preserved |
| Existing Terraform outputs | 15 preserved |
| Remote state object version after reinitialization | Unchanged |
| Post-reconfiguration Terraform plan | No changes |
| Git staging verification | 30 files |
| Prohibited artifact path verification | PASS |
| Staged whitespace verification | PASS |
| Gitleaks staged diff scan before this documentation update | PASS |
| Checkov infrastructure security gate | NOT PASSED |
| Trivy infrastructure security gate | NOT PASSED |
| Distinct infrastructure security findings | 10 open |

The staged Gitleaks scan detected no secrets in approximately
39.43 KB of staged diff content.

Earlier static infrastructure scans preceded the partial
backend configuration change. Their findings remain open.

The updated staged diff must be scanned again before commit.
Secret detection results do not constitute production
security approval or formal risk acceptance.

## Day 13 Terraform Testing and Recovery Verification

Date: 2026-12-15

### Automated Terraform Testing

- AWS mock provider configured.
- Four test runs passed with zero failures.
- Ten functional and security assertions passed.
- Three negative input validation tests passed.
- No real AWS resources provisioned during mock testing.

### Historical State Recovery Exercise

- Four S3 state versions identified.
- Three historical versions available.
- Historical state successfully downloaded and parsed.
- Historical state size: 181 bytes.
- Historical state serial: 3.
- Historical state resource count: 0.
- Active state object version remained unchanged.
- Active state size: 45741 bytes.
- All 23 managed resource addresses preserved.
- All 15 Terraform outputs preserved.
- Live state restoration was not performed.

### Temporary IAM Recovery Access

- Dedicated recovery policy created.
- Recovery permissions scoped to development state.
- Temporary policy attachment verified.
- Historical state listing and retrieval succeeded.
- Recovery policy detached after testing.
- Historical version listing denied after detachment.
- Normal Terraform state access remained operational.

### Remaining Limitations

- Ten previously documented security findings remain open.
- Checkov and Trivy security gates remain unresolved.
- Full historical state restoration remains untested.
- AWS billing and budget configuration deferred.
- Terraform CI/CD integration remains pending.
- Production readiness is not approved.

## Day 16 EKS Infrastructure Security Assessment

Date: 2026-12-19

### Checkov assessment

| Verification | Result |
|---|---|
| Terraform source files scanned | 39 |
| Passed checks | 103 |
| Failed checks | 18 |
| Skipped checks | 0 |
| Parsing errors | 0 |
| Previously known findings | 15 |
| Newly detected EKS findings | 3 |
| Initial regression gate | FAILED |

### EKS findings

| Check ID | Finding | Status |
|---|---|---|
| CKV_AWS_38 | Public API CIDR restriction not verified by scanner | Open - development exception approved |
| CKV_AWS_39 | Public EKS API endpoint enabled | Open - development exception approved |
| CKV_AWS_58 | Explicit customer-managed secrets encryption absent | Open - development exception approved |

The project owner approved CLOUDCART-SEC-003 on
2026-12-19 for development only, with review on
2026-12-25.

The regression baseline now records 18 known findings.
Eight findings have documented development exceptions.
The original ten infrastructure findings remain unapproved.

No findings are claimed as remediated by this update.

### Remaining limitations

- Final Checkov regression verification pending.
- GitHub Actions execution pending.
- Live EKS version and encryption verification pending.
- Worker node connectivity verification pending.
- Dedicated CNI identity and log retention review pending.
- Exception scope and expiry are not automatically enforced.
- Infrastructure security approval remains incomplete.
- Formal overall risk acceptance remains not approved.
- Production approval remains not granted.
- Live provisioning approval remains not granted.

No EKS cluster, worker nodes, NAT gateway or KMS key
was created during this assessment.

### Final Day 16 Checkov Regression Verification

Verification time: 2026-12-19 16:10:31 IST

| Verification | Result |
|---|---|
| Terraform source files scanned | 39 |
| Passed checks | 103 |
| Failed checks | 18 |
| Existing findings | 18 |
| New findings | 0 |
| Actual Checkov regression gate | PASS |
| Simulated negative regression test | PASS |
| Security evaluator integrity | Unchanged |
| Infrastructure security workflow integrity | Unchanged |
| Terraform formatting | PASS |

The negative test introduced one simulated finding
into a temporary report.

The existing regression evaluator correctly rejected
the simulated finding.

The actual infrastructure report and security baseline
were not modified by the negative test.

All 18 actual security findings remain open.

Infrastructure security approval remains not passed.
Formal overall risk acceptance remains not approved.

Production and live provisioning approval remain
not granted.

GitHub Actions execution remains pending.

## December 23, 2026 - EKS CloudWatch findings

Checkov reported 104 passed and 20 failed checks.

Two new findings were identified:

| Check ID | Resource | Status |
|---|---|---|
| CKV_AWS_158 | EKS CloudWatch log group | Open |
| CKV_AWS_338 | EKS CloudWatch log group | Open |

Both findings are covered by CLOUDCART-SEC-004,
approved for development only on 2026-12-23.

Review date: 2026-12-25.

Total open findings: 20.
Development exception findings: 10.
Remaining unapproved findings: 10.

Production security approval remains not granted.

## Day 20 - Security remediation (2026-12-24)

Verified remediation:

- CKV2_AWS_61: S3 lifecycle configuration implemented.
- CKV_AWS_260: Unrestricted ALB HTTP ingress removed.
- Additional HTTPS-only S3 bucket policy implemented.
- Noncurrent S3 object versions expire after 90 days.
- Incomplete multipart uploads are aborted after seven days.
- Current state objects have no lifecycle expiration rule.
- Six VPC Terraform mock tests passed.
- Checkov detected 18 existing findings and zero new findings.
- Gitleaks detected no secrets in staged security changes.
- Both live Terraform applies completed successfully.
- Both subsequent Terraform plans reported no changes.
- EKS and RDS remain disabled.
- Encrypted RDS recovery snapshot remains available.

The active security baseline excludes the two verified resolved
findings so their reintroduction will be detected as a regression.

Remaining findings require further remediation or formal review.
Development exceptions do not constitute production approval.
Existing exception review dates have not been extended.

### Security exception metadata enforcement

The infrastructure security workflow validates exception IDs,
approval dates, review dates, development-only scope, approval
status and supporting documentation.

Exceptions remain valid through their recorded review date.
Expired exceptions fail the infrastructure security workflow.

The positive validation and simulated expiry test were executed
locally. No exception review dates were extended.

This metadata gate does not grant production approval or enforce
deployment environment authorization. Existing security findings
remain open until independently remediated or formally reviewed.

## Day 21 - Final security exception review

Review date: 2026-12-24.

The project owner approved renewal of the four existing
development-only security exceptions until 2027-03-24.

The active baseline retains 18 open findings:

- Ten findings covered by development exceptions.
- Eight findings without approved exceptions.

The two previously resolved findings remain recorded
in remediation history.

No additional findings were remediated by this renewal.

Remaining production improvements include customer-managed
KMS encryption, VPC Flow Logs, S3 access logging, replication,
event notifications, database high availability and extended
audit log retention.

Security group attachment findings remain subject to
workload deployment and verification.

Production approval and formal overall risk acceptance
remain not approved.

No AWS resources were provisioned during this review.
