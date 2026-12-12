terraform {
  required_version = ">= 1.5.0"
}

resource "terraform_data" "application" {
  input = {
    name        = "CloudCart"
    environment = "development"
    version     = "2.0.0"
  }

  triggers_replace = "2.0.0"

  lifecycle {
    create_before_destroy = true
    prevent_destroy       = false
  }
}

output "application_details" {
  value = terraform_data.application.output
}
