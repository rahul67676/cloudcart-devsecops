locals {
  environments = {
    default = {
      environment = "development"
      port        = 3000
      replicas    = 1
    }

    dev = {
      environment = "development"
      port        = 3000
      replicas    = 1
    }

    staging = {
      environment = "staging"
      port        = 4000
      replicas    = 2
    }

    prod = {
      environment = "production"
      port        = 8080
      replicas    = 3
    }
  }

  selected_config = local.environments[terraform.workspace]
}

module "application" {
  source = "../../modules/application"

  application_name = "cloudcart"
  environment      = local.selected_config.environment
  port             = local.selected_config.port
  replicas         = local.selected_config.replicas
}
