locals {
  resource_name = "${var.application_name}-${var.environment}"
}

resource "terraform_data" "application" {
  input = {
    name        = local.resource_name
    environment = var.environment
    port        = var.port
    replicas    = var.replicas
  }
}
