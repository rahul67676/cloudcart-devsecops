terraform {
  required_version = ">= 1.5.0"
}

variable "environment" {
  type    = string
  default = "development"

  validation {
    condition = contains(
      ["development", "staging", "production"],
      var.environment
    )
    error_message = "Invalid environment."
  }
}

locals {
  application_name = lower(trimspace(" CloudCart "))
  resource_name    = join("-", [local.application_name, var.environment])

  replicas = lookup({
    development = 1
    staging     = 2
    production  = 3
  }, var.environment, 1)

  common_tags = {
    Project   = "CloudCart"
    ManagedBy = "Terraform"
  }

  tags = merge(local.common_tags, {
    Environment = var.environment
    Name        = local.resource_name
  })

  vpc_cidr = "10.0.0.0/16"

  subnet_numbers = {
    public_a  = 1
    public_b  = 2
    private_a = 11
    private_b = 12
  }

  subnet_cidrs = {
    for name, number in local.subnet_numbers :
    name => cidrsubnet(local.vpc_cidr, 8, number)
  }

  monitoring_enabled = var.environment == "production"

  configuration = {
    name               = local.resource_name
    environment        = var.environment
    replicas           = local.replicas
    monitoring_enabled = local.monitoring_enabled
    vpc_cidr           = local.vpc_cidr
    subnets            = local.subnet_cidrs
    tags               = local.tags
  }
}

output "cloudcart_configuration" {
  value = local.configuration
}

output "configuration_json" {
  value = jsonencode(local.configuration)
}
