output "application_id" {
  description = "Managed application resource ID"
  value       = terraform_data.application.id
}

output "application_name" {
  description = "Generated application name"
  value       = local.resource_name
}

output "application_details" {
  description = "Complete application configuration"
  value       = terraform_data.application.output
}
