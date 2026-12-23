# CloudCart AWS Development Deployment

## Deployment Overview

Deployment date: December 23, 2026
AWS region: us-east-1
Environment: Development

CloudCart was deployed to Amazon EKS using Helm,
Amazon ECR container images and Amazon RDS PostgreSQL.

## Architecture

User browser
  -> Application Load Balancer (HTTP 80)
  -> Frontend pod (React and Nginx)
  -> Backend ClusterIP service
  -> Backend pod (Node.js and Express)
  -> Amazon RDS PostgreSQL (TLS 5432)

Terraform manages the core AWS infrastructure.
The AWS Load Balancer Controller manages the ALB.

## Infrastructure

- VPC with public and private subnets across two AZs.
- Internet Gateway for public subnet connectivity.
- No NAT Gateway.
- EKS managed node group with one t3.medium worker.
- Public worker subnet connectivity for development.
- Restricted EKS public API endpoint.
- EKS control plane logging with three-day retention.
- ECR repositories with immutable image tags.
- Private RDS PostgreSQL 17 database.
- RDS instance class db.t4g.micro.
- Encrypted gp3 database storage.
- Seven-day database backup retention.
- RDS deletion protection enabled.

## Kubernetes and Helm

- Namespace: cloudcart-aws.
- Helm release: cloudcart-aws.
- Frontend and backend use pinned image digests.
- External RDS replaces the local PostgreSQL StatefulSet.
- Local Helm database configuration remains available.
- Application database credentials use a Kubernetes Secret.
- RDS CA certificate is mounted from a ConfigMap.
- Backend verifies the RDS TLS certificate.
- AWS Load Balancer Controller uses IRSA.
- ALB uses IP targets and health checks.

## Ingress Deployment Safety

The repository Ingress contains the placeholder:

REPLACE_WITH_PUBLIC_IPV4_CIDR

Replace this placeholder with an approved IPv4 /32 CIDR
in a temporary rendered manifest before deployment.

Never apply the placeholder manifest directly.
Never replace the restriction with 0.0.0.0/0.

The running ALB was verified to allow HTTP access only
from the approved public IPv4 address.

## Security Controls

- Least-privilege application database role.
- Private database access.
- TLS certificate verification for database connections.
- Encrypted database storage.
- Temporary database administrator Secret removed.
- Temporary RDS initialization Job removed.
- Temporary secret retrieval IAM permission detached.
- Container image digest pinning.
- Gitleaks staged source scanning.
- Restricted ALB access.

## Monitoring

CloudWatch custom metric and alarm were tested using
synthetic application error-rate values.

SNS email notifications were verified for ALARM and OK.

CloudWatch Logs ingestion and retrieval were tested
using synthetic application log events.

Continuous application telemetry to CloudWatch
was not implemented in this checkpoint.

Prometheus, Grafana and Alertmanager were validated
separately in the local Kubernetes environment.

## Validation Results

- VPC Terraform tests: 6 passed.
- EKS Terraform tests: 7 passed.
- RDS Terraform tests: 5 passed.
- Development Terraform tests: 9 passed.
- Total Terraform tests: 27 passed, zero failed.
- Backend regression tests: 41 passed.
- Helm configuration checks: 4 passed.
- AWS Helm smoke tests: 11 passed.
- Backend and frontend ECR image scans completed.
- No high or critical findings reported in those scans.
- Application health endpoint returned UP.
- Product API returned four products.
- Five product image URLs responded successfully.
- Gitleaks reported no leaks.

GitHub CI results are verified separately after push.

## Route 53 and ACM Scope

A Route 53 public hosted zone and ALB Alias A record
were created successfully.

Domain delegation was blocked by registrar KYC.
The project owner chose not to complete KYC.

The Alias record and unused hosted zone were deleted.
The existing registrar DNS records were not modified.

Custom domain integration and ACM HTTPS deployment
were intentionally excluded from the live deployment.

## Development Limitations

- HTTP application access is not encrypted.
- Do not transmit real customer data over this endpoint.
- Single worker and single-AZ RDS are not highly available.
- No NAT Gateway is provisioned.
- Worker security group access to RDS is not pod-specific.
- Kubernetes Secrets require additional production hardening.
- Live order transaction and restore testing remain pending.
- AWS Argo CD and full monitoring stack deployment
  were not performed in this checkpoint.
- Existing security findings require further review.

## Cost Management

The project uses a paid AWS account.

EKS, EC2, EBS, RDS, ALB, public IPv4 addresses,
Secrets Manager and logging can incur charges.

Billing is monitored manually.

No additional infrastructure should be provisioned
without reviewing the cost and obtaining approval.

The unused Route 53 hosted zone was removed.
An initial hosted zone charge may still apply.

## Cleanup Considerations

Remove the controller-managed ALB before deleting EKS.

Review RDS deletion protection and snapshot retention
before database cleanup.

Review Terraform destroy plans before execution.

IAM roles, policies and OIDC resources created outside
Terraform require separate cleanup verification.

Do not delete shared VPC, ECR or Terraform state
resources without explicit approval.

## CI Regression Recovery

The initial pull request identified two CI issues:

- Terraform CI expected outdated test counts.
- Checkov detected two CloudWatch log group findings.

Terraform CI expectations were updated to 27 tests.

CLOUDCART-SEC-004 records the approved development-only
exceptions for default encryption and three-day retention.

All 20 security findings remain open.
Formal infrastructure security approval is not granted.

Final GitHub CI verification is required after this fix.
