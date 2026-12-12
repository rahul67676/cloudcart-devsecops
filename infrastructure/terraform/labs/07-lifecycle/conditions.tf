variable "environment" {
  type    = string
  default = "development"
}

resource "terraform_data" "validated_application" {
  input = {
    name        = "CloudCart"
    environment = var.environment
  }

  lifecycle {
    precondition {
      condition = contains(
        ["development", "staging", "production"],
        var.environment
      )
      error_message = "Environment must be development, staging or production."
    }

    postcondition {
      condition     = self.output.name == "CloudCart"
      error_message = "Application name must be CloudCart."
    }
  }
}

output "validated_application" {
  value = terraform_data.validated_application.output
}
