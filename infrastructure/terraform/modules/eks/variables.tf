variable "project_name" {
  description = "Name of the CloudCart project"
  type        = string
}

variable "environment" {
  description = "Deployment environment"
  type        = string
}

variable "cluster_version" {
  description = "Kubernetes version for the EKS cluster"
  type        = string
}

variable "cluster_subnet_ids" {
  description = "Subnets used by the EKS control plane"
  type        = list(string)

  validation {
    condition     = length(distinct(var.cluster_subnet_ids)) >= 2
    error_message = "EKS requires at least two distinct subnets."
  }
}

variable "node_subnet_ids" {
  description = "Subnets used by managed worker nodes"
  type        = list(string)
}

variable "instance_types" {
  description = "EC2 instance types for worker nodes"
  type        = list(string)
  default     = ["t3.medium"]
}

variable "desired_size" {
  description = "Desired number of worker nodes"
  type        = number
  default     = 1
}

variable "min_size" {
  description = "Minimum number of worker nodes"
  type        = number
  default     = 1
}

variable "max_size" {
  description = "Maximum number of worker nodes"
  type        = number
  default     = 2
}

variable "public_access_cidrs" {
  description = "Approved CIDR blocks for public Kubernetes API access"
  type        = list(string)

  validation {
    condition = (
      length(var.public_access_cidrs) > 0 &&
      alltrue([
        for cidr in var.public_access_cidrs :
        try(cidrnetmask(cidr) != "0.0.0.0", false)
      ])
    )
    error_message = "Provide restricted IPv4 CIDRs for public API access."
  }
}

variable "tags" {
  description = "Additional resource tags"
  type        = map(string)
  default     = {}
}

variable "cluster_log_retention_days" {
  description = "Retention period for EKS control plane logs"
  type        = number
  default     = 3

  validation {
    condition = contains(
      [1, 3, 5, 7, 14, 30, 60, 90, 120, 150, 180,
        365, 400, 545, 731, 1096, 1827, 2192, 2557,
      2922, 3288, 3653],
      var.cluster_log_retention_days
    )
    error_message = "Provide a supported CloudWatch Logs retention period."
  }
}
