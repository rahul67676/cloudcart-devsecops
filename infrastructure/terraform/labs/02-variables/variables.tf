variable "app_name" {
  description = "Name of the application"
  type        = string
  default     = "CloudCart"
  nullable    = false

  validation {
    condition     = length(trimspace(var.app_name)) > 0
    error_message = "Application name must not be empty."
  }
}

variable "environment" {
  description = "Application environment"
  type        = string
  default     = "development"
  nullable    = false

  validation {
    condition = contains(
      ["development", "testing", "staging", "production"],
      var.environment
    )
    error_message = "Environment must be development, testing, staging or production."
  }
}

variable "app_port" {
  description = "Application port number"
  type        = number
  default     = 3000
  nullable    = false

  validation {
    condition = (
      var.app_port >= 1 &&
      var.app_port <= 65535 &&
      floor(var.app_port) == var.app_port
    )
    error_message = "Application port must be a whole number between 1 and 65535."
  }
}

variable "enable_monitoring" {
  description = "Enable application monitoring"
  type        = bool
  default     = true
  nullable    = false
}

variable "availability_zones" {
  description = "Availability Zones for CloudCart"
  type        = list(string)
  default     = ["us-west-1a", "us-west-1b"]
}

variable "allowed_ports" {
  description = "Unique application ports"
  type        = set(number)
  default     = [80, 443, 8080, 443]
}

variable "resource_tags" {
  description = "Common resource tags"
  type        = map(string)
  default = {
    Project   = "CloudCart"
    Team      = "DevOps"
    ManagedBy = "Terraform"
  }
}

variable "server_config" {
  description = "Server configuration"
  nullable    = false

  type = object({
    instance_type  = string
    instance_count = number
    monitoring     = bool
  })

  default = {
    instance_type  = "t3.micro"
    instance_count = 2
    monitoring     = true
  }

  validation {
    condition = try(
      contains(
        ["t3.micro", "t3.small", "t3.medium"],
        var.server_config.instance_type
      ),
      false
    )
    error_message = "Instance type must be t3.micro, t3.small or t3.medium."
  }

  validation {
    condition = try(
      var.server_config.instance_count >= 1 &&
      var.server_config.instance_count <= 5 &&
      floor(var.server_config.instance_count) == var.server_config.instance_count,
      false
    )
    error_message = "Instance count must be a whole number between 1 and 5."
  }

  validation {
    condition     = var.server_config.monitoring != null
    error_message = "Server monitoring must be true or false."
  }
}

variable "service_config" {
  description = "Service name, port and enabled status"
  type        = tuple([string, number, bool])
  default     = ["nginx", 80, true]
}
