resource "local_file" "app_config" {
  filename        = local.config_filename
  file_permission = "0644"

  content = <<-EOT
    APP_NAME=${var.app_name}
    APP_ENV=${var.environment}
    APP_PORT=${var.app_port}
    ENABLE_MONITORING=${var.enable_monitoring}
    AVAILABILITY_ZONES=${local.availability_zones_csv}
    ALLOWED_PORTS=${local.allowed_ports_csv}
    PROJECT=${local.common_tags["Project"]}
    TEAM=${local.common_tags["Team"]}
    INSTANCE_TYPE=${var.server_config.instance_type}
    INSTANCE_COUNT=${var.server_config.instance_count}
    SERVER_MONITORING=${var.server_config.monitoring}
    SERVICE_NAME=${var.service_config[0]}
    SERVICE_PORT=${var.service_config[1]}
    SERVICE_ENABLED=${var.service_config[2]}
  EOT
}
