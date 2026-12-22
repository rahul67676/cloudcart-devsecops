# CloudCart Monitoring Examples

The PodMonitor manifest demonstrates direct Kubernetes pod discovery.

The permanent CloudCart monitoring configuration uses:

../servicemonitor.yaml

Do not deploy both monitors for the same backend endpoints simultaneously.

Doing so can create duplicate scrape targets and cause incorrectly
aggregated application metrics.

For a controlled PodMonitor demonstration:

1. Remove the CloudCart ServiceMonitor.
2. Wait for its scrape targets to disappear.
3. Apply the PodMonitor example.
4. Verify both backend targets are healthy.
5. Remove the PodMonitor after testing.
6. Restore the ServiceMonitor and verify target health.

Switching monitoring methods may temporarily interrupt metric collection
and create time series with different target labels.

The examples directory must not be included in automatic recursive
monitoring deployments.
