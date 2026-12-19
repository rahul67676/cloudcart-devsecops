# CloudCart Kubernetes and Amazon EKS

## Implementation status

- Project: CloudCart DevSecOps
- Stage: 14 - Kubernetes and Amazon EKS
- Date: 2026-12-19
- Environment: Development
- AWS region: us-east-1
- Local Kubernetes implementation: Verified
- EKS Terraform implementation: Prepared and tested
- Live EKS provisioning: Not approved
- Production approval: Not granted

## Local Kubernetes architecture

CloudCart uses Kubernetes to orchestrate its frontend,
backend and PostgreSQL workloads.

| Component | Configuration |
|---|---|
| Frontend | Deployment with two replicas |
| Backend | Deployment with two replicas |
| PostgreSQL | StatefulSet with one replica |
| Persistent storage | 1 GiB persistent volume claim |
| Storage access mode | ReadWriteOnce |
| Storage class | standard |
| Previously verified running pods | Five |

Kubernetes Services provide stable workload connectivity.
The PostgreSQL StatefulSet and persistent storage support
database recovery without losing persisted application data.

## Local Kubernetes verification

The following practical exercises were completed:

- Frontend and backend deployment.
- PostgreSQL StatefulSet deployment.
- Rolling update verification.
- Deployment rollback.
- Backend pod self-healing.
- PostgreSQL pod recovery.
- Persistent volume and claim verification.
- Order and inventory data persistence.
- Browser-based checkout verification.

## Kubernetes source configuration

Kubernetes manifests are maintained under:

    infrastructure/kubernetes/

The manifests provide the source configuration for the
local Kubernetes deployment.

AWS-specific ingress, storage, networking and workload
identity requirements must be reviewed separately before
deploying these workloads to Amazon EKS.

## Amazon EKS Terraform module

Reusable module:

    infrastructure/terraform/modules/eks/

Development integration:

    infrastructure/terraform/environments/dev/eks.tf

The module defines an EKS cluster, a managed node group,
dedicated IAM roles, policy attachments and outputs.

## EKS configuration

| Component | Configuration |
|---|---|
| Cluster name | cloudcart-dev-eks |
| Region | us-east-1 |
| Authentication mode | API |
| Private API endpoint | Enabled |
| Public API endpoint | Enabled with mandatory CIDRs |
| Control plane logging | All five supported log types |
| Support policy | STANDARD |
| Worker instance type | t3.medium |
| Worker capacity type | ON_DEMAND |
| Worker AMI | AL2023_x86_64_STANDARD |
| Desired workers | 1 |
| Minimum workers | 1 |
| Maximum workers | 2 |
| Worker disk size | 20 GiB |
| Worker SSH access | Not configured |

The live Kubernetes version has not yet been selected.
Version 1.34 was used as a mock testing input only.

## Network architecture

The EKS module reuses the existing development VPC.

- Two availability zones.
- Two public subnets.
- Two private subnets.
- Internet gateway attached.
- Public subnet route to the internet gateway.
- Private subnet route tables have local routes.
- No NAT gateway detected during inspection.

The EKS control plane configuration references the
private subnets.

The managed node group configuration references the
public subnets.

Public subnet automatic public IPv4 assignment is disabled.

Worker connectivity must be resolved and verified before
live EKS provisioning. A public subnet route alone does
not guarantee worker internet connectivity.

## IAM configuration

The EKS cluster and worker nodes use dedicated IAM roles.

Cluster policy:

- AmazonEKSClusterPolicy

Worker policies:

- AmazonEKSWorkerNodePolicy
- AmazonEC2ContainerRegistryPullOnly
- AmazonEKS_CNI_Policy

The CNI policy is currently assigned to the worker role
as a development design.

A dedicated CNI workload identity and least-privilege
permissions require review before production deployment.

Cluster creator administrator access also requires review.

## Deployment safety controls

The development integration defaults to:

    enable_eks = false

Worker connectivity approval defaults to false.

Before enabling EKS, Terraform requires:

- Explicit worker connectivity approval.
- A selected Kubernetes version.
- Valid and restricted IPv4 API access CIDRs.

CIDR validation rejects invalid values and unrestricted
IPv4 /0 networks, including alternative /0 representations.

The readiness flag is a manual confirmation mechanism.
It does not independently verify AWS network connectivity.

## Terraform automated testing

Tests use mocked AWS providers and plan-only test runs.

| Test scope | Passed tests |
|---|---:|
| VPC module | 4 |
| RDS module | 5 |
| EKS module | 7 |
| Development RDS integration | 2 |
| Development EKS integration | 5 |
| Total | 23 |

