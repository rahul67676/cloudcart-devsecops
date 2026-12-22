# CloudCart Monitoring and Observability

## 1. Implementation Summary

Implemented on Day 18, December 22, 2026.

Environment: Local Kind Kubernetes cluster.
Context: kind-cloudcart-local.
Application namespace: cloudcart-dev.
Monitoring namespace: monitoring.

Components:

- Prometheus
- Grafana
- Alertmanager
- Prometheus Operator
- Node Exporter
- kube-state-metrics
- ServiceMonitor
- PodMonitor
- PrometheusRule
- AlertmanagerConfig
- Custom alert webhook receiver

Helm chart: kube-prometheus-stack 96.9.1.
Prometheus version: 3.17.0.
Grafana version: 13.4.0.
Alertmanager version: 0.35.1.

## 2. Monitoring Architecture

The backend exposes application metrics at /metrics.

ServiceMonitor selects the backend Service using:

- app.kubernetes.io/part-of: cloudcart
- monitoring: cloudcart-backend

Prometheus scrapes backend metrics every 30 seconds.
Scrape timeout is 10 seconds.

Monitoring is restricted to cloudcart-dev to avoid
duplicate application metrics from other environments.

Grafana queries Prometheus and displays application
and infrastructure metrics.

Prometheus evaluates alert rules and sends firing
and resolved alerts to Alertmanager.

Alertmanager routes alerts to the local webhook
according to severity.

## 3. Configuration Files

infrastructure/monitoring/values-local.yaml
  Monitoring Helm configuration.

infrastructure/monitoring/chart-version.txt
  Monitoring chart version.

infrastructure/monitoring/servicemonitor.yaml
  Backend ServiceMonitor.

infrastructure/monitoring/prometheusrule.yaml
  Seven application alert rules.

infrastructure/monitoring/alertmanagerconfig.yaml
  Alert routing and webhook receivers.

infrastructure/monitoring/alert-webhook.yaml
  Local webhook Deployment, Service and ConfigMap.

infrastructure/monitoring/dashboards/cloudcart-overview.json
  Grafana application dashboard source.

infrastructure/monitoring/dashboard-configmap.yaml
  Grafana dashboard provisioning ConfigMap.

infrastructure/monitoring/examples/podmonitor.yaml
  Alternative PodMonitor example.

scripts/monitoring/validate.py
  Automated monitoring validation.

Do not recursively apply the monitoring directory.
The values file is Helm configuration, and the
PodMonitor is an alternative example.

## 4. Application Metrics

Backend instrumentation uses @prometheus-io/client.

Custom metrics:

- cloudcart_http_requests_total
- cloudcart_http_request_duration_seconds
- cloudcart_http_requests_in_flight

Default Node.js and process metrics are also exposed.

Metric types:

- Counter: Total requests.
- Histogram: Request duration distribution.
- Gauge: Requests currently being processed.

Health, readiness and metrics endpoints are excluded
from custom HTTP request instrumentation.

Route normalization limits metric label cardinality.

Backend image:
cloudcart-backend:day18-monitoring

The image is local and must be available on Kind nodes.

## 5. Grafana Dashboard

Dashboard: CloudCart Application Overview.

UID: cloudcart-application-overview.

Fourteen panels:

1. Healthy backend targets
2. Requests per second
3. HTTP 5xx error percentage
4. Average response duration
5. P95 response duration
6. P99 response duration
7. Request rate by status
8. P50/P95/P99 response duration
9. Process CPU usage
10. Resident memory
11. Node.js heap memory
12. In-flight requests
13. Prometheus scrape duration
14. Scraped samples

Dashboard refresh: 30 seconds.

The dashboard source and ConfigMap are checked
for consistency in CI.

## 6. Prometheus Alert Rules

Availability alerts:

- CloudCartBackendTargetDown
- CloudCartBackendTargetsMissing
- CloudCartBackendReplicasUnavailable

Performance alerts:

- CloudCartHighServerErrorRate
- CloudCartHighResponseLatency

Resource alerts:

- CloudCartHighCPUUsage
- CloudCartHighMemoryUsage

Development thresholds:

- HTTP 5xx error rate greater than 5 percent.
- P95 response duration greater than 500 ms.
- CPU usage greater than 80 percent of limit.
- Memory usage greater than 85 percent of limit.

Performance alerts require a minimum request volume.
These thresholds are illustrative development settings,
not production service-level objectives.

## 7. Alertmanager

Critical receiver:

- Group wait: 10 seconds.
- Group interval: 1 minute.
- Repeat interval: 5 minutes.

Warning receiver:

- Group wait: 30 seconds.
- Group interval: 2 minutes.
- Repeat interval: 15 minutes.

Both receivers send resolved notifications.

Verified locally:

- Pending and firing alert states.
- Critical and warning routing.
- Webhook firing and resolved notifications.
- Temporary alert silences.
- Temporary inhibition rules.
- Alert recovery.
- Missing scrape target detection and recovery.

Temporary test resources were removed after testing.

## 8. Monitoring Security

Implemented controls:

- ClusterIP monitoring Services.
- Grafana anonymous access disabled.
- Grafana administrator credentials stored in a Secret.
- Namespace-scoped Grafana sidecar RBAC.
- ConfigMap-only sidecar discovery.
- Grafana sidecars cannot read Secrets.
- Non-root monitoring containers.
- Read-only root filesystems.
- Privilege escalation disabled.

Grafana RBAC permissions were tested using
kubectl auth can-i.

No administrator password is stored in Git.

## 9. Persistent Storage

Monitoring storage:

- Prometheus: 5 GiB.
- Grafana: 1 GiB.
- Alertmanager: 1 GiB.

Prometheus retention: 3 days.
Prometheus retention size: 4 GB.
Alertmanager retention: 72 hours.

