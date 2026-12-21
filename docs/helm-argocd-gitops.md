# CloudCart Helm and Argo CD GitOps

## Overview

CloudCart uses Helm to package Kubernetes resources
and Argo CD to reconcile application configuration
with the desired state stored in GitHub.

Implementation date: December 21, 2026.

This implementation targets the local Kind cluster.
Live Amazon EKS deployment remains pending.

## Local Deployment Architecture

| Namespace | Management | Frontend | Backend | Database |
|---|---|---:|---:|---:|
| cloudcart-dev | kubectl | 2 | 2 | 1 |
| cloudcart-helm | Helm | 2 | 2 | 1 |
| cloudcart-gitops | Argo CD | 1 | 1 | 1 |

Each application namespace has an independent
PostgreSQL database, Secret and 1 Gi persistent volume.

Argo CD components run in the argocd namespace.

## Local Access

| Endpoint | Purpose |
|---|---|
| http://localhost:8080 | Docker Compose storefront |
| http://localhost:8081 | Helm storefront via port-forward |
| http://localhost:8082 | GitOps storefront via port-forward |
| https://localhost:8443 | Argo CD dashboard via port-forward |

Port forwarding is restricted to the loopback address.
The corresponding forwarding process must be running.

## Helm Implementation

Helm chart location:

    infrastructure/helm/cloudcart

Chart version: 0.1.1
Application version: 1.3.0

The chart packages:

- Frontend Deployment and Service.
- Backend Deployment, Service and ConfigMap.
- PostgreSQL StatefulSet.
- Database configuration and initialization ConfigMaps.
- Database ClusterIP and headless Services.
- Helm smoke-test hook.
- Environment-specific values and reusable helpers.

Database credentials are supplied through an existing
Kubernetes Secret and are not rendered by the chart.

The chart uses fixed application resource names.
Independent releases therefore use separate namespaces.

## Helm Environment Configuration

The default values define two frontend replicas,
two backend replicas and one PostgreSQL replica.

Final development overrides define one frontend
replica, one backend replica and 1 Gi database storage.

Production example values use immutable ECR image
references and higher application replica counts.

Production values are illustrative and have not been
validated through a live EKS deployment.

Local images use imagePullPolicy Never because images
are imported directly into the Kind node.

## Helm Validation

    helm lint infrastructure/helm/cloudcart --strict

    helm lint infrastructure/helm/cloudcart \
      -f infrastructure/helm/cloudcart/values-dev.yaml \
      --strict

    helm lint infrastructure/helm/cloudcart \
      -f infrastructure/helm/cloudcart/values-prod.yaml \
      --strict

    helm template cloudcart infrastructure/helm/cloudcart \
      -f infrastructure/helm/cloudcart/values-dev.yaml

Helm lint, template rendering and Kubernetes dry-run
validation were performed during implementation.

## Helm Installation

Prerequisites:

- Local Kind cluster available.
- Required application and PostgreSQL images imported.
- Destination namespace created.
- External database Secret configured securely.

    helm upgrade --install cloudcart \
      infrastructure/helm/cloudcart \
      --namespace cloudcart-helm \
      --kube-context kind-cloudcart-local \
      --atomic --timeout 5m

## Helm Release Management

    helm list -n cloudcart-helm \
      --kube-context kind-cloudcart-local

    helm history cloudcart -n cloudcart-helm \
      --kube-context kind-cloudcart-local

    helm status cloudcart -n cloudcart-helm \
      --kube-context kind-cloudcart-local

The practical upgrade increased frontend and backend
replicas from two to three.

Rollback restored both Deployments to two replicas.

Database pod identity and persistent volume identity
were preserved during the upgrade and rollback.

The rollback tested configuration changes, not database
schema rollback or application image-version rollback.

## Helm Smoke Testing

    helm test cloudcart -n cloudcart-helm \
      --kube-context kind-cloudcart-local \
      --logs

The smoke test verified eleven HTTP endpoints:

- Backend health endpoint.
- Backend readiness endpoint.
- Backend product API.
- Frontend Nginx health endpoint.
- Frontend homepage.
- Frontend API proxy.
- Five product image assets.

All eleven checks passed.

The smoke-test container uses a non-root user,
restricted capabilities and no service account token.

A successful completed test pod is expected to show
Completed rather than Running.

## Argo CD Installation

Argo CD version used: v3.6.6.

The standard non-HA installation was deployed
into the argocd namespace.

Application, AppProject and ApplicationSet CRDs
were verified.

Seven Argo CD infrastructure pods were initially
verified as Running.

Dashboard access:

    kubectl --context kind-cloudcart-local \
      -n argocd port-forward \
      --address 127.0.0.1 svc/argocd-server 8443:443

The local dashboard uses a self-signed certificate.
Production deployments require trusted TLS.

## Repository Authentication

The private GitHub repository is connected through
read-only repository credentials.

Repository credentials are stored in an Argo CD
Kubernetes Secret and scoped to the cloudcart project.

Credential values must never be committed to Git,
included in documentation or printed in terminal logs.

## Declarative GitOps Configuration

Application:

    infrastructure/gitops/cloudcart-application.yaml

AppProject:

    infrastructure/gitops/cloudcart-project.yaml