EKS module tests cover:

- Secure cluster configuration.
- Managed node configuration.
- Required IAM policies.
- Rejection of unrestricted public access.
- Rejection of insufficient cluster subnets.
- Rejection of invalid node scaling.
- Rejection of empty public access CIDRs.

Development integration tests cover:

- EKS disabled by default.
- Explicit EKS enablement.
- Rejection of missing connectivity approval.
- Rejection of missing Kubernetes version.
- Rejection of unrestricted API access.

Six additional CIDR expression checks passed.

Terraform formatting and validation passed.

The GitHub Actions Terraform workflow was updated
to execute the expanded test suite.

Remote GitHub Actions execution remains pending.

## Infrastructure security assessment

Checkov scanned 39 Terraform source files.

| Metric | Result |
|---|---:|
| Passed checks | 103 |
| Failed checks | 18 |
| Skipped checks | 0 |
| Parsing errors | 0 |
| Known findings after approved baseline update | 18 |
| New findings after repeat scan | 0 |

Three EKS findings remain open:

- CKV_AWS_38: Public endpoint CIDR restriction.
- CKV_AWS_39: Public endpoint enabled.
- CKV_AWS_58: Explicit secrets encryption configuration.

Development exception CLOUDCART-SEC-003 was approved
by the project owner on 2026-12-19.

Review date: 2026-12-25.

The exception does not authorize production deployment
or live EKS provisioning.

The final positive Checkov regression test passed.

A simulated new finding was correctly rejected by the
negative regression test.

No Checkov policies were disabled.

The regression evaluator and infrastructure security
workflow remained unchanged.

All 18 actual findings remain open.

Eight findings have development-only exceptions.
Ten original findings remain unapproved.

The regression evaluator does not automatically enforce
exception scope or expiry.

## Mandatory live deployment readiness

Before provisioning Amazon EKS:

1. Confirm supported Kubernetes version.
2. Verify default encryption eligibility.
3. Resolve worker node connectivity.
4. Review approved public API CIDRs.
5. Review IAM and cluster administrator permissions.
6. Review CNI workload identity.
7. Configure appropriate log retention.
8. Review persistent storage and CSI requirements.
9. Estimate EKS, EC2, EBS and related AWS costs.
10. Obtain explicit project owner provisioning approval.

## Cost and resource safety

No live EKS cluster, worker nodes, NAT gateway or
customer-managed KMS key was created during this work.

No Terraform apply was performed.

The active remote Terraform state was not modified
during the EKS mock testing and security assessment.

The project retains its INR 500-1000 AWS spending target.

## Final status

Local Kubernetes implementation has been verified.

Amazon EKS Terraform configuration and local automated
tests have been completed.

Live EKS deployment, connectivity, encryption and
application migration verification remain pending.

Infrastructure security approval is incomplete.
Formal overall risk acceptance is not approved.
Production readiness is not approved.

## Final Day 16 Application Verification

Verification time: 2026-12-19 16:17:49 IST

| Verification | Result |
|---|---|
| Frontend lint | 0 errors, 1 generated coverage warning |
| Frontend automated tests | 23/23 passed |
| Frontend production build | Passed |
| Backend API tests | 28/28 passed |
| Backend concurrency tests | 1/1 passed |
| Terraform mock tests | 23/23 passed |
| Cumulative automated tests | 75/75 passed |
| Kubernetes base manifest validation | Passed |
| Kubernetes node readiness | Ready |
| Frontend replicas | 2/2 ready |
| Backend replicas | 2/2 ready |
| PostgreSQL replicas | 1/1 ready |
| Application pods | 5/5 ready |
| Container restarts | 0 |
| Persistent volume claim | Bound |
| Storage capacity | 1 GiB |
| Service EndpointSlices | Populated |

### Test database troubleshooting

The initial backend test execution failed because
the isolated PostgreSQL database was unavailable
on 127.0.0.1:5434.

A temporary PostgreSQL 17 container was created
using the existing Backend CI database configuration.

Schema, seed data and application permissions
were initialized successfully.

All backend API and concurrency tests passed.

The concurrency test confirmed that competing
orders did not oversell inventory.

The temporary test container was removed.
The existing test environment file was preserved.

No Kubernetes application data was modified
during test database recovery.

### Kubernetes storage and configuration notes

The persistent volume reclaim policy is Delete.

The StatefulSet returned configured during
client-side dry-run validation. No actual
resource mutation was performed.

GitHub Actions execution remains pending.
Live EKS provisioning remains unauthorized.
