output "service_names" {
  value = keys(terraform_data.service)
}

output "service_ids" {
  value = {
    for key, service in terraform_data.service :
    key => service.id
  }
}

output "service_details" {
  value = {
    for key, service in terraform_data.service :
    key => service.output
  }
}

output "total_services" {
  value = length(terraform_data.service)
}
