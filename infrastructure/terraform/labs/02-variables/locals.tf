locals {
  name_prefix = "${lower(var.app_name)}-${var.environment}"

  config_filename = "${path.module}/${local.name_prefix}.conf"

  common_tags = merge(var.resource_tags, {
    Environment = var.environment
    Application = var.app_name
  })

  monitoring_status = var.enable_monitoring ? "enabled" : "disabled"

  availability_zones_csv = join(",", var.availability_zones)

  allowed_ports_csv = join(",", sort([
    for port in var.allowed_ports : tostring(port)
  ]))

  is_production = var.environment == "production"
}
