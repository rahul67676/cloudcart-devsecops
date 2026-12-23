mock_provider "aws" {}

variables {
  aws_account_id = "123456789012"
}

run "eks_disabled_by_default" {
  command = plan

  assert {
    condition     = length(module.eks) == 0
    error_message = "EKS must be disabled by default."
  }

  assert {
    condition     = length(terraform_data.eks_readiness) == 0
    error_message = "Disabled EKS must not create readiness resources."
  }

  assert {
    condition     = output.eks_enabled == false
    error_message = "EKS enabled output must be false."
  }

  assert {
    condition     = output.eks_cluster_name == null
    error_message = "Disabled EKS must not expose a cluster name."
  }

  assert {
    condition     = output.eks_cluster_endpoint == null
    error_message = "Disabled EKS must not expose an API endpoint."
  }

  assert {
    condition     = output.eks_node_group_name == null
    error_message = "Disabled EKS must not expose a node group name."
  }
}

run "eks_explicitly_enabled" {
  command = plan

  variables {
    enable_eks                     = true
    enable_public_subnet_ipv4      = true
    enable_kubernetes_subnet_tags  = true
    eks_cluster_version            = "1.36"
    eks_node_connectivity_approved = true
    eks_public_access_cidrs        = ["203.0.113.10/32"]
  }

  assert {
    condition     = length(module.eks) == 1
    error_message = "Exactly one EKS module must be enabled."
  }

  assert {
    condition     = length(terraform_data.eks_readiness) == 1
    error_message = "EKS readiness checks must be enabled."
  }

  assert {
    condition     = output.eks_enabled == true
    error_message = "EKS enabled output must be true."
  }

  assert {
    condition     = output.eks_cluster_name == "cloudcart-dev-eks"
    error_message = "Unexpected EKS cluster name."
  }

  assert {
    condition     = output.eks_node_group_name == "cloudcart-dev-eks-workers"
    error_message = "Unexpected EKS node group name."
  }

  assert {
    condition     = length(module.rds) == 0
    error_message = "Enabling EKS must not automatically enable RDS."
  }
}

run "reject_missing_connectivity_approval" {
  command = plan

  variables {
    enable_eks                     = true
    enable_public_subnet_ipv4      = true
    enable_kubernetes_subnet_tags  = true
    eks_cluster_version            = "1.36"
    eks_node_connectivity_approved = false
    eks_public_access_cidrs        = ["203.0.113.10/32"]
  }

  expect_failures = [
    terraform_data.eks_readiness
  ]
}

run "reject_missing_cluster_version" {
  command = plan

  variables {
    enable_eks                     = true
    enable_public_subnet_ipv4      = true
    enable_kubernetes_subnet_tags  = true
    eks_cluster_version            = null
    eks_node_connectivity_approved = true
    eks_public_access_cidrs        = ["203.0.113.10/32"]
  }

  expect_failures = [
    terraform_data.eks_readiness
  ]
}

run "reject_unrestricted_api_access" {
  command = plan

  variables {
    enable_eks                     = true
    enable_public_subnet_ipv4      = true
    enable_kubernetes_subnet_tags  = true
    eks_cluster_version            = "1.36"
    eks_node_connectivity_approved = true
    eks_public_access_cidrs        = ["0.0.0.0/0"]
  }

  expect_failures = [
    terraform_data.eks_readiness
  ]
}

run "reject_missing_public_ipv4" {
  command = plan

  variables {
    enable_eks                     = true
    eks_cluster_version            = "1.36"
    eks_node_connectivity_approved = true
    eks_public_access_cidrs        = ["203.0.113.10/32"]
    enable_public_subnet_ipv4      = false
    enable_kubernetes_subnet_tags  = true
  }

  expect_failures = [
    terraform_data.eks_readiness
  ]
}

run "reject_missing_subnet_tags" {
  command = plan

  variables {
    enable_eks                     = true
    eks_cluster_version            = "1.36"
    eks_node_connectivity_approved = true
    eks_public_access_cidrs        = ["203.0.113.10/32"]
    enable_public_subnet_ipv4      = true
    enable_kubernetes_subnet_tags  = false
  }

  expect_failures = [
    terraform_data.eks_readiness
  ]
}
