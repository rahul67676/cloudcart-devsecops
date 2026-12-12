output "server_names" {
  value = terraform_data.app_server[*].output.name
}

output "server_ids" {
  value = terraform_data.app_server[*].id
}

output "total_servers" {
  value = length(terraform_data.app_server)
}
