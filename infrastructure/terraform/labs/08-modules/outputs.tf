output "development_application" {
  value = module.development.application_details
}

output "production_application" {
  value = module.production.application_details
}

output "application_ids" {
  value = {
    development = module.development.application_id
    production  = module.production.application_id
  }
}
