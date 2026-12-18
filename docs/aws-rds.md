# CloudCart - AWS RDS PostgreSQL

## 1. Objective

Implement a reusable Terraform module for a secure,
cost-optimized PostgreSQL database in AWS.

The database will support the CloudCart application
during the planned AWS integration exercise.

Current status: Terraform implementation and local
verification completed. Live provisioning deferred.

## 2. Architecture

- AWS region: us-east-1
- Environment: development
- Existing CloudCart VPC: 10.0.0.0/16
- Private database subnet group spanning two AZs
- Dedicated database security group
- PostgreSQL database port: 5432
- Public database accessibility disabled
- Single-AZ database deployment

The intended application-to-database connection uses
restricted security group access and PostgreSQL TLS.

Future EKS workload connectivity must be configured
and verified before application integration.

## 3. Terraform implementation

Reusable module:

    infrastructure/terraform/modules/rds/

Module files:

- versions.tf
- variables.tf
- main.tf
- outputs.tf
- .terraform.lock.hcl
- tests/rds.tftest.hcl

Development integration:

    infrastructure/terraform/environments/dev/rds.tf

Root module tests:

    infrastructure/terraform/environments/dev/tests/rds.tftest.hcl

The enable_rds variable defaults to false.

RDS resources are conditionally instantiated when
enable_rds is explicitly enabled.

No database is provisioned by the default configuration.

## 4. Database configuration

| Setting | Value |
|---|---|
| Identifier | cloudcart-dev-postgres |
| Database engine | PostgreSQL |
| Configured engine version | 17.12 |
| Instance class | db.t4g.micro |
| Storage type | gp3 |
| Allocated storage | 20 GiB |
| Storage autoscaling | Disabled |
| Deployment | Single-AZ |
| Database name | cloudcart |
| Master username | cloudcart_admin |
| Port | 5432 |
| Public access | Disabled |
| Storage encryption | Enabled |
| Automated backups | 7 days |
| Deletion protection | Enabled |
| Final snapshot | Required |
| Performance Insights | Enabled |
| Performance retention | 7 days |
| Database Insights mode | Standard |
| IAM database authentication | Enabled |
| Enhanced Monitoring | Disabled |
| PostgreSQL log exports | Enabled |

The selected engine version and instance class were
checked using AWS RDS orderable instance discovery.

Compatibility of all enabled monitoring and
authentication features requires live verification.

## 5. Security controls

- Database deployed in private subnets.
- Public accessibility disabled.
- Dedicated database security group.
- Encrypted database storage.
- PostgreSQL rds.force_ssl parameter enabled.
- AWS-managed master password in Secrets Manager.
- IAM database authentication enabled.
- Automated backups and deletion protection.
- PostgreSQL logs exported to CloudWatch.
- Performance Insights enabled.
- Sensitive secret ARN output marked sensitive.

Terraform sensitive outputs reduce accidental display
but do not remove sensitive values from Terraform state.

IAM database authentication requires appropriate
database users and rds-db:connect permissions.

Enabling the feature alone does not establish
application authentication.

## 6. Terraform validation

Terraform version: 1.17.3

AWS provider version: 6.75.0

Local verification results:

- Terraform formatting: passed.
- Development root validation: passed.
- RDS module validation: passed.
- Development root mocked tests: 2 passed.
- RDS module mocked tests: 5 passed.
- Total RDS mocked tests: 7 passed, 0 failed.
- Assertions defined in passing tests: 28.
- Negative validation tests: 4.

Negative test scenarios:

- Invalid allocated storage.
- Insufficient database subnet IDs.
- Invalid database identifier.
- Invalid engine version.

Mocked tests verify configuration behavior without
provisioning real AWS resources.

## 7. GitHub Actions integration

Workflow:

    .github/workflows/terraform-ci.yml

Configured automated test suites:

- VPC module: 4 tests.
- RDS module: 5 tests.
- Development root: 2 tests.
- Total: 11 tests.

The workflow uses locked provider dependencies,
Terraform formatting and configuration validation.

Development root tests execute in an isolated
temporary directory without the S3 backend file.

Test execution counts are explicitly verified.

Test reports are configured for artifact upload
with seven-day retention.

Local workflow YAML and Bash syntax checks passed.

Actual hosted GitHub Actions execution is pending
at the time of this documentation.

## 8. Infrastructure security scanning

Scanner: Checkov 3.4.15.

Initial RDS scan:

- Passed: 81.
- Failed: 17.

After remediation:

- Passed: 83.
- Failed: 15.

Resolved RDS findings:

- CKV_AWS_129: PostgreSQL log exports.
- CKV_AWS_161: IAM database authentication.
- CKV_AWS_353: Performance Insights.

Enabling Performance Insights introduced a dependent
customer-managed KMS requirement.

Approved development-only RDS exceptions:

- CKV_AWS_118: Enhanced Monitoring.
- CKV_AWS_157: Multi-AZ deployment.
- CKV_AWS_354: Customer-managed Performance Insights KMS key.

Exception reference: CLOUDCART-SEC-002.

Review date: 2026-12-25.

The updated regression baseline contains 15 open
findings, including 12 previous findings and three
RDS development exceptions.

Regression gate: passed against existing scan evidence.

New findings relative to updated baseline: zero.

Infrastructure security approval: NOT PASSED.

Formal overall risk acceptance: NOT APPROVED.

Development exceptions do not authorize production
deployment.

See docs/security-exceptions.md for details.

## 9. Cost optimization

The project has an overall approved AWS spending
target of INR 500-1000.

Development cost optimization includes:

- Small database instance class.
- Single-AZ deployment.
- Minimum configured storage.
- Storage autoscaling disabled.
- Standard Database Insights mode.
- Enhanced Monitoring disabled.
- Customer-managed Performance Insights key deferred.
- RDS provisioning disabled by default.

Live RDS provisioning is deferred until the planned
short-lived AWS integration exercise.

Actual charges depend on usage, storage, backups,
logs, secrets, monitoring and applicable taxes.

The spending target is not an enforced spending cap.

## 10. Pending live integration requirements

Before enabling RDS:

1. Verify current AWS identity and region.
2. Review AWS billing and available spending.
3. Verify instance and feature compatibility.
4. Configure least-privilege provisioning permissions.
5. Review CloudWatch log retention and costs.
6. Review deletion protection and snapshot lifecycle.
7. Establish an explicit teardown procedure.
8. Review Terraform plan and obtain approval.
9. Provision the database.
10. Verify encryption, networking and authentication.
11. Configure application database access.
12. Test application connectivity.
13. Verify backup and cleanup behavior.

The current final snapshot identifier is fixed.
Repeated deployments may require a unique identifier.

Deletion protection must be deliberately disabled
before an approved database teardown.

Retained snapshots and other supporting resources
must be reviewed for continuing charges.

No live RDS deployment is claimed by this document.

## 11. Production improvements

Before production deployment:

- Implement appropriate Multi-AZ availability.
- Configure Enhanced Monitoring.
- Use customer-managed Performance Insights encryption.
- Review database storage and secret encryption keys.
- Implement log retention policies.
- Verify backup restoration and disaster recovery.
- Resolve or formally review remaining security findings.
- Obtain explicit production security approval.
