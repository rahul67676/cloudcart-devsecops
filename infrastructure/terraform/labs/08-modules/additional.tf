locals {
  additional_environments = {
    staging = {
      environment = "staging"
      port        = 4000
      replicas    = 2
    }

    preview = {
      environment = "development"
      port        = 5000
      replicas    = 1
    }
  }
}

module "additional" {
  source   = "../../modules/application"
  for_each = local.additional_environments

  application_name = "cloudcart-${each.key}"
  environment      = each.value.environment
  port             = each.value.port
  replicas         = each.value.replicas
}

output "additional_applications" {
  value = {
    for key, app in module.additional :
    key => app.application_details
  }
}
