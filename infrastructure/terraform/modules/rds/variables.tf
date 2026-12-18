variable "identifier" {
  description = "Identifier of the PostgreSQL RDS instance."
  type        = string

  validation {
    condition = (
      can(regex("^[a-z][a-z0-9-]{0,62}$", var.identifier)) &&
      !endswith(var.identifier, "-") &&
      !strcontains(var.identifier, "--")
    )

    error_message = "Provide a valid RDS instance identifier."
  }
}

variable "private_subnet_ids" {
  description = "Private subnet IDs spanning at least two Availability Zones."
  type        = set(string)

  validation {
    condition     = length(var.private_subnet_ids) >= 2
    error_message = "Provide at least two distinct private subnet IDs."
  }
}

variable "database_security_group_id" {
  description = "Existing security group controlling database access."
  type        = string
}

variable "engine_version" {
  description = "PostgreSQL engine version."
  type        = string
  default     = "17.12"

  validation {
    condition     = can(regex("^17\\.[0-9]+$", var.engine_version))
    error_message = "Use a supported PostgreSQL 17 minor version."
  }
}

variable "instance_class" {
  description = "RDS instance class."
  type        = string
  default     = "db.t4g.micro"
}

variable "allocated_storage" {
  description = "Allocated gp3 storage in GiB."
  type        = number
  default     = 20

  validation {
    condition = (
      var.allocated_storage >= 20 &&
      var.allocated_storage <= 6144 &&
      floor(var.allocated_storage) == var.allocated_storage
    )

    error_message = "Storage must be an integer between 20 and 6144 GiB."
  }
}

variable "database_name" {
  description = "Initial PostgreSQL database name."
  type        = string
  default     = "cloudcart"
}

variable "master_username" {
  description = "Database administrator username."
  type        = string
  default     = "cloudcart_admin"
}

variable "backup_retention_period" {
  description = "Automated backup retention in days."
  type        = number
  default     = 7

  validation {
    condition = (
      var.backup_retention_period >= 7 &&
      var.backup_retention_period <= 35 &&
      floor(var.backup_retention_period) == var.backup_retention_period
    )

    error_message = "Backup retention must be between 7 and 35 days."
  }
}

variable "deletion_protection" {
  description = "Protect the database from accidental deletion."
  type        = bool
  default     = true
}

variable "tags" {
  description = "Additional tags applied to database resources."
  type        = map(string)
  default     = {}
}
