# CloudCart - End-to-End AWS DevSecOps Project

CloudCart is a three-tier e-commerce application built
to demonstrate practical DevOps and DevSecOps skills,
from source code management to cloud deployment,
monitoring, security and disaster recovery.

## Project Highlights

- Containerized three-tier application.
- Automated CI/CD and security validation.
- Modular AWS infrastructure using Terraform.
- Verified live AWS EKS and RDS deployment.
- Kubernetes orchestration and Helm packaging.
- GitOps automation using Argo CD.
- Application monitoring and alerting.
- PostgreSQL backup and AWS snapshot recovery.
- Practical failure simulation and troubleshooting.
- Cost-conscious AWS resource cleanup.

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, Vite, Nginx |
| Backend | Node.js, Express |
| Database | PostgreSQL, Amazon RDS |
| Version control | Git, GitHub |
| Operating system | Linux |
| Automation labs | Bash, Python, Ansible |
| Containers | Docker, Docker Compose |
| Infrastructure as Code | Terraform |
| CI/CD | GitHub Actions |
| Code quality | SonarQube |
| Secret scanning | Gitleaks |
| Security scanning | Trivy, npm audit |
| Infrastructure security | Checkov, TFLint |
| Software inventory | CycloneDX SBOM |
| AWS | IAM, OIDC, VPC, S3, ECR, EKS, RDS, ALB |
| Orchestration | Kubernetes, Helm |
| GitOps | Argo CD |
| Monitoring | Prometheus, Grafana, Alertmanager |
| AWS observability | CloudWatch, SNS |
| Recovery | pg_dump, pg_restore, RDS snapshots, SSM |

## Application Architecture

```mermaid
flowchart TD
    USER[User Browser] --> FE[React and Nginx]
    FE -->|REST API| BE[Node.js and Express]
    BE -->|PostgreSQL| DB[(Database)]
    BE --> METRICS[Application Metrics]
```

For detailed application, AWS, CI/CD, monitoring
and recovery diagrams, see the
[Architecture Documentation](docs/architecture.md).

## Application Features

- Product catalog.
- Product inventory management through order operations.
- Order creation and retrieval.
- Backend health and readiness endpoints.
- Prometheus-compatible application metrics.
- Responsive frontend.
- Persistent PostgreSQL storage.

## CI/CD Pipeline

```mermaid
flowchart TD
    CODE[Developer Commit] --> PR[GitHub Pull Request]
    PR --> TEST[Application Tests]
    PR --> SEC[Security Scanning]
    PR --> TF[Terraform Validation]
    PR --> BUILD[Docker Build and Image Scan]
    TEST --> GATE[Quality Gates]
    SEC --> GATE
    TF --> GATE
    BUILD --> GATE
    GATE --> REVIEW[Manual Review and Merge]
    REVIEW --> MAIN[Main Branch CI]
    MAIN --> OIDC[GitHub OIDC]
    OIDC --> ECR[(Amazon ECR)]
```

GitHub Actions automates application testing,
container builds, infrastructure validation,
security scanning and image publishing.

GitHub OIDC enables temporary AWS authentication
without permanent AWS access keys in GitHub.

Branch protection is not enforced under the current
repository configuration. Merge decisions require
manual verification of applicable checks.

## AWS Infrastructure

Terraform modules manage:

- VPC, public and private subnets.
- Routing and security groups.
- Amazon ECR repositories.
- Amazon EKS cluster and managed node group.
- Private Amazon RDS PostgreSQL.
- IAM roles and permissions.
- Encrypted S3 remote state and state locking.

The live development deployment used EKS, Helm,
Amazon RDS and an internet-facing ALB.

Application health and product API access were
successfully verified through the load balancer.

The EKS cluster, worker nodes, ALB and RDS instance
were removed after testing to control AWS costs.

No NAT gateway was provisioned.

## Kubernetes and GitOps

- Kubernetes Deployments and Services.
- StatefulSets and persistent storage.
- Health probes and resource configurations.
- Helm chart packaging and release management.
- Manual and automatic Helm rollback exercises.
- Argo CD automated synchronization and self-healing.

Argo CD was verified on the local Kubernetes cluster.

## DevSecOps Security

Security controls include:

- Git secret detection.
- Static code analysis.
- Dependency vulnerability scanning.
- Container image and filesystem scanning.
- Software Bill of Materials generation.
- Terraform security scanning and linting.
- Security regression validation.
- Development exception expiry validation.
- Restricted IAM permissions.
- Database TLS verification.
- Non-root application containers.

SonarQube was implemented locally. Hosted SonarQube
quality gate integration remains outstanding.

### Infrastructure Security Status

As of December 24, 2026:

| Security metric | Result |
|---|---:|
| Original findings | 20 |
| Verified resolved findings | 2 |
| Remaining open findings | 18 |
| Findings with development exceptions | 10 |
| Findings without approved exceptions | 8 |
| Development exception records | 4 |

The four development exceptions were renewed until
March 24, 2027.

