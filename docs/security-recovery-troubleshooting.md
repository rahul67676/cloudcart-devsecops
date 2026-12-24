# CloudCart Security, Recovery and Troubleshooting

## Overview

Date: December 24, 2026

Environment: Local Kubernetes, Docker Compose and AWS development.

This document records verified security improvements,
backup and recovery exercises, troubleshooting scenarios,
integration tests and AWS resource cleanup.

## 1. Infrastructure Security Remediation

The Checkov baseline was reduced from 20 to 18 open findings.

Resolved findings:

- CKV2_AWS_61: S3 lifecycle configuration.
- CKV_AWS_260: Unrestricted ALB HTTP ingress.

Additional security improvements:

- HTTPS-only Terraform state bucket policy.
- Noncurrent S3 object version retention of 90 days.
- Incomplete multipart upload cleanup after seven days.
- Removal of unrestricted HTTP port 80 ingress.
- Terraform mock tests for security group configuration.
- Successful infrastructure deployment and no-change plans.

Checkov verification:

- Passed checks: 103.
- Remaining failed checks: 18.
- New unexpected findings: 0.
- Development exception-covered findings: 10.
- Findings without approved exceptions: 8.

The regression gate successfully rejected a simulated
reintroduced security finding.

Production security approval has not been granted.

## 2. Security Exception Management

Four development-only security exceptions were validated.

Review date: December 25, 2026.

The automated validator was integrated into the
infrastructure security GitHub Actions workflow.

Verification:

- December 24: All four exception records passed.
- December 26 simulation: All four records rejected.

Expired exceptions must be reviewed rather than
automatically extended.

Metadata validation does not provide production approval.

## 3. IAM Least-Privilege Remediation

Temporary S3 security management permissions were
reduced after infrastructure remediation.

CloudCartTerraformStateSecurityPolicy:

- Previous default version: v1.
- New default version: v2.
- GetBucketPolicy: allowed.
- GetLifecycleConfiguration: allowed.
- PutBucketPolicy: implicitDeny.
- DeleteBucketPolicy: implicitDeny.
- PutLifecycleConfiguration: implicitDeny.

All five IAM simulator checks passed.

The unused CloudCartRDSSecretAccessPolicy was deleted
after verifying zero attachments and boundary usage.

The previous S3 policy version remains non-default.

The IAM simulator was used instead of attempting
destructive S3 API operations.

## 4. PostgreSQL Backup and Restore

A custom-format PostgreSQL backup was created from
the Docker Compose database.

Verified source data:

- Products: 4.
- Orders: 3.
- Product stocks: 18, 49, 99 and 75.

Recovery procedure:

1. Create a custom-format backup using pg_dump.
2. Generate and verify a SHA-256 backup checksum.
3. Start an isolated PostgreSQL recovery container.
4. Restore using pg_restore with error handling.
5. Compare product and order counts.
6. Compare ordered table data checksums.
7. Remove the temporary recovery container and volume.

Results:

- Backup checksum verified.
- Product data checksum matched.
- Order data checksum matched.
- Observed backup duration: approximately two seconds.
- Observed recovery duration: approximately 11 seconds,
  including recovery container startup.

The backup is retained outside the Git repository.

Database ownership, complete role restoration,
WAL recovery and point-in-time recovery were not tested.

These timings are lab observations, not production
RTO or RPO guarantees.

## 5. AWS RDS Disaster Recovery

The encrypted final RDS snapshot was restored into
a temporary private PostgreSQL RDS instance.

Recovery infrastructure:

- RDS PostgreSQL 17.12.
- db.t4g.micro instance class.
- Encrypted 20 GiB storage.
- Private database connectivity.
- Temporary EC2 t3.micro validation instance.
- AWS Systems Manager access.
- No inbound SSH access.
- No NAT gateway.

Validation results:

- Database connectivity successful.
- TLS certificate verification successful.
- TLS version: TLSv1.3.
- Unencrypted connection rejected.
- Products: 4.
- Orders: 0.
- Product stocks: 20, 50, 100 and 75.
- Application database role permissions verified.
- Elevated database privileges absent.
- Unauthorized product deletion permission absent.

