variable "aws_region" {
  description = "AWS region for the development environment"
  type        = string
  default     = "us-east-1"

  validation {
    condition     = var.aws_region == "us-east-1"
    error_message = "CloudCart development must use us-east-1."
  }
}

variable "aws_profile" {
  description = "AWS authentication profile"
  type        = string
  default     = "cloudcart"
}

variable "aws_account_id" {
  description = "Expected AWS account ID for development"
  type        = string

  validation {
    condition     = can(regex("^[0-9]{12}$", var.aws_account_id))
    error_message = "AWS account ID must contain exactly 12 digits."
  }
}

variable "project_name" {
  description = "Name of the project"
  type        = string
  default     = "cloudcart"
}

variable "environment" {
  description = "CloudCart deployment environment"
  type        = string
  default     = "dev"

  validation {
    condition     = var.environment == "dev"
    error_message = "This root module supports only the dev environment."
  }
}

variable "vpc_cidr" {
  description = "IPv4 CIDR block for the development VPC"
  type        = string
  default     = "10.0.0.0/16"
}

variable "availability_zones" {
  description = "Availability Zones for development infrastructure"
  type        = list(string)
  default     = ["us-east-1a", "us-east-1b"]
}

variable "public_subnet_cidrs" {
  description = "Public subnet IPv4 CIDR blocks"
  type        = list(string)
  default     = ["10.0.1.0/24", "10.0.2.0/24"]
}

variable "private_subnet_cidrs" {
  description = "Private subnet IPv4 CIDR blocks"
  type        = list(string)
  default     = ["10.0.11.0/24", "10.0.12.0/24"]
}