Storage is intended for local development.

## 10. Access Monitoring Services

Use separate terminals for these port-forward commands.

    kubectl --context kind-cloudcart-local -n monitoring port-forward svc/cloudcart-monitoring-grafana 3001:80

    kubectl --context kind-cloudcart-local -n monitoring port-forward svc/cloudcart-monitoring-kube-prometheus 9090:9090

    kubectl --context kind-cloudcart-local -n monitoring port-forward svc/cloudcart-monitoring-kube-alertmanager 9093:9093

Browser addresses:

- Grafana: http://localhost:3001
- Prometheus: http://localhost:9090
- Alertmanager: http://localhost:9093

## 11. Troubleshooting Runbook

Use the kind-cloudcart-local context for all commands.

### Monitoring pods are not ready

    kubectl -n monitoring get pods -o wide
    kubectl -n monitoring describe pod <pod-name>
    kubectl -n monitoring logs <pod-name> --all-containers
    kubectl -n monitoring get events --sort-by=.lastTimestamp

Check image availability, resources, probes and storage.

### Prometheus backend target is missing

    kubectl -n monitoring get servicemonitor
    kubectl -n cloudcart-dev get svc backend --show-labels
    kubectl -n cloudcart-dev get endpointslice -l kubernetes.io/service-name=backend

Check namespace selectors, Service labels, endpoints,
named ports and the /metrics endpoint.

### Grafana dashboard is missing

    kubectl -n monitoring get configmap -l grafana_dashboard=1
    kubectl -n monitoring get pods

Check the dashboard ConfigMap, sidecar logs,
dashboard provisioning and datasource UID.

### Grafana RBAC verification

    kubectl auth can-i list configmaps -n monitoring --as=system:serviceaccount:monitoring:cloudcart-monitoring-grafana

    kubectl auth can-i list secrets -n monitoring --as=system:serviceaccount:monitoring:cloudcart-monitoring-grafana

Expected: yes for ConfigMaps and no for Secrets.

### Alert is not firing

    kubectl -n monitoring get prometheusrule
    kubectl -n cloudcart-dev get alertmanagerconfig

Check Prometheus Rules and Alerts pages.
Verify expression results, rule health and duration.

### Webhook notification is missing

    kubectl -n monitoring logs deployment/cloudcart-alert-webhook --tail=50
    kubectl -n monitoring get svc cloudcart-alert-webhook

Check alert status, receiver matching, silences,
inhibition, grouping and webhook connectivity.

### Storage problems

    kubectl -n monitoring get pvc
    kubectl -n monitoring describe pvc <pvc-name>

Check PVC status, StorageClass and available capacity.

## 12. Useful PromQL Queries

    up

    up == 0

    up{namespace="cloudcart-dev",service="backend"}

    sum(rate(cloudcart_http_requests_total{namespace="cloudcart-dev"}[5m]))

    histogram_quantile(0.95,sum by(le)(rate(cloudcart_http_request_duration_seconds_bucket{namespace="cloudcart-dev"}[5m])))

    sum by(namespace)(rate(container_cpu_usage_seconds_total{container!=""}[5m]))

## 13. CI and DevSecOps Integration

Run monitoring validation locally:

    python scripts/monitoring/validate.py

Validation includes:

- Monitoring YAML parsing.
- Dashboard JSON and ConfigMap consistency.
- ServiceMonitor and Service label matching.
- Grafana security values.
- Seven alert definitions.
- Alertmanager receiver configuration.
- Promtool rule validation.
- Application Helm lint.

The reusable GitHub Actions validation workflow
runs the same monitoring validation script.

Negative tests confirmed rejection of:

- Dashboard mismatch.
- Anonymous Grafana access.
- Invalid PromQL.

Original configurations were restored after testing.

Gitleaks scans of monitoring files and scripts
reported no detected secrets.

Remote GitHub Actions verification is pending
at the time this document is written.

## 14. Verified Local Results

- 42 backend tests passed.
- 16 Prometheus scrape targets UP.
- 14 Grafana dashboard panels verified.
- 7 permanent application alert rules healthy.
- 10 Grafana RBAC permission checks passed.
- 3 monitoring negative tests passed.
- 11 monitoring containers ready.
- All three storefront health endpoints passed.

These results describe the Day 18 local verification,
not continuous production availability guarantees.

## 15. GitOps and Known Limitations

Base Kubernetes manifests and Helm defaults now
reference the Day 18 backend image.

Monitoring configuration is declarative and prepared
for Git version control.

The monitoring stack is currently installed using
Helm and kubectl. It is not managed by Argo CD.

Actual Helm and Argo CD application synchronization
of the new backend image remains pending.

Additional limitations:

- Local images are not portable production images.
- NetworkPolicy enforcement is not verified.
- Application metrics do not require authentication.
- Webhook uses internal HTTP without TLS or authentication.
- Webhook notification logs are not durable storage.
- Monitoring is single-cluster and not highly available.
- CPU throttling query returned no matching series.
- Nginx startup dependency resilience needs improvement.
- Local kube-proxy scraping is disabled.
- Alert thresholds require production tuning.
- CI YAML parsing is not full Kubernetes schema validation.
- Full production security and load testing remain pending.

No new AWS resources were created during Day 18
monitoring implementation.

## 16. Interview Summary

I implemented application and infrastructure monitoring
using Prometheus, Grafana and Alertmanager on Kubernetes.

I instrumented the Node.js backend with custom metrics,
configured ServiceMonitor and PodMonitor, created a
Grafana dashboard and implemented seven alert rules.

I tested alert firing, recovery, silences, inhibition
and severity-based webhook routing.

I improved Grafana RBAC security and integrated
monitoring validation into GitHub Actions using Python,
Promtool, Helm and Gitleaks.
