module "vpc" {
  source = "../../modules/vpc"

  project_name         = var.project_name
  environment          = var.environment
  vpc_cidr             = var.vpc_cidr
  availability_zones   = var.availability_zones
  public_subnet_cidrs  = var.public_subnet_cidrs
  private_subnet_cidrs = var.private_subnet_cidrs

  enable_public_subnet_ipv4     = var.enable_public_subnet_ipv4
  enable_kubernetes_subnet_tags = var.enable_kubernetes_subnet_tags

  enable_dns_support   = true
  enable_dns_hostnames = true

  tags = {
    Purpose = "CloudCart DevSecOps"
  }
}
