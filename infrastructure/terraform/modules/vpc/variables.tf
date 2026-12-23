variable "project_name" {
  description = "Name of the project"
  type        = string
  default     = "cloudcart"
}

variable "environment" {
  description = "Deployment environment"
  type        = string

  validation {
    condition     = contains(["dev", "staging", "prod"], var.environment)
    error_message = "Environment must be dev, staging, or prod."
  }
}

variable "vpc_cidr" {
  description = "IPv4 CIDR block for the VPC"
  type        = string

  validation {
    condition     = can(cidrnetmask(var.vpc_cidr))
    error_message = "VPC CIDR must be a valid IPv4 CIDR block."
  }
}

variable "availability_zones" {
  description = "Availability Zones used by the VPC"
  type        = list(string)

  validation {
    condition = (
      length(var.availability_zones) >= 2 &&
      length(distinct(var.availability_zones)) == length(var.availability_zones)
    )
    error_message = "Provide at least two unique Availability Zones."
  }
}

variable "public_subnet_cidrs" {
  description = "IPv4 CIDR blocks for public subnets"
  type        = list(string)

  validation {
    condition = (
      length(var.public_subnet_cidrs) == length(var.availability_zones) &&
      alltrue([
        for cidr in var.public_subnet_cidrs : can(cidrnetmask(cidr))
      ])
    )
    error_message = "Provide one valid IPv4 public subnet CIDR per Availability Zone."
  }
}

variable "private_subnet_cidrs" {
  description = "IPv4 CIDR blocks for private subnets"
  type        = list(string)

  validation {
    condition = (
      length(var.private_subnet_cidrs) == length(var.availability_zones) &&
      alltrue([
        for cidr in var.private_subnet_cidrs : can(cidrnetmask(cidr))
      ])
    )
    error_message = "Provide one valid IPv4 private subnet CIDR per Availability Zone."
  }
}

variable "enable_dns_support" {
  description = "Enable DNS resolution within the VPC"
  type        = bool
  default     = true
}

variable "enable_dns_hostnames" {
  description = "Enable DNS hostname support within the VPC"
  type        = bool
  default     = true
}

variable "tags" {
  description = "Additional tags applied to networking resources"
  type        = map(string)
  default     = {}
}

variable "enable_public_subnet_ipv4" {
  description = "Enable automatic public IPv4 assignment for public subnets"
  type        = bool
  default     = false
}

variable "enable_kubernetes_subnet_tags" {
  description = "Enable Kubernetes load balancer subnet discovery tags"
  type        = bool
  default     = false
}
