output "identifier" {
  description = "RDS database instance identifier."
  value       = aws_db_instance.this.identifier
}

output "address" {
  description = "RDS database hostname."
  value       = aws_db_instance.this.address
}

output "endpoint" {
  description = "RDS endpoint including the port."
  value       = aws_db_instance.this.endpoint
}

output "port" {
  description = "PostgreSQL database port."
  value       = aws_db_instance.this.port
}

output "database_name" {
  description = "Initial database name."
  value       = aws_db_instance.this.db_name
}

output "subnet_group_name" {
  description = "RDS database subnet group name."
  value       = aws_db_subnet_group.this.name
}

output "master_user_secret_arn" {
  description = "ARN of the RDS-managed master credential secret."
  value       = aws_db_instance.this.master_user_secret[0].secret_arn
  sensitive   = true
}
