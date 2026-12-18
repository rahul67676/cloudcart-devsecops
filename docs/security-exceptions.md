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
