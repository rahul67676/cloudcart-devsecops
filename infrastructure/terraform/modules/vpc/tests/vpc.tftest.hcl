mock_provider "aws" {}

variables {
  project_name         = "cloudcart"
  environment          = "dev"
  vpc_cidr             = "10.0.0.0/16"
  availability_zones   = ["us-east-1a", "us-east-1b"]
  public_subnet_cidrs  = ["10.0.1.0/24", "10.0.2.0/24"]
  private_subnet_cidrs = ["10.0.11.0/24", "10.0.12.0/24"]
  enable_dns_support   = true
  enable_dns_hostnames = true
}

run "verify_vpc_configuration" {
  command = apply


  assert {
    condition = (
      aws_vpc_security_group_ingress_rule.alb_https.from_port == 443 &&
      aws_vpc_security_group_ingress_rule.alb_https.to_port == 443
    )
    error_message = "ALB HTTPS ingress must use port 443."
  }

  assert {
    condition = (
      aws_vpc_security_group_ingress_rule.application_from_alb.referenced_security_group_id ==
      aws_security_group.alb.id
    )
    error_message = "Application ingress must reference the ALB security group."
  }

  assert {
    condition = (
      aws_vpc_security_group_ingress_rule.database_from_application.referenced_security_group_id ==
      aws_security_group.application.id
    )
    error_message = "Database ingress must reference the application security group."
  }

  assert {
    condition     = aws_vpc.this.cidr_block == "10.0.0.0/16"
    error_message = "VPC CIDR must be 10.0.0.0/16."
  }

  assert {
    condition     = aws_vpc.this.enable_dns_support
    error_message = "VPC DNS support must be enabled."
  }

  assert {
    condition     = aws_vpc.this.enable_dns_hostnames
    error_message = "VPC DNS hostnames must be enabled."
  }

  assert {
    condition     = length(output.public_subnet_ids) == 2
    error_message = "Exactly two public subnets are required."
  }

  assert {
    condition     = length(output.private_subnet_ids) == 2
    error_message = "Exactly two private subnets are required."
  }

  assert {
    condition = toset(values(output.public_subnet_cidrs)) == toset([
      "10.0.1.0/24",
      "10.0.2.0/24"
    ])
    error_message = "Public subnet CIDRs do not match the expected configuration."
  }

  assert {
    condition = toset(values(output.private_subnet_cidrs)) == toset([
      "10.0.11.0/24",
      "10.0.12.0/24"
    ])
    error_message = "Private subnet CIDRs do not match the expected configuration."
  }

  assert {
    condition = alltrue(concat(
      [for subnet in aws_subnet.public : !subnet.map_public_ip_on_launch],
      [for subnet in aws_subnet.private : !subnet.map_public_ip_on_launch]
    ))
    error_message = "Automatic public IP assignment must be disabled on all subnets."
  }

  assert {
    condition     = length(aws_default_security_group.restricted.ingress) == 0
    error_message = "Default security group must not contain ingress rules."
  }

  assert {
    condition     = length(aws_default_security_group.restricted.egress) == 0
    error_message = "Default security group must not contain egress rules."
  }
}

run "reject_invalid_environment" {
  command = plan

  variables {
    environment = "invalid"
  }

  expect_failures = [
    var.environment
  ]
}

run "reject_invalid_vpc_cidr" {
  command = plan

  variables {
    vpc_cidr = "invalid-cidr"
  }

  expect_failures = [
    var.vpc_cidr
  ]
}

run "reject_duplicate_availability_zones" {
  command = plan

  variables {
    availability_zones = ["us-east-1a", "us-east-1a"]
  }

  expect_failures = [
    var.availability_zones
  ]
}