Observed provisioning-to-verification interval:
approximately 10 minutes and 43 seconds.

Temporary RDS, EC2, security groups, subnet group,
IAM role and instance profile were removed.

The original encrypted final snapshot remains available.

Limitations:

- Original AWS table checksums were not captured.
- Complete production application failover was not tested.
- Application role password authentication was not tested
  during this recovery drill.
- Production RTO and RPO are not guaranteed.

## 6. Linux Troubleshooting Exercises

The following controlled exercises were completed.

| Scenario | Diagnostic commands | Recovery |
|---|---|---|
| Disk space exhaustion | df -h, du | Remove temporary test data |
| Inode exhaustion | df -i | Remove temporary small files |
| CPU-intensive process | ps, top | Terminate test process |
| File permission failure | ls -l, id | Correct file permissions |
| Process failure | ps, exit status | Identify failure and recover |

Disk and inode exhaustion were simulated using
isolated temporary filesystems.

The CPU exercise identified and terminated a
CPU-intensive process, but did not demonstrate
full system CPU saturation.

## 7. Docker Troubleshooting Exercises

| Scenario | Diagnostic method | Verified result |
|---|---|---|
| Container startup failure | docker logs, docker inspect | Exit code 42 identified |
| Restart policy | docker inspect, docker logs | Two automatic restarts |
| Memory limit exceeded | docker inspect | OOMKilled true, exit 137 |
| Container DNS | Internal hostname lookup | Database resolved |
| Database connectivity | TCP port verification | Port 5432 accessible |
| Backend unavailable | Nginx health and logs | HTTP 504 reproduced |
| Database unavailable | Backend readiness endpoint | HTTP 503 reproduced |

Backend and database services were recovered.

Product API data matched before and after testing.

All three original Docker Compose containers
were healthy after recovery.

Temporary test containers were removed.

Anonymous Docker volumes may remain from temporary
PostgreSQL-based troubleshooting containers.
Unknown volumes were not deleted to avoid data loss.

## 8. Kubernetes Troubleshooting Exercises

| Scenario | Diagnostic method | Recovery |
|---|---|---|
| Incorrect container image | kubectl describe pod | Valid image configuration |
| Excessive CPU request | Pod scheduling events | Valid resource requests |
| Application startup failure | Container status and events | Healthy application configuration |
| Incorrect service selector | EndpointSlices | Correct service selector |
| Deleted application pod | Deployment status | Automatic pod replacement |
| Incorrect service DNS name | kubectl get svc | Correct service hostname |

The startup failure exercise confirmed exit code 42,
restart behavior and BackOff events.

Previous container logs were unavailable during
that exercise.

The incorrect service selector produced no endpoints.
Correcting the selector restored application access.

Deleting a healthy application pod triggered
automatic replacement and restored two ready replicas.

Temporary Kubernetes troubleshooting namespaces
were removed.

## 9. Helm Recovery

A temporary Helm release was used for recovery testing.

| Revision | Operation | Final status |
|---|---|---|
| 1 | Initial installation | Superseded |
| 2 | Incorrect image upgrade | Failed |
| 3 | Manual rollback to revision 1 | Superseded |
| 4 | Failed atomic upgrade | Failed |
| 5 | Automatic rollback to revision 3 | Deployed |

Manual rollback restored HTTP 200 application access.

Automatic rollback was verified using --atomic.

The temporary Helm release and namespace were removed.

The original CloudCart Helm release remained
deployed at revision 8.

## 10. Kubernetes Persistent Storage Recovery

The Helm PostgreSQL StatefulSet pod was deleted
and automatically recreated.

Before and after verification:

- Products: 4.
- Orders: 0.
- Product table checksum: unchanged.
- Order table checksum: unchanged.
- PVC capacity: 1 GiB.
- PVC status: Bound.
- Persistent volume binding: unchanged.

This exercise verified product persistence and
the empty orders table across pod replacement.

The persistent volume was not deleted.

## 11. CI/CD Quality Gate Troubleshooting

The frontend ESLint quality gate was tested locally.

An intentional undefined JavaScript variable
caused lint validation to fail.

