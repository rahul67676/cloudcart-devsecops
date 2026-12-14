output "environment" {
  description = "CloudCart deployment environment"
  value       = var.environment
}

output "aws_region" {
  description = "AWS region used by the development environment"
  value       = var.aws_region
}

output "vpc_id" {
  description = "ID of the development VPC"
  value       = module.vpc.vpc_id
}

output "vpc_cidr_block" {
  description = "IPv4 CIDR block of the development VPC"
  value       = module.vpc.vpc_cidr_block
}

output "availability_zones" {
  description = "Availability Zones used by development infrastructure"
  value       = module.vpc.availability_zones
}

output "public_subnet_ids" {
  description = "Public subnet IDs mapped by Availability Zone"
  value       = module.vpc.public_subnet_ids
}

output "private_subnet_ids" {
  description = "Private subnet IDs mapped by Availability Zone"
  value       = module.vpc.private_subnet_ids
}

output "public_subnet_cidrs" {
  description = "Public subnet CIDRs mapped by Availability Zone"
  value       = module.vpc.public_subnet_cidrs
}

output "private_subnet_cidrs" {
  description = "Private subnet CIDRs mapped by Availability Zone"
  value       = module.vpc.private_subnet_cidrs
}

output "internet_gateway_id" {
  description = "ID of the development Internet Gateway"
  value       = module.vpc.internet_gateway_id
}

output "public_route_table_id" {
  description = "ID of the public route table"
  value       = module.vpc.public_route_table_id
}

output "private_route_table_id" {
  description = "ID of the private route table"
  value       = module.vpc.private_route_table_id
}

output "alb_security_group_id" {
  description = "ID of the ALB security group"
  value       = module.vpc.alb_security_group_id
}

output "application_security_group_id" {
  description = "ID of the application security group"
  value       = module.vpc.application_security_group_id
}

output "database_security_group_id" {
  description = "ID of the database security group"
  value       = module.vpc.database_security_group_id
}
