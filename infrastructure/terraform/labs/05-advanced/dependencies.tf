resource "terraform_data" "network" {
  input = {
    name = "cloudcart-network"
    cidr = "10.0.0.0/16"
  }
}

resource "terraform_data" "application" {
  input = {
    name       = "cloudcart-application"
    network_id = terraform_data.network.id
    port       = 3000
  }
}

resource "terraform_data" "deployment" {
  depends_on = [
    terraform_data.application
  ]

  input = {
    name    = "cloudcart-deployment"
    version = "1.0.0"
  }
}

output "dependency_information" {
  value = {
    network_id     = terraform_data.network.id
    application_id = terraform_data.application.id
    deployment_id  = terraform_data.deployment.id
  }
}
