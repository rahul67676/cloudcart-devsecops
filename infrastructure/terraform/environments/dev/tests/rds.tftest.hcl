mock_provider "aws" {}

variables {
  aws_account_id = "123456789012"
}

run "rds_disabled_by_default" {
  command = plan

  assert {
    condition     = length(module.rds) == 0
    error_message = "RDS must be disabled by default."
  }

  assert {
    condition     = output.rds_enabled == false
    error_message = "RDS enabled output must be false."
  }

  assert {
    condition     = output.rds_endpoint == null
    error_message = "Disabled RDS must not expose an endpoint."
  }
}

run "rds_explicitly_enabled" {
  command = plan

  variables {
    enable_rds = true
  }

  assert {
    condition     = length(module.rds) == 1
    error_message = "Exactly one RDS module must be enabled."
  }

  assert {
    condition     = output.rds_enabled == true
    error_message = "RDS enabled output must be true."
  }

  assert {
    condition     = output.rds_identifier == "cloudcart-dev-postgres"
    error_message = "Unexpected development database identifier."
  }

  assert {
    condition     = output.rds_database_name == "cloudcart"
    error_message = "Unexpected database name."
  }

  assert {
    condition     = output.rds_port == 5432
    error_message = "Unexpected PostgreSQL port."
  }
}
