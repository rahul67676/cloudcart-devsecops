# CloudCart Security Exceptions

## CLOUDCART-SEC-001 - Development ECR encryption

- Approval date: 2026-12-18
- Approved by: CloudCart project owner
- Environment: Development only
- Review date: 2026-12-25
- Checkov policy: CKV_AWS_136
- Exception status: Approved for development only
- Remediation status: Open
- Production approval: Not granted

### Affected resources

- cloudcart/backend
- cloudcart/frontend

Terraform resource identities:

- `module.ecr.aws_ecr_repository.this["cloudcart/backend"]`
- `module.ecr.aws_ecr_repository.this["cloudcart/frontend"]`

Configuration file: `infrastructure/terraform/modules/ecr/main.tf`

### Security finding

Checkov requires AWS KMS encryption for Amazon ECR repositories.

The existing development repositories use AES256 server-side
encryption. They are encrypted at rest but do not satisfy
the KMS-specific security policy.

### Business and technical justification

The project owner approved retaining AES256 for the existing
development repositories to preserve published images and
avoid destructive repository replacement.

The exception is restricted to the two listed resources.
It does not authorize globally disabling CKV_AWS_136.

### Existing security controls

- AES256 encryption at rest.
- Immutable image tags.
- ECR scan-on-push configuration.
- Trivy vulnerability scanning.
- HIGH and CRITICAL vulnerability release gates.
- Restricted IAM publishing permissions.
- Temporary GitHub OIDC credentials.
- Terraform prevent_destroy protection.
- Repository force_delete disabled.

Automated OIDC publishing remains subject to execution testing.

These controls do not replace KMS encryption requirements.

### Production requirements

Production ECR repositories must use KMS encryption.

Before production deployment:

1. Provision appropriately encrypted repositories.
2. Review KMS permissions and costs.
3. Migrate verified container images.
4. Verify image digests and security scan results.
5. Resolve or formally review remaining infrastructure findings.
6. Obtain explicit production security approval.

### Exception review

Review this exception on 2026-12-25 and before any production
deployment or change in repository scope.

The original ten infrastructure findings remain open and
unapproved.

The Checkov regression baseline tracks twelve open findings.
Regression success does not mean infrastructure security
approval or complete risk remediation.

The review date is documented and is not automatically
enforced by the current regression evaluator.


## CLOUDCART-SEC-002 - RDS development exceptions

- Approval date: 2026-12-18
- Approved by: CloudCart project owner
- Scope: Development only
- Review date: 2026-12-25
- Resource: `module.rds.aws_db_instance.this`
- Configuration: `infrastructure/terraform/modules/rds/main.tf`
- Remediation status: Open
- Production approval: Not granted

| Check ID | Approved development exception | Production remediation |
|---|---|---|
| CKV_AWS_118 | Enhanced Monitoring disabled | Enable Enhanced Monitoring with appropriate IAM permissions |
| CKV_AWS_157 | Single-AZ deployment | Implement Multi-AZ according to availability requirements |
| CKV_AWS_354 | No explicit customer-managed Performance Insights KMS key | Configure customer-managed KMS encryption |

### Justification

The project uses short-lived, cost-optimized development
infrastructure with an overall AWS spending target of
INR 500-1000.

The exceptions apply only to the identified RDS resource.
They do not disable Checkov policies or authorize
production deployment.

### Retained security controls

- Private database subnets.
- Public accessibility disabled.
- Encrypted database storage.
- PostgreSQL SSL enforcement.
- AWS-managed master password.
- Automated backups and deletion protection.
- PostgreSQL CloudWatch log exports.
- Standard Database Insights and Performance Insights.
- IAM database authentication support.
- RDS provisioning disabled by default.

### Verification evidence

- Terraform root and RDS module validation passed.
- Seven mocked Terraform tests passed.
- Twenty-eight assertions defined in passing tests.
- Checkov: 83 passed, 15 failed.
- Three original RDS findings resolved.
- Three RDS findings remain open under development exceptions.
- Twelve previous findings remain open.
- Live AWS encryption and connectivity verification pending.

### Current cumulative security status

The previous ECR section records the historical twelve-finding
baseline. The updated baseline contains fifteen open findings.

The original ten infrastructure findings remain unapproved.
Two ECR findings and three RDS findings have development-only
exceptions.

Regression success does not constitute production security
approval or formal overall risk acceptance.

Review these exceptions on or before 2026-12-25.
The current regression evaluator does not automatically
enforce exception scope or expiry.

## CLOUDCART-SEC-003 - EKS development exceptions

- Approval date: 2026-12-19
- Approved by: CloudCart project owner
- Scope: Development only
- Review date: 2026-12-25
- Resource: `module.eks.aws_eks_cluster.this`
- Configuration: `infrastructure/terraform/modules/eks/main.tf`
- Exception status: Approved for development only
- Remediation status: Open
- Production approval: Not granted
- Live provisioning approval: Not granted

### Approved findings

| Check ID | Development treatment |
|---|---|
| CKV_AWS_38 | Retain validated IPv4 CIDR restrictions and verify effective endpoint access |
| CKV_AWS_39 | Retain restricted public API access for development administration |
| CKV_AWS_58 | Use default AWS-owned envelope encryption for an eligible EKS version, subject to verification |

### Business and technical justification

The project owner approved these three development-only
exceptions on 2026-12-19.

The project uses short-lived development infrastructure
with an overall AWS spending target of INR 500-1000.

