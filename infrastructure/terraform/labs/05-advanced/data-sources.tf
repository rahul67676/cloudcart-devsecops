data "local_file" "existing_config" {
  filename = "${path.module}/existing-service.json"
}

locals {
  existing_service_config = jsondecode(
    data.local_file.existing_config.content
  )
}

resource "terraform_data" "configured_service" {
  input = {
    application = local.existing_service_config.application
    environment = local.existing_service_config.environment
    port        = local.existing_service_config.port
    version     = local.existing_service_config.version
    monitoring  = local.existing_service_config.monitoring
  }
}

output "existing_configuration" {
  value = local.existing_service_config
}

output "configured_service_id" {
  value = terraform_data.configured_service.id
}

output "existing_config_checksum" {
  value = data.local_file.existing_config.content_sha256
}
