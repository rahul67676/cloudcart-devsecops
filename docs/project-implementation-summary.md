# CloudCart Implementation Summary

## 1. Project objective

Demonstrate practical AWS DevOps and DevSecOps skills
through a three-tier application and its delivery lifecycle.

## 2. Implementation coverage

| Area | Implementation | Status |
|---|---|---|
| Application | React, Express and PostgreSQL | Verified |
| Source control | Git, GitHub and pull requests | Verified |
| Containers | Docker and Docker Compose | Verified |
| Linux administration | Linux operational exercises | Verified labs |
| Automation | Bash, Python and Ansible | Verified labs |
| Infrastructure | Modular Terraform | Verified |
| CI/CD | GitHub Actions | Verified |
| Static analysis | SonarQube | Verified locally |
| Security | Gitleaks, Trivy and npm audit | Verified |
| Software inventory | CycloneDX SBOM | Verified |
| IaC security | Checkov and TFLint | Verified |
| AWS authentication | IAM and GitHub OIDC | Verified |
| AWS networking | VPC and security groups | Verified |
| Registry | Amazon ECR | Verified |
| AWS deployment | EKS, RDS and ALB | Previously verified |
| Orchestration | Kubernetes | Verified |
| Release management | Helm | Verified |
| GitOps | Argo CD | Verified locally |
| Monitoring | Prometheus and Grafana | Verified locally |
| Alerting | Alertmanager | Verified locally |
| AWS observability | CloudWatch and SNS | Verified test signals |
| Recovery | PostgreSQL and RDS restore | Verified drills |
| Troubleshooting | Controlled failure exercises | Verified |

Not all Linux, Bash and Ansible lab artifacts are tracked
in this repository.

## 3. Selected verified implementation results

The following results are recorded historical checkpoints,
not a fresh execution of every test.

| Metric | Recorded result |
|---|---|
| SonarQube quality gate | Passed |
| SonarQube new code coverage | 94.6 percent |
| SonarQube overall coverage | 44.9 percent |
| Terraform tests | 27 passed at AWS deployment checkpoint |
| Monitoring targets | 16 of 16 UP at Day 20 checkpoint |
| Custom monitoring rules | 7 healthy at Day 20 checkpoint |
| Grafana dashboard panels | 14 recorded |
| Local storefront catalog | 4 products |
| Day 20 main CI | 9 workflows passed |
| Local database recovery | Matching counts and checksums |
| AWS snapshot recovery | Database and TLS checks passed |
| Security findings resolved | 2 |
| Security findings remaining | 18 |

The SonarQube results are from December 17, 2026.
Hosted SonarQube integration remains outstanding.

## 4. Security approval status

Four development-only exceptions cover ten findings.
Eight findings remain without approved exceptions.

The exception review date is March 24, 2027.

The metadata validator checks approval scope and expiry.
The regression evaluator detects new infrastructure findings.

Neither check establishes production security approval.

## 5. AWS cost management

The project used temporary AWS development infrastructure.

EKS, worker nodes, ALB and RDS were removed after
deployment verification and recovery exercises.

No NAT gateway was provisioned.

The encrypted RDS snapshot, Terraform state and ECR
repositories were retained.

Other retained networking, IAM and monitoring resources
are documented in the AWS cleanup evidence.

Retained resources may generate charges.

The last reported month-to-date AWS cost on December 24
was USD 0.46. This is not a final invoice.

## 6. Agreed exclusions

- Jenkins implementation.
- NAT gateway provisioning.
- Domain and ACM integration.
- Production certification.

## 7. Outstanding improvements

- Remediate remaining infrastructure security findings.
- Integrate SonarQube with hosted CI.
- Enforce repository branch protection.
- Implement continuous AWS application telemetry.
- Validate production-scale availability and recovery.
- Improve production encryption and audit controls.
- Verify outstanding dependency updates.

## 8. Recovery limitations

The local PostgreSQL recovery exercise verified data
checksums and row counts.

The AWS RDS recovery exercise verified restored data,
private connectivity, TLS and selected database privileges.

Full application failover and production RTO and RPO
guarantees were not established.

## 9. Documentation index

See the repository README for architecture diagrams,
deployment procedures, troubleshooting runbooks,
security records and detailed implementation evidence.

## 10. Conclusion

CloudCart demonstrates practical implementation across
application delivery, cloud infrastructure, automation,
security, monitoring and disaster recovery.

It is a development portfolio project with documented
limitations and remaining production improvements.
