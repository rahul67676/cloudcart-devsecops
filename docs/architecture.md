# CloudCart Architecture

CloudCart demonstrates end-to-end application delivery,
AWS infrastructure automation, DevSecOps, GitOps,
monitoring and disaster recovery.

## 1. Three-tier application architecture

```mermaid
flowchart TD
    U[User Browser] --> F[React and Nginx Frontend]
    F -->|REST API| B[Node.js and Express Backend]
    B -->|SQL 5432| D[(PostgreSQL)]
    B --> H[Health and Readiness Endpoints]
    B --> M[Prometheus Metrics Endpoint]
```

React provides the storefront. Nginx serves the frontend
and proxies API requests. Express handles application logic
and PostgreSQL stores products and orders.

## 2. CI/CD and DevSecOps architecture

```mermaid
flowchart TD
    DEV[Developer] --> G[GitHub Repository]
    DEV --> SQ[Local SonarQube]
    G --> PR[Pull Request]
    PR --> TEST[Application Tests and Build]
    PR --> SEC[Gitleaks npm Audit and Trivy]
    PR --> IAC[Terraform Checkov and TFLint]
    PR --> IMG[Docker Build Scan and SBOM]
    TEST --> Q[Quality Gates]
    SEC --> Q
    IAC --> Q
    IMG --> Q
    Q --> REVIEW[Manual Review and Merge]
    REVIEW --> MAIN[Main Branch CI]
    MAIN --> OIDC[GitHub OIDC and AWS IAM]
    OIDC --> ECR[(Amazon ECR)]
    ECR --> DEPLOY[Controlled AWS Deployment]
```

GitHub Actions automates testing and security validation.
GitHub OIDC provides temporary AWS credentials.
CycloneDX generates software component inventory.

SonarQube was verified locally. Hosted integration remains
outstanding. Branch protection is not enforced, so merge
decisions require manual verification.

## 3. Previously verified AWS deployment

```mermaid
flowchart TD
    U[Approved Client] -->|Restricted HTTP| ALB
    TF[Terraform] --> STATE[(Encrypted S3 State)]
    TF --> VPC
    ECR[(Amazon ECR)] --> FE
    ECR --> BE

    subgraph VPC[AWS VPC us-east-1]
        subgraph PUB[Public Network]
            ALB[Application Load Balancer]
        end
        subgraph EKS[Amazon EKS Managed Node Group]
            FE[Frontend Pod]
            BE[Backend Pod]
            FE -->|REST API| BE
        end
        subgraph PRIVATE[Private Database Network]
            RDS[(Encrypted Amazon RDS)]
        end
        ALB -->|IP Target| FE
        BE -->|PostgreSQL TLS| RDS
    end

    RDS -.-> SNAP[(Encrypted Final Snapshot)]
```

The VPC contains two public and two private subnets
across two availability zones.

The AWS deployment used EKS, an EC2 managed node group,
Helm, RDS PostgreSQL and an internet-facing ALB.

Restricted HTTP access was used for development testing.
Domain and ACM integration were excluded.
No NAT gateway was provisioned.

EKS, worker nodes, ALB and RDS were removed after testing.
This diagram represents the previously verified deployment,
not the current running AWS environment.

## 4. Local GitOps and monitoring architecture

```mermaid
flowchart TD
    G[GitHub Repository] --> ARGO[Argo CD]
    ARGO --> HELM[Helm Desired State]
    HELM --> APP[Local Kubernetes Workloads]
    APP --> PVC[(PostgreSQL Persistent Volume)]
    APP --> METRICS[Backend Metrics]
    METRICS --> PROM[Prometheus]
    PROM --> GRAF[Grafana]
    PROM --> RULES[Alerting Rules]
    RULES --> AM[Alertmanager]
    AM --> WEBHOOK[Local Test Webhook]

    CW[CloudWatch Test Metrics and Logs]
    CW --> ALARM[CloudWatch Alarm]
    ALARM --> SNS[SNS Email Notification]
```

Argo CD reconciles Kubernetes resources with Git.
Automatic self-healing was verified.

Prometheus collects metrics. Grafana displays dashboards.
Alertmanager manages alert routing, grouping, silences
and inhibition.

CloudWatch and SNS were tested separately using synthetic
metrics, logs and email notifications.

Continuous AWS application telemetry was not implemented.

## 5. Backup and disaster recovery architecture

```mermaid
flowchart TD
    DB[(Local PostgreSQL)] --> DUMP[pg_dump Archive]
    DUMP --> HASH[SHA256 Integrity Check]
    HASH --> RESTORE[Isolated Recovery Database]
    RESTORE --> CHECK[Row Counts and Data Checksums]

    RDS[(Amazon RDS)] --> SNAP[(Encrypted Snapshot)]
    SNAP --> TEMP[Temporary Private RDS Restore]
    SSM[Systems Manager] --> EC2[Recovery EC2]
    EC2 -->|Verified TLS| TEMP
    TEMP --> VALIDATE[Data and Permission Validation]
    VALIDATE --> CLEAN[Delete Temporary Resources]
    CLEAN --> RETAIN[Retain Original Snapshot]
```

Local PostgreSQL backup and restore were verified using
matching row counts and data checksums.

AWS snapshot recovery verified private connectivity,
TLS and database permissions.

Temporary recovery resources were deleted.
Full production failover, cross-region recovery and
production RTO and RPO guarantees were not established.

## 6. Architecture limitations

- Development environment, not production-certified.
- Eighteen infrastructure security findings remain open.
- Ten findings have development-only exceptions.
- Eight findings remain without approved exceptions.
- Production security approval has not been granted.
- Jenkins and NAT gateway provisioning were excluded.
- Domain and ACM integration were excluded.
- SonarQube remains local-only.
- Argo CD and the full monitoring stack were verified locally.
- Retained AWS storage resources may generate charges.
