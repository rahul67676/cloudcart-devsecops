output "vpc_id" {
  description = "ID of the CloudCart VPC"
  value       = aws_vpc.this.id
}

output "vpc_cidr_block" {
  description = "IPv4 CIDR block of the VPC"
  value       = aws_vpc.this.cidr_block
}

output "availability_zones" {
  description = "Availability Zones used by the VPC module"
  value       = var.availability_zones
}

output "public_subnet_ids" {
  description = "Public subnet IDs mapped by Availability Zone"
  value = {
    for az, subnet in aws_subnet.public :
    az => subnet.id
  }
}

output "private_subnet_ids" {
  description = "Private subnet IDs mapped by Availability Zone"
  value = {
    for az, subnet in aws_subnet.private :
    az => subnet.id
  }
}

output "public_subnet_cidrs" {
  description = "Public subnet CIDRs mapped by Availability Zone"
  value = {
    for az, subnet in aws_subnet.public :
    az => subnet.cidr_block
  }
}

output "private_subnet_cidrs" {
  description = "Private subnet CIDRs mapped by Availability Zone"
  value = {
    for az, subnet in aws_subnet.private :
    az => subnet.cidr_block
  }
}

output "internet_gateway_id" {
  description = "ID of the Internet Gateway"
  value       = aws_internet_gateway.this.id
}

output "public_route_table_id" {
  description = "ID of the public route table"
  value       = aws_route_table.public.id
}

output "private_route_table_id" {
  description = "ID of the private route table"
  value       = aws_route_table.private.id
}

output "alb_security_group_id" {
  description = "ID of the ALB security group"
  value       = aws_security_group.alb.id
}

output "application_security_group_id" {
  description = "ID of the application security group"
  value       = aws_security_group.application.id
}

output "database_security_group_id" {
  description = "ID of the database security group"
  value       = aws_security_group.database.id
}