The Application uses the Helm chart as its source
and values-dev.yaml for environment overrides.

The destination is the cloudcart-gitops namespace.

The feature branch was used for implementation and
testing. The committed Application targets main.
Apply it only after the pull request has been merged.

Bootstrap order:

1. Install Argo CD.
2. Create the destination namespace.
3. Configure the external database Secret.
4. Create the restricted AppProject.
5. Register project-scoped repository credentials.
6. Apply the Application configuration.

Argo CD renders Helm templates but does not create
a traditional Helm release for this Application.

## Manual Synchronization

The initial synchronization deployed ten managed
Kubernetes resources.

All three initial application pods became healthy.

All eleven HTTP checks passed.

Eight browser functional checks were confirmed,
including product search, cart and demo checkout.

Initial deployed revision:

    362150f0fffbef410aa87db7506d26d8f7d4f5c4

## Automated Synchronization

The development frontend replica count was changed
from one to two through Git.

Argo CD detected the new revision and synchronized
the change without manual synchronization.

Verified automated revision:

    d4f9050be0085ab94528d4c31784c90e7f88b2d4

The synchronization initiator was automated and
the operation completed successfully.

The database pod and persistent volume were unchanged.

## Configuration Drift and Self-Healing

The Git desired frontend replica count was two.

The live Deployment was manually scaled to three
while self-healing was disabled.

Argo CD detected the drift and reported OutOfSync.

After self-healing was enabled, Argo CD automatically
restored the frontend replica count to two.

The correction occurred at the same Git revision,
without requiring another Git commit.

Final synchronization policy:

    automated:
      enabled: true
      prune: false
      selfHeal: true

Automatic pruning remains disabled intentionally.

## AppProject Security

The dedicated cloudcart AppProject restricts:

- Source repository to cloudcart-devsecops.
- Destination cluster to the local Kubernetes API.
- Destination namespace to cloudcart-gitops.
- Managed namespaced resources to four types.
- Cluster-scoped managed resources through an empty whitelist.

Allowed namespaced resource types:

- ConfigMap
- Service
- Deployment
- StatefulSet

Database Secrets are provisioned separately.

The StatefulSet controller creates its own PVC.

Namespace creation is handled outside the Application.

## Negative Security Testing

An Application targeting an unauthorized namespace
was rejected with InvalidSpecError.

An Application referencing an unauthorized repository
was rejected with InvalidSpecError.

The unauthorized namespace was not created.

Temporary security test Applications were removed.

The resource whitelist was inspected and verified.

Actual synchronization of forbidden resource types
was not attempted.

The authorized CloudCart Application remained
Synced and Healthy after the security tests.

Anonymous access was verified as disabled.

The initial administrator password was changed,
as confirmed by the project operator.

## GitOps Storefront Access

    kubectl --context kind-cloudcart-local \
      -n cloudcart-gitops port-forward \
      --address 127.0.0.1 svc/frontend 8082:80

Open http://localhost:8082 in the browser.

## Troubleshooting

### Kind Image Import Failure

The initial multi-platform image import failed
because a required content digest was unavailable.

Recovery used a linux/amd64 Docker image archive
and a platform-specific containerd import.

The precise cause of the missing digest was not
independently established.

The cluster and existing database were preserved.

### GitOps Repository Access Failure

Check repository credentials, project association,
repository URL and repository-server logs.

    kubectl --context kind-cloudcart-local \
      -n argocd logs deployment/argocd-repo-server \
      --tail=100

### Application Synchronization Failure

    kubectl --context kind-cloudcart-local \
      -n argocd describe application cloudcart-gitops

    kubectl --context kind-cloudcart-local \
      -n argocd logs statefulset/argocd-application-controller \
      --tail=100

### Pod Scheduling or Readiness Failure

    kubectl --context kind-cloudcart-local \
      -n cloudcart-gitops get pods

    kubectl --context kind-cloudcart-local \
      -n cloudcart-gitops get events \
      --sort-by=.metadata.creationTimestamp

### Security Test Validation Failure

The unauthorized destination was correctly rejected,
but the initial Bash grep pattern did not match the
actual Argo CD error wording.

The cleanup trap removed temporary Applications.

The remaining tests were resumed using structured
Application conditions and improved validation.

## Production Limitations

- Live EKS deployment has not been performed.
- Live RDS deployment remains pending.
- Local Kind storage is not production storage.
- PostgreSQL currently uses a single replica.
- Argo CD is running in non-HA mode.
- Production TLS and SSO are not configured.
- Full production RBAC and network isolation remain pending.
- External secret management and encryption-at-rest
  controls require further implementation.
- Automatic pruning is intentionally disabled.
- Resource-type restrictions were inspected but
  forbidden-resource synchronization was not tested.
- Continuous availability under load was not measured.
- Remote CI and main-branch migration require final verification.

No additional AWS infrastructure was provisioned
during the local Helm and Argo CD implementation.
Existing AWS resource charges are separate.

## Final Configuration Closure

The development frontend replica count is restored
to one after the scaling and self-healing experiments.

The live Application continues tracking the feature
branch until main-branch migration is performed.

Final remote CI and main-branch synchronization
verification are pending at the time of this commit.
