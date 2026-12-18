variable "enable_rds" {
  description = "Explicitly enable chargeable development RDS resources."
  type        = bool
  default     = false
}

module "rds" {
  count  = var.enable_rds ? 1 : 0
  source = "../../modules/rds"

  identifier                 = "${var.project_name}-${var.environment}-postgres"
  private_subnet_ids         = toset(values(module.vpc.private_subnet_ids))
  database_security_group_id = module.vpc.database_security_group_id

  engine_version    = "17.12"
  instance_class    = "db.t4g.micro"
  allocated_storage = 20

  database_name   = "cloudcart"
  master_username = "cloudcart_admin"

  backup_retention_period = 7
  deletion_protection     = true

  tags = {
    Project     = "cloudcart"
    Environment = "dev"
    ManagedBy   = "Terraform"
    Purpose     = "Database"
  }
}

output "rds_enabled" {
  description = "Whether development RDS resources are enabled."
  value       = var.enable_rds
}

output "rds_identifier" {
  description = "Development RDS instance identifier."
  value       = var.enable_rds ? module.rds[0].identifier : null
}

output "rds_address" {
  description = "Development RDS database hostname."
  value       = var.enable_rds ? module.rds[0].address : null
}

output "rds_endpoint" {
  description = "Development RDS database endpoint."
  value       = var.enable_rds ? module.rds[0].endpoint : null
}

output "rds_port" {
  description = "Development PostgreSQL port."
  value       = var.enable_rds ? module.rds[0].port : null
}

output "rds_database_name" {
  description = "Development database name."
  value       = var.enable_rds ? module.rds[0].database_name : null
}

output "rds_master_user_secret_arn" {
  description = "ARN of the RDS-managed master credential secret."
  value       = var.enable_rds ? module.rds[0].master_user_secret_arn : null
  sensitive   = true
}
