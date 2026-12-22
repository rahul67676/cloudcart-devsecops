import json
import subprocess
from pathlib import Path

import yaml

ROOT = Path("infrastructure/monitoring")


def load(name):
    return yaml.safe_load(
        (ROOT / name).read_text(encoding="utf-8")
    )


def passed(message):
    print(f"PASS: {message}", flush=True)


def main():
    # 1. Validate YAML syntax.
    files = sorted(ROOT.rglob("*.yaml"))

    for file in files:
        docs = list(yaml.safe_load_all(
            file.read_text(encoding="utf-8")
        ))
        assert docs and all(
            isinstance(doc, dict) for doc in docs
        ), str(file)

    passed(f"{len(files)} monitoring YAML files parsed")

    # 2. Validate dashboard consistency.
    dashboard = json.loads(
        (ROOT / "dashboards/cloudcart-overview.json")
        .read_text(encoding="utf-8")
    )

    cm = load("dashboard-configmap.yaml")

    embedded = json.loads(
        cm["data"]["cloudcart-overview.json"]
    )

    assert dashboard == embedded
    assert dashboard["uid"] == "cloudcart-application-overview"
    assert len(dashboard["panels"]) == 14
    assert cm["metadata"]["labels"]["grafana_dashboard"] == "1"

    passed("Dashboard JSON and ConfigMap match")

    # 3. Validate ServiceMonitor.
    monitor = load("servicemonitor.yaml")

    assert monitor["kind"] == "ServiceMonitor"

    spec = monitor["spec"]

    assert spec["namespaceSelector"]["matchNames"] == [
        "cloudcart-dev"
    ]

    assert spec["selector"]["matchLabels"]["monitoring"] == (
        "cloudcart-backend"
    )

    assert spec["endpoints"][0]["path"] == "/metrics"
    assert spec["endpoints"][0]["port"] == "http"

    service = yaml.safe_load(Path(
        "infrastructure/kubernetes/base/backend/service.yaml"
    ).read_text(encoding="utf-8"))

    for key, value in spec["selector"]["matchLabels"].items():
        assert service["metadata"]["labels"][key] == value

    passed("ServiceMonitor and Service labels match")

    # 4. Validate monitoring security values.
    values = load("values-local.yaml")
    grafana = values["grafana"]

    assert grafana["rbac"]["namespaced"] is True
    assert grafana["service"]["type"] == "ClusterIP"

    assert grafana["grafana.ini"]["auth.anonymous"][
        "enabled"
    ] is False

    assert grafana["admin"]["existingSecret"] == (
        "cloudcart-grafana-admin"
    )

    for component in ("dashboards", "datasources"):
        sidecar = grafana["sidecar"][component]
        assert sidecar["resource"] == "configmap"
        assert sidecar["searchNamespace"] == "monitoring"

    passed("Grafana security values validated")

    # 5. Validate alert definitions.
    rule = load("prometheusrule.yaml")
    groups = rule["spec"]["groups"]

    alerts = [
        alert
        for group in groups
        for alert in group["rules"]
    ]

    assert len(groups) == 3
    assert len(alerts) == 7
    assert len({a["alert"] for a in alerts}) == 7

    for alert in alerts:
        assert alert["labels"]["application"] == "cloudcart"
        assert alert["labels"]["namespace"] == "cloudcart-dev"
        assert alert["labels"]["severity"] in (
            "critical", "warning"
        )

    passed("Seven unique alert definitions validated")

    # 6. Validate Alertmanager receivers.
    config = load("alertmanagerconfig.yaml")

    receivers = {
        r["name"]: r
        for r in config["spec"]["receivers"]
    }

    for severity in ("critical", "warning"):
        webhook = receivers[
            f"cloudcart-{severity}"
        ]["webhookConfigs"][0]

        assert webhook["sendResolved"] is True
        assert webhook["url"].endswith(f"/{severity}")

    passed("Alertmanager webhook receivers validated")

    # 7. Validate PromQL with promtool.
    rule_data = yaml.safe_dump({"groups": groups})

    subprocess.run(
        [
            "docker", "run", "--rm", "-i",
            "--entrypoint", "/bin/promtool",
            "quay.io/prometheus/prometheus:v3.17.0-distroless",
            "check", "rules", "/dev/stdin"
        ],
        input=rule_data.encode("utf-8"),
        check=True
    )

    passed("Promtool alert rule validation")

    # 8. Validate application Helm chart.
    subprocess.run(
        [
            "helm", "lint",
            "infrastructure/helm/cloudcart",
            "-f",
            "infrastructure/helm/cloudcart/values-dev.yaml"
        ],
        check=True
    )

    passed("Application Helm chart validation")

    print("PASS: All monitoring CI validations completed")


if __name__ == "__main__":
    main()
