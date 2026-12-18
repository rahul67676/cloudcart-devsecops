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
