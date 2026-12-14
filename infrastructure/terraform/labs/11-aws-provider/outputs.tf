output "aws_account_id" {
  description = "Authenticated AWS account ID"
  value       = data.aws_caller_identity.current.account_id
}

output "aws_caller_arn" {
  description = "Authenticated AWS identity ARN"
  value       = data.aws_caller_identity.current.arn
}

output "aws_region" {
  description = "Configured AWS region"
  value       = data.aws_region.current.region
}

output "available_zones" {
  description = "Available AWS Availability Zones"
  value       = data.aws_availability_zones.available.names
}

output "selected_availability_zones" {
  description = "Two Availability Zones selected for CloudCart"
  value       = slice(data.aws_availability_zones.available.names, 0, 2)
}
