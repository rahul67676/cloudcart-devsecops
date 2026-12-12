output "active_workspace" {
  value = terraform.workspace
}

output "application_details" {
  value = module.application.application_details
}

output "application_id" {
  value = module.application.application_id
}
