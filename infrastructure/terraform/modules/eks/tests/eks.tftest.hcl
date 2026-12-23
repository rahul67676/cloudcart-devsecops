mock_provider "aws" {}

variables {
  project_name    = "cloudcart"
  environment     = "dev"
  cluster_version = "1.34"

  cluster_subnet_ids = [
    "subnet-0123456789abcdef0",
    "subnet-0123456789abcdef1"
  ]

  node_subnet_ids = [
    "subnet-0123456789abcdef2",
    "subnet-0123456789abcdef3"
  ]

  public_access_cidrs = [
    "203.0.113.10/32"
  ]
}

run "secure_cluster_configuration" {

  assert {
    condition = (
      aws_cloudwatch_log_group.cluster.retention_in_days == 3
    )
    error_message = "EKS logs must have three-day default retention."
  }

  assert {
    condition = (
      aws_cloudwatch_log_group.cluster.name ==
      "/aws/eks/cloudcart-dev-eks/cluster"
    )
    error_message = "Unexpected EKS log group name."
  }

  command = plan

  assert {
    condition     = aws_eks_cluster.this.name == "cloudcart-dev-eks"
    error_message = "Unexpected EKS cluster name."
  }

  assert {
    condition     = aws_eks_cluster.this.version == var.cluster_version
    error_message = "Cluster version must match the supplied version."
  }

  assert {
    condition     = aws_eks_cluster.this.vpc_config[0].endpoint_private_access
    error_message = "Private API endpoint access must be enabled."
  }

  assert {
    condition     = aws_eks_cluster.this.vpc_config[0].endpoint_public_access
    error_message = "Restricted public API access must be enabled."
  }

  assert {
    condition = (
      toset(aws_eks_cluster.this.vpc_config[0].public_access_cidrs) ==
      toset(var.public_access_cidrs)
    )
    error_message = "Public API access must use approved CIDRs."
  }

  assert {
    condition = (
      toset(aws_eks_cluster.this.vpc_config[0].subnet_ids) ==
      toset(var.cluster_subnet_ids)
    )
    error_message = "Cluster must use the supplied subnets."
  }

  assert {
    condition = (
      toset(aws_eks_cluster.this.enabled_cluster_log_types) ==
      toset([
        "api",
        "audit",
        "authenticator",
        "controllerManager",
        "scheduler"
      ])
    )
    error_message = "All five control plane log types must be enabled."
  }

  assert {
    condition     = aws_eks_cluster.this.access_config[0].authentication_mode == "API"
    error_message = "EKS must use API-based authentication management."
  }

  assert {
    condition     = aws_eks_cluster.this.upgrade_policy[0].support_type == "STANDARD"
    error_message = "EKS must use standard version support."
  }
}

run "managed_node_configuration" {
  command = plan

  assert {
    condition     = aws_eks_node_group.this.node_group_name == "cloudcart-dev-eks-workers"
    error_message = "Unexpected managed node group name."
  }

  assert {
    condition = (
      toset(aws_eks_node_group.this.instance_types) ==
      toset(["t3.medium"])
    )
    error_message = "Unexpected worker node instance type."
  }

  assert {
    condition     = aws_eks_node_group.this.capacity_type == "ON_DEMAND"
    error_message = "Development nodes must use On-Demand capacity."
  }

  assert {
    condition     = aws_eks_node_group.this.ami_type == "AL2023_x86_64_STANDARD"
    error_message = "Worker nodes must use Amazon Linux 2023."
  }

  assert {
    condition     = aws_eks_node_group.this.disk_size == 20
    error_message = "Worker node disk size must be 20 GiB."
  }

  assert {
    condition = (
      aws_eks_node_group.this.scaling_config[0].min_size == 1 &&
      aws_eks_node_group.this.scaling_config[0].desired_size == 1 &&
      aws_eks_node_group.this.scaling_config[0].max_size == 2
    )
    error_message = "Unexpected development node scaling configuration."
  }

  assert {
    condition = (
      toset(aws_eks_node_group.this.subnet_ids) ==
      toset(var.node_subnet_ids)
    )
    error_message = "Worker nodes must use the supplied subnets."
  }

  assert {
    condition     = length(aws_eks_node_group.this.remote_access) == 0
    error_message = "SSH remote access must not be configured."
  }
}

run "required_iam_permissions" {
  command = plan

  assert {
    condition = (
      aws_iam_role_policy_attachment.cluster.policy_arn ==
      "arn:aws:iam::aws:policy/AmazonEKSClusterPolicy"
    )
    error_message = "Cluster IAM policy is incorrect."
  }

  assert {
    condition = (
      toset(keys(aws_iam_role_policy_attachment.node)) ==
      toset([
        "AmazonEKSWorkerNodePolicy",
        "AmazonEC2ContainerRegistryPullOnly",
        "AmazonEKS_CNI_Policy"
      ])
    )
    error_message = "Required worker node policies are missing."
  }

  assert {
    condition = (
      jsondecode(aws_iam_role.cluster.assume_role_policy).Statement[0].Principal.Service ==
      "eks.amazonaws.com"
    )
    error_message = "Cluster IAM trust policy is incorrect."
  }

  assert {
    condition = (
      jsondecode(aws_iam_role.node.assume_role_policy).Statement[0].Principal.Service ==
      "ec2.amazonaws.com"
    )
    error_message = "Worker node IAM trust policy is incorrect."
  }
}

run "reject_unrestricted_public_access" {
  command = plan

  variables {
    public_access_cidrs = ["0.0.0.0/0"]
  }

  expect_failures = [
    var.public_access_cidrs
  ]
}

run "reject_insufficient_cluster_subnets" {
  command = plan

  variables {
    cluster_subnet_ids = [
      "subnet-0123456789abcdef0"
    ]
  }

  expect_failures = [
    var.cluster_subnet_ids
  ]
}

run "reject_invalid_node_scaling" {
  command = plan

  variables {
    min_size     = 2
    desired_size = 1
    max_size     = 3
  }

  expect_failures = [
    aws_eks_node_group.this
  ]
}

run "reject_empty_public_access_cidrs" {
  command = plan

  variables {
    public_access_cidrs = []
  }

  expect_failures = [
    var.public_access_cidrs
  ]
}