Restricted public API access supports administration
from the project owner's workstation without requiring
additional management infrastructure.

Customer-managed KMS encryption is deferred pending
production security and cost review.

### Retained security controls

- EKS provisioning disabled by default.
- Private Kubernetes API endpoint enabled.
- Explicit IPv4 public access CIDRs required.
- Invalid CIDRs and unrestricted IPv4 /0 networks rejected.
- Explicit worker connectivity readiness confirmation.
- EKS API authentication mode.
- All five control plane logging types enabled.
- Dedicated cluster and worker IAM roles.
- No managed node group SSH access configured.
- Managed node group scaling limits validated.
- Terraform mock provider tests.

### Verification evidence

- Seven EKS module mock tests passed.
- Five development EKS integration tests passed.
- Two development RDS regression tests passed.
- Six additional CIDR expression checks passed.
- Terraform formatting and validation passed.
- Checkov reported 103 passed and 18 failed checks.
- Three new EKS findings were detected.
- Zero skipped checks and zero parsing errors.
- No live EKS resources were provisioned.

The CIDR finding has not been established as a confirmed
false positive. Static validation does not establish
effective deployed endpoint restrictions.

### Mandatory pre-deployment review

Before any live EKS provisioning:

1. Verify the selected Kubernetes version and support status.
2. Verify eligibility for default AWS-owned encryption.
3. Review approved workstation public access CIDRs.
4. Confirm worker node internet and AWS service connectivity.
5. Review IAM permissions and cluster administrator access.
6. Review dedicated CNI identity and log retention.
7. Estimate deployment, operation and cleanup costs.
8. Obtain explicit live provisioning approval.

### Production requirements

- Evaluate private-only Kubernetes API access.
- Provide secure administrative network connectivity.
- Configure customer-managed KMS encryption where required.
- Review least-privilege access and workload identities.
- Verify effective network and encryption controls.
- Resolve or formally review all remaining security findings.
- Obtain separate production security approval.

### Cumulative security status

- Total known open findings: 18.
- Original unapproved findings: 10.
- ECR development exception findings: 2.
- RDS development exception findings: 3.
- EKS development exception findings: 3.
- Total development exception findings: 8.

These exceptions do not disable Checkov policies.

The current regression evaluator does not automatically
enforce exception scope, approval metadata or expiry.

Regression success is not infrastructure security approval,
production approval or formal overall risk acceptance.

Review CLOUDCART-SEC-003 on or before 2026-12-25.

## CLOUDCART-SEC-004 - EKS CloudWatch Logs

- Approved on: 2026-12-23
- Approved by: CloudCart project owner
- Scope: Development only
- Remediation status: Open
- Production approval: Not granted
- Review date: 2026-12-25

| Check ID | Development treatment |
|---|---|
| CKV_AWS_158 | Retain default CloudWatch Logs encryption |
| CKV_AWS_338 | Retain three-day log retention |

The EKS CloudWatch log group uses default encryption
at rest. Customer-managed KMS encryption is deferred.

Three-day retention is selected for short-lived
development infrastructure and cost management.

Short retention limits historical audit evidence.
Default encryption does not provide customer-managed
key control.

Production must review customer-managed KMS encryption
and retention requirements of at least 365 days.

No Checkov policies are disabled by this exception.

### Updated cumulative security status

- Total known open findings: 20.
- Original unapproved findings: 10.
- ECR development exception findings: 2.
- RDS development exception findings: 3.
- EKS development exception findings: 3.
- CloudWatch development exception findings: 2.
- Total development exception findings: 10.

The regression evaluator does not automatically enforce
exception scope or expiry.

Regression success is not full security approval.
Formal overall risk acceptance remains not approved.

---

## December 24, 2026 - Security exception renewal

The CloudCart project owner reviewed and approved renewal
of all four existing development-only security exceptions
on December 24, 2026.

| Exception | Findings | Next review |
|---|---:|---|
| CLOUDCART-SEC-001 | 2 | 2027-03-24 |
| CLOUDCART-SEC-002 | 3 | 2027-03-24 |
| CLOUDCART-SEC-003 | 3 | 2027-03-24 |
| CLOUDCART-SEC-004 | 2 | 2027-03-24 |

The review period is 90 days.

Original approval dates and previous review dates are
preserved in the security baseline and review history.

### Current security status

- Original findings: 20.
- Verified resolved findings: 2.
- Remaining open findings: 18.
- Findings with development exceptions: 10.
- Findings without approved exceptions: 8.
- Production approval: Not granted.
- Formal overall risk acceptance: Not approved.

### Updated verification evidence

- ECR image publishing and scanning were verified.
- Live EKS and RDS development deployment was performed.
- Restricted EKS endpoint configuration was verified.
- Private RDS connectivity and TLS were verified.
- RDS snapshot recovery was successfully tested.
- Temporary AWS compute and database resources were removed.
- The encrypted final RDS snapshot was retained.

The earlier assessment sections contain historical results
and are retained for audit purposes.

### Automated exception validation

The infrastructure security workflow now validates
exception approval metadata, scope and review dates.

Exceptions remain valid through their recorded review date.
Expired exceptions fail the metadata validation gate.

This validation does not establish production security
approval or authorize future live infrastructure provisioning.

### Renewal conditions

- Development scope only.
- No additional AWS provisioning authorized.
- No production approval granted.
- No security findings suppressed.
- No unresolved findings marked as resolved.
- Review again before any production deployment or
  material infrastructure configuration change.
