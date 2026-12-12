output "config_file" {
  description = "Path of the generated configuration file"
  value       = local_file.app_config.filename
}

output "application_name" {
  description = "Name of the application"
  value       = var.app_name
}

output "application_port" {
  description = "Application port number"
  value       = var.app_port
}

output "monitoring_enabled" {
  description = "Monitoring configuration status"
  value       = var.enable_monitoring
}

output "resource_name_prefix" {
  description = "Common resource naming prefix"
  value       = local.name_prefix
}

output "common_tags" {
  description = "Common resource tags"
  value       = local.common_tags
}

output "monitoring_status" {
  description = "Calculated monitoring status"
  value       = local.monitoring_status
}

output "is_production" {
  description = "Whether the environment is production"
  value       = local.is_production
}
