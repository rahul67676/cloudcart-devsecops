variable "enable_eks" {
  description = "Enable EKS infrastructure provisioning"
  type        = bool
  default     = false
}

variable "eks_cluster_version" {
  description = "Approved Kubernetes version for EKS"
  type        = string
  default     = null
}

variable "eks_public_access_cidrs" {
  description = "Approved IPv4 CIDRs for Kubernetes API access"
  type        = list(string)
  default     = []
}

variable "eks_node_connectivity_approved" {
  description = "Confirm worker node connectivity has been reviewed"
  type        = bool
  default     = false
}

resource "terraform_data" "eks_readiness" {
  count = var.enable_eks ? 1 : 0

  lifecycle {
    precondition {
      condition     = var.enable_public_subnet_ipv4
      error_message = "EKS public worker nodes require public subnet IPv4 assignment."
    }

    precondition {
      condition     = var.enable_kubernetes_subnet_tags
      error_message = "Enable Kubernetes subnet discovery tags before EKS deployment."
    }

    precondition {
      condition     = var.eks_node_connectivity_approved
      error_message = "EKS worker node connectivity must be approved before provisioning."
    }

    precondition {
      condition     = try(length(trimspace(var.eks_cluster_version)) > 0, false)
      error_message = "Select an approved EKS Kubernetes version."
    }

    precondition {
      condition = (
        length(var.eks_public_access_cidrs) > 0 &&
        alltrue([
          for cidr in var.eks_public_access_cidrs :
          try(cidrnetmask(cidr) != "0.0.0.0", false)
        ])
      )
      error_message = "Provide restricted IPv4 CIDRs for EKS API access."
    }
  }
}

module "eks" {
  count  = var.enable_eks ? 1 : 0
  source = "../../modules/eks"

  project_name    = var.project_name
  environment     = var.environment
  cluster_version = var.eks_cluster_version

  cluster_subnet_ids = values(module.vpc.private_subnet_ids)
  node_subnet_ids    = values(module.vpc.public_subnet_ids)

  instance_types = ["t3.medium"]

  desired_size = 1
  min_size     = 1
  max_size     = 2

  public_access_cidrs = var.eks_public_access_cidrs

  tags = {
    Purpose   = "CloudCart DevSecOps"
    Component = "kubernetes"
  }

  depends_on = [
    terraform_data.eks_readiness
  ]
}

output "eks_enabled" {
  description = "Whether EKS provisioning is enabled"
  value       = var.enable_eks
}

output "eks_cluster_name" {
  description = "EKS cluster name when enabled"
  value       = try(module.eks[0].cluster_name, null)
}

output "eks_cluster_endpoint" {
  description = "Kubernetes API endpoint when enabled"
  value       = try(module.eks[0].cluster_endpoint, null)
}

output "eks_node_group_name" {
  description = "EKS managed node group name when enabled"
  value       = try(module.eks[0].node_group_name, null)
}

output "eks_cluster_security_group_id" {
  description = "EKS cluster security group when enabled"
  value       = try(module.eks[0].cluster_security_group_id, null)
}
