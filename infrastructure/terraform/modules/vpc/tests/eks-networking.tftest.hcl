mock_provider "aws" {}

variables {
  project_name         = "cloudcart"
  environment          = "dev"
  vpc_cidr             = "10.0.0.0/16"
  availability_zones   = ["us-east-1a", "us-east-1b"]
  public_subnet_cidrs  = ["10.0.1.0/24", "10.0.2.0/24"]
  private_subnet_cidrs = ["10.0.11.0/24", "10.0.12.0/24"]
}

run "default_networking_remains_restricted" {
  command = plan

  assert {
    condition = alltrue([
      for subnet in aws_subnet.public :
      subnet.map_public_ip_on_launch == false
    ])
    error_message = "Public IPv4 assignment must be disabled by default."
  }

  assert {
    condition = alltrue([
      for subnet in aws_subnet.private :
      subnet.map_public_ip_on_launch == false
    ])
    error_message = "Private IPv4 assignment must remain disabled."
  }

  assert {
    condition = alltrue([
      for subnet in aws_subnet.public :
      !contains(keys(subnet.tags), "kubernetes.io/role/elb")
    ])
    error_message = "Public ELB discovery tags must be absent by default."
  }

  assert {
    condition = alltrue([
      for subnet in aws_subnet.private :
      !contains(keys(subnet.tags), "kubernetes.io/role/internal-elb")
    ])
    error_message = "Private ELB discovery tags must be absent by default."
  }
}

run "eks_networking_explicit_opt_in" {
  command = plan

  variables {
    enable_public_subnet_ipv4     = true
    enable_kubernetes_subnet_tags = true
  }

  assert {
    condition = alltrue([
      for subnet in aws_subnet.public :
      subnet.map_public_ip_on_launch == true
    ])
    error_message = "Public subnets must support public IPv4 assignment."
  }

  assert {
    condition = alltrue([
      for subnet in aws_subnet.private :
      subnet.map_public_ip_on_launch == false
    ])
    error_message = "Private subnets must not assign public IPv4 addresses."
  }

  assert {
    condition = alltrue([
      for subnet in aws_subnet.public :
      lookup(subnet.tags, "kubernetes.io/role/elb", "") == "1"
    ])
    error_message = "Public ELB discovery tags are missing."
  }

  assert {
    condition = alltrue([
      for subnet in aws_subnet.private :
      lookup(subnet.tags, "kubernetes.io/role/internal-elb", "") == "1"
    ])
    error_message = "Private ELB discovery tags are missing."
  }
}
