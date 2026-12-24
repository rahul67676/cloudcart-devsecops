# CloudCart Deployment Runbook

## 1. Purpose

This runbook describes application deployment, validation,
rollback and cleanup procedures for CloudCart.

Commands are intended for the documented development
environment. Review environment-specific settings before use.

## 2. Prerequisites

- Git and Git Bash.
- Docker Desktop and Docker Compose.
- Node.js and npm.
- AWS CLI and Terraform for AWS operations.
- kubectl, kind and Helm for Kubernetes.
- Valid environment configuration and credentials.

Never commit environment secrets or Terraform state files.

## 3. Repository verification

```bash
git status --short
git branch --show-current
git log -1 --oneline
git fetch origin
```

Confirm the intended branch and review local changes
before updating or deploying the application.

## 4. Docker Compose deployment

Configure the required values using .env.compose.example
as a reference. Preserve existing secret values.

```bash
docker compose --env-file .env.compose config --quiet
docker compose --env-file .env.compose up -d --build
docker compose --env-file .env.compose ps
curl -fsS http://localhost:8080/nginx-health
curl -fsS http://localhost:8080/api/products
```

Expected results:

- Frontend, backend and database are healthy.
- Nginx health endpoint responds successfully.
- Product API returns application data.

Inspect logs if any service fails.

```bash
docker compose --env-file .env.compose logs --tail=100
```

Do not remove database volumes during routine shutdown.

```bash
docker compose --env-file .env.compose stop
```

## 5. Local Kubernetes verification

```bash
kubectl config current-context
kubectl get nodes
kubectl get namespaces
kubectl get pods -n cloudcart-dev
kubectl get deployments -n cloudcart-dev
kubectl get svc -n cloudcart-dev
kubectl get pvc -n cloudcart-dev
```

Confirm the intended Kubernetes context before making changes.

Refer to kubernetes-eks.md and helm-argocd-gitops.md
for the tested deployment configuration.

## 6. Helm release management

```bash
helm lint infrastructure/helm/cloudcart
helm list -A
helm status cloudcart -n cloudcart-helm
helm history cloudcart -n cloudcart-helm
```

Before upgrading, confirm the image tags, values,
database settings and current release revision.

Use the documented environment-specific values
and verify that required secrets already exist.

For rollback, replace REVISION with a known-good revision.

```bash
helm rollback cloudcart REVISION -n cloudcart-helm --wait
```

Helm rollback does not automatically reverse database
schema changes or recover deleted persistent data.

## 7. GitOps deployment verification

```bash
kubectl get applications -n argocd
kubectl get application cloudcart-gitops -n argocd
kubectl get pods -n cloudcart-gitops
kubectl get svc -n cloudcart-gitops
```

Expected Argo CD status:

- Sync: Synced.
- Health: Healthy.

Update desired application configuration through Git.
Avoid permanent manual changes to Git-managed resources.

## 8. AWS infrastructure preparation

The previous AWS deployment was removed after testing.
These commands are preparation and validation commands,
not authorization to provision new infrastructure.

```bash
aws sts get-caller-identity --profile cloudcart
cd infrastructure/terraform/environments/dev
terraform init
terraform fmt -check -recursive
terraform validate
terraform state list
terraform plan
```

Confirm the AWS account, region and intended environment.

Review all planned additions, changes and deletions.
Confirm security exception validity and cost implications.

EKS and RDS must remain disabled unless a new deployment
has been explicitly approved.

Follow aws-deployment.md and aws-rds.md for the recorded
deployment procedures and required IAM configuration.

## 9. AWS deployment verification

The following commands inspect existing resources.
They do not create new resources.

```bash
aws eks list-clusters --profile cloudcart --region us-east-1
aws rds describe-db-instances --profile cloudcart --region us-east-1
aws ecr describe-repositories --profile cloudcart --region us-east-1
aws elbv2 describe-load-balancers --profile cloudcart --region us-east-1
```

When an approved deployment is active, verify node readiness,
pod health, database connectivity and load balancer targets.

## 10. Monitoring verification

```bash
kubectl get pods -n monitoring
kubectl get pvc -n monitoring
kubectl get servicemonitors -n monitoring
kubectl get prometheusrules -n monitoring
```

Verify Prometheus target health, Grafana dashboards,
alerting rules and Alertmanager readiness.

CloudWatch and SNS were tested separately with
synthetic metrics and email notifications.

## 11. Deployment acceptance checklist

- Application tests passed.
- Required security checks reviewed.
- Container images available.
- Application health endpoints respond.
- Database connectivity verified.
- Expected product data available.
- Monitoring and alerting checked.
- Rollback procedure understood.
- Resource costs reviewed.

## 12. Cleanup and cost control

Use the documented cleanup procedure after AWS testing.

Verify removal of temporary EKS clusters, node groups,
EC2 instances, EBS volumes, ALBs and RDS instances.

Preserve approved recovery snapshots and Terraform state.

Do not execute an unrestricted Terraform destroy,
Docker volume prune or Kubernetes namespace deletion.

Retained ECR images, S3 objects, snapshots and monitoring
resources may continue to generate charges.

Review the AWS billing dashboard manually.
