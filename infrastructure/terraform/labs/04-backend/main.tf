terraform {
  required_version = ">= 1.5.0"
}

resource "terraform_data" "backend_demo" {
  input = {
    project     = "CloudCart"
    environment = "development"
    purpose     = "Backend and state locking practical"
  }
}

output "backend_information" {
  value = terraform_data.backend_demo.output
}
