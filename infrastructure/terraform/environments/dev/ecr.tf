module "ecr" {
  source = "../../modules/ecr"

  repository_names = [
    "cloudcart/backend",
    "cloudcart/frontend"
  ]

  tagged_image_retention         = 10
  untagged_image_expiration_days = 7

  tags = {
    Project     = "cloudcart"
    Environment = "dev"
    ManagedBy   = "Terraform"
    Purpose     = "ContainerRegistry"
  }
}

output "ecr_repository_names" {
  description = "CloudCart ECR repository names."
  value       = module.ecr.repository_names
}

output "ecr_repository_arns" {
  description = "CloudCart ECR repository ARNs."
  value       = module.ecr.repository_arns
}

output "ecr_repository_urls" {
  description = "CloudCart ECR repository URLs."
  value       = module.ecr.repository_urls
}

output "ecr_registry_ids" {
  description = "CloudCart ECR registry IDs."
  value       = module.ecr.registry_ids
}
