terraform {
  required_version = ">= 1.5.0"

  required_providers {
    local = {
      source  = "hashicorp/local"
      version = "~> 2.5"
    }
  }
}

provider "local" {}

resource "local_file" "cloudcart_info" {
  filename = "${path.module}/cloudcart-info.txt"

  content = <<-EOT
    Application: CloudCart
    Environment: Development
    Managed By: Terraform
    Project: DevSecOps
    Stage: 9
  EOT
}

output "generated_file" {
  description = "Path of the Terraform-managed file"
  value       = local_file.cloudcart_info.filename
}
