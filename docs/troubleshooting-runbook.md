# CloudCart Troubleshooting Runbook

## 1. Troubleshooting approach

1. Identify the affected service and symptoms.
2. Confirm the environment and recent changes.
3. Collect logs, metrics and resource status.
4. Identify the root cause.
5. Apply the smallest safe correction.
6. Verify application recovery.
7. Record the incident and preventive actions.

## 2. Linux disk and inode exhaustion

Symptoms: No space left on device or failed file creation.

```bash
df -h
df -i
du -xhd1 /var 2>/dev/null
```

Disk exhaustion means storage blocks are unavailable.
Inode exhaustion means new filesystem entries cannot
be created even when storage space is available.

Identify the affected filesystem and unnecessary files.
Remove only approved data after checking retention needs.

Both conditions were simulated using isolated filesystems.

## 3. CPU and memory troubleshooting

```bash
uptime
free -m
top
ps -eo pid,ppid,comm,%cpu,%mem --sort=-%cpu
```

Identify resource-intensive processes and their purpose.
Use graceful termination when authorized.

```bash
kill -TERM PID
```

Replace PID with the verified process ID.

The CPU exercise demonstrated process identification
and termination, not sustained system-wide CPU saturation.

## 4. Permission denied

```bash
id
ls -l
stat FILE
namei -l FILE
```

Check file ownership, group membership and permissions.

Grant only the required access.
Avoid using chmod 777 as a general solution.

## 5. Docker container failure

```bash
docker ps -a
docker logs --tail=100 CONTAINER
docker inspect --format '{{json .State}}' CONTAINER
docker stats --no-stream
```

Replace CONTAINER with the affected container name.

Check exit codes, application logs, restart counts
and the OOMKilled field.

Exit code 137 may indicate SIGKILL or memory exhaustion.
Confirm OOMKilled before identifying an OOM root cause.

Container startup failure, restart behavior and memory
exhaustion were verified in isolated exercises.

## 6. Docker Compose configuration failure

```bash
docker compose --env-file .env.compose config --quiet
docker compose --env-file .env.compose ps
docker compose --env-file .env.compose logs --tail=100
```

Check required environment variables without printing
or sharing their secret values.

The missing environment configuration issue was resolved
by explicitly supplying the correct environment file.

## 7. Nginx 504 Gateway Timeout

```bash
docker compose --env-file .env.compose logs --tail=100 frontend
docker compose --env-file .env.compose ps
curl -i http://localhost:8080/api/products
```

Check backend availability, upstream configuration,
DNS resolution and network connectivity.

A stopped backend produced a 504 response.
Restarting the backend restored application access.

## 8. Database unavailable

```bash
docker compose --env-file .env.compose ps
docker compose --env-file .env.compose logs --tail=100 db
docker exec cloudcart-db-1 pg_isready
```

Check database readiness, credentials, networking
and storage availability.

The backend readiness endpoint returned HTTP 503
during the database failure exercise and recovered
after database availability was restored.

## 9. Kubernetes pod failures

```bash
kubectl get pods -n cloudcart-dev
kubectl describe pod POD -n cloudcart-dev
kubectl logs POD -n cloudcart-dev
kubectl logs POD -n cloudcart-dev --previous
kubectl get events -n cloudcart-dev --sort-by=.lastTimestamp
```

Replace POD with the affected pod name.

Common causes:

- CrashLoopBackOff: repeated application startup failure.
- ImagePullBackOff: image retrieval failure.
- ErrImageNeverPull: required local image is unavailable.
- Pending: scheduling or storage constraints.
- OOMKilled: container memory exhaustion.

The startup failure exercise verified exit code 42,
a restart and a BackOff event. Previous container logs
were unavailable during that exercise.

## 10. Kubernetes Service connectivity

```bash
kubectl get svc -n cloudcart-dev
kubectl get pods -n cloudcart-dev --show-labels
kubectl get endpointslices -n cloudcart-dev
kubectl describe svc backend -n cloudcart-dev
```

Compare Service selectors with pod labels.
Verify target ports and ready endpoints.

An incorrect Service selector was simulated.
Correcting the selector restored endpoint discovery
and successful HTTP requests.

## 11. Helm upgrade failure

```bash
helm list -A
helm status cloudcart -n cloudcart-helm
helm history cloudcart -n cloudcart-helm
```

Inspect the failed revision and Kubernetes events.

Rollback to a verified working revision when approved.

Manual rollback and automatic rollback using atomic
upgrade behavior were verified in an isolated release.

## 12. Argo CD configuration drift

```bash
kubectl get application cloudcart-gitops -n argocd
kubectl describe application cloudcart-gitops -n argocd
kubectl get deployments -n cloudcart-gitops
```

Check the Git revision, desired configuration,
synchronization status and application health.

Automatic self-healing restored the expected
replica count after a manual scaling change.

## 13. CI/CD pipeline failure

Review the failed GitHub Actions job and step.

```bash
git status --short
git log -3 --oneline
git diff
```

Reproduce the failing check locally when possible.
Correct the issue and rerun the applicable checks.

A deliberate frontend lint failure was detected locally.
Removing the invalid code restored successful validation.

## 14. Terraform and IAM troubleshooting

```bash
terraform validate
terraform state list
terraform plan
aws sts get-caller-identity --profile cloudcart
```

Check the active identity, provider configuration,
resource state and required IAM permissions.

For AccessDenied errors, identify the exact denied
action and resource before modifying permissions.

Do not grant unrestricted administrator access
as a routine troubleshooting solution.

## 15. Security exception expiry

```bash
python scripts/security/validate-exceptions.py infrastructure/terraform/checkov-baseline.json
```

Review the approval metadata, environment scope,
review date and documented justification.

Expired exceptions must fail validation.
Renewal requires an explicit review and approval.

Four development exceptions were renewed until
March 24, 2027. Production approval remains denied.

## 16. Backup and recovery

Use backup-disaster-recovery.md for verified backup
and recovery procedures.

Verify backup integrity before restoring.
Restore into an isolated environment first.
Compare expected records and database permissions.

Do not overwrite the original database during
a routine recovery test.

## 17. Incident closure

Confirm service health, application functionality,
data integrity where applicable and monitoring status.

Record the root cause, correction, verification
evidence, limitations and preventive actions.