Production security approval and formal overall
risk acceptance have not been granted.

Passing regression checks does not mean that
all security findings have been resolved.

## Monitoring and Alerting

The local monitoring stack includes:

- Prometheus metrics collection.
- Grafana dashboards.
- Alertmanager routing and notifications.
- Application and infrastructure monitoring.
- Seven custom CloudCart alerting rules.
- Alert delivery and recovery testing.

AWS CloudWatch and SNS were separately verified
using test metrics, logs, alarms and email notifications.

Continuous AWS application telemetry was not implemented.

## Backup and Disaster Recovery

The local PostgreSQL recovery exercise verified:

- Custom-format database backup.
- SHA256 archive integrity.
- Restore into an isolated database.
- Matching row counts and data checksums.

The AWS recovery exercise verified:

- Restoration from an encrypted RDS snapshot.
- Private database connectivity.
- TLS certificate verification.
- Database role and permission checks.
- Cleanup of temporary recovery resources.

The original encrypted RDS snapshot was retained.

Full production failover, cross-region recovery
and production RTO or RPO guarantees were not established.

## Troubleshooting Experience

Practical troubleshooting exercises included:

| Scenario | Diagnostic approach |
|---|---|
| Disk exhaustion | df, du and controlled cleanup |
| Inode exhaustion | df -i and file count analysis |
| CPU-intensive process | ps, top and process termination |
| Permission denied | Ownership and permission inspection |
| Container startup failure | Docker logs and inspect |
| Container memory failure | OOMKilled and exit code inspection |
| Nginx gateway timeout | Backend connectivity and logs |
| Database unavailable | Readiness and database health checks |
| Kubernetes image failure | Pod description and events |
| Unschedulable pods | Resource requests and scheduler events |
| Incorrect Service selector | Service endpoints and labels |
| Failed Helm upgrade | Release history and rollback |
| GitOps configuration drift | Argo CD self-healing |
| CI validation failure | Workflow logs and code correction |
| Expired security exception | Automated metadata validation |

## Repository Structure

```text
cloudcart/
|-- .github/workflows/
|-- backend/
|-- frontend/
|-- database/
|-- infrastructure/
|   |-- terraform/
|   |-- kubernetes/
|   |-- helm/
|-- scripts/
|-- docs/
|-- compose.yaml
|-- sonar-project.properties
|-- README.md
```

## Project Documentation

| Document | Description |
|---|---|
| [Architecture](docs/architecture.md) | Five architecture diagrams |
| [Storefront](docs/storefront-ui.md) | Frontend implementation |
| [Docker](docs/docker-deployment.md) | Container deployment |
| [GitHub Actions](docs/github-actions-ci.md) | CI/CD implementation |
| [Quality Gates](docs/ci-quality-gate-testing.md) | Pipeline failure and recovery |
| [DevSecOps](docs/devsecops-security.md) | Security toolchain |
| [Security Exceptions](docs/security-exceptions.md) | Development risk records |
| [Kubernetes and EKS](docs/kubernetes-eks.md) | Container orchestration |
| [AWS Deployment](docs/aws-deployment.md) | Cloud deployment and cleanup |
| [Amazon RDS](docs/aws-rds.md) | Database infrastructure |
| [Helm and Argo CD](docs/helm-argocd-gitops.md) | Packaging and GitOps |
| [Monitoring](docs/monitoring-observability.md) | Metrics and alerting |
| [Backup and Recovery](docs/backup-disaster-recovery.md) | Database recovery |
| [Troubleshooting](docs/security-recovery-troubleshooting.md) | Security and failure exercises |
| [Terraform Findings](infrastructure/terraform/SECURITY-FINDINGS.md) | Infrastructure security status |

| [Deployment Runbook](docs/deployment-runbook.md) | Operational deployment procedures |
| [Troubleshooting Runbook](docs/troubleshooting-runbook.md) | Diagnostic and recovery commands |
| [Implementation Summary](docs/project-implementation-summary.md) | Final technical implementation evidence |

## Project Scope and Limitations

CloudCart is a development and learning portfolio project,
not a production-certified service.

- Jenkins was intentionally excluded.
- NAT gateway provisioning was excluded.
- Domain and ACM integration were excluded.
- AWS deployment was temporary and has been removed.
- SonarQube was verified locally.
- Argo CD and full monitoring were verified locally.
- Linux, Bash and Ansible exercises formed part of
  the learning scope; not all lab artifacts are in this repository.
- Remaining security findings are documented.
- Retained AWS resources may continue to generate charges.

## Security and Cost Management

Do not commit credentials, environment secrets,
Terraform state files or private database backups.

Review Terraform plans and estimated AWS costs
before provisioning infrastructure.

Delete temporary resources after testing and verify
the remaining resources and billing dashboard.

## Author

**Bollipelli Rahul Reddy**

AWS DevOps and DevSecOps Portfolio Project

GitHub: [rahul67676](https://github.com/rahul67676)