After correcting the variable:

- ESLint passed.
- Frontend build passed.
- 52 modules were transformed.
- Observed build duration: 796 milliseconds.
- Temporary failure file was removed.

A non-blocking warning from a generated coverage
report remains a minor configuration improvement.

No intentionally broken code was pushed during
this exercise.

Remote CI failure and recovery exercises were
performed earlier in the project.

## 12. Argo CD Configuration Drift

Initial application status:

- Synced.
- Healthy.
- Automated synchronization enabled.
- Self-healing enabled.
- Frontend replicas: 1.

The frontend was manually scaled to two replicas.

Argo CD detected the configuration drift and
initiated an automated synchronization.

Observed event sequence:

1. Synced to OutOfSync.
2. Healthy to Progressing.
3. Automated partial synchronization succeeded.
4. OutOfSync to Synced.
5. Progressing to Healthy.

The original replica count of one was restored.

The recorded synchronization operation took
approximately two seconds.

No Git configuration change was required.

## 13. Application Integration Verification

| Environment | Backend replicas | Product API | Database |
|---|---|---|---|
| Docker Compose | 1 | Passed | Available |
| Kubernetes development | 2 | HTTP 200 | UP |
| Helm | 2 | HTTP 200 | UP |
| Argo CD | 1 | HTTP 200 | UP |

All five Kubernetes backend replicas passed
readiness and metrics endpoint checks.

All three Kubernetes environments returned
four products through their frontend services.

Temporary local GitOps port forwarding was
verified and stopped after testing.

## 14. Monitoring Integration

Monitoring verification:

- Prometheus targets: 16 of 16 UP.
- CloudCart alert rules: 7 of 7 healthy.
- CloudCart alert rules firing: 0.
- Monitoring pods: 7 of 7 running.
- Monitoring containers: 11 of 11 ready.
- Monitoring persistent volume claims: 3 Bound.
- Alertmanager version: 0.35.1.
- Grafana version: 13.4.0.
- Grafana database: OK.

Prometheus successfully returned CloudCart
application metric data.

Two backend scrape targets were present.

Direct metrics endpoint checks passed on all
five backend replicas, but Prometheus was not
verified as scraping all five replicas.

## 15. AWS Resource Cleanup

The following resources were absent during the
final audit in us-east-1:

- Active EC2 instances.
- EBS volumes.
- EKS clusters.
- RDS instances.
- NAT gateways.
- Load balancers.
- Target groups.
- Elastic IP addresses.
- Retained automated RDS backups.
- Listed RDS managed secrets.

No Route 53 hosted zones remained.

Intentionally retained resources:

- Encrypted final RDS snapshot.
- Two ECR repositories.
- Terraform state bucket.
- VPC infrastructure.
- CloudWatch alarm and SNS topic.
- CloudWatch log groups.

Both CloudCart application and RDS log groups
have three-day retention.

ECR repository inventory:

- Backend: 12 image entries.
- Frontend: 12 image entries.
- Combined reported image sizes: 905361724 bytes.

Reported image sizes are not necessarily equal
to actual billable storage.

## 16. Cost Verification

Reported AWS month-to-date cost on December 24:
USD 0.46.

Project budget: INR 500 to INR 1000.

The reported amount is not the final invoice.
AWS billing updates may be delayed.

Retained snapshots, container images, S3 storage
and monitoring resources may generate charges.

Manual billing monitoring remains in use.

## 17. Remaining Limitations

- 18 infrastructure security findings remain open.
- Production security approval has not been granted.
- Four development exceptions require review.
- Production high availability and full disaster
  recovery objectives have not been validated.
- Domain registration and ACM integration were skipped.
- No production HTTPS application endpoint was deployed.
- AWS recovery did not include complete application failover.
- No new production readiness claims are made.
- Final GitHub Actions verification is a separate
  closure checkpoint.

## Conclusion

Controlled development security, recovery and
troubleshooting exercises were completed.

The application, Kubernetes workloads, Helm,
Argo CD and monitoring stack were verified.

Temporary AWS compute and database infrastructure
was removed, while required recovery evidence
and project resources were retained.
