mock_provider "aws" {}

variables {
  identifier = "cloudcart-dev-postgres"

  private_subnet_ids = [
    "subnet-0123456789abcdef0",
    "subnet-0123456789abcdef1"
  ]

  database_security_group_id = "sg-0123456789abcdef0"
}

run "secure_database_configuration" {
  command = plan


  assert {
    condition = contains(
      aws_db_instance.this.enabled_cloudwatch_logs_exports,
      "postgresql"
    )

    error_message = "PostgreSQL logs must be exported."
  }

  assert {
    condition     = aws_db_instance.this.performance_insights_enabled
    error_message = "Performance Insights must be enabled."
  }

  assert {
    condition = (
      aws_db_instance.this.performance_insights_retention_period == 7 &&
      aws_db_instance.this.database_insights_mode == "standard"
    )

    error_message = "Use standard Database Insights with seven-day retention."
  }

  assert {
    condition     = aws_db_instance.this.iam_database_authentication_enabled
    error_message = "IAM database authentication must be enabled."
  }

  assert {
    condition     = aws_db_instance.this.storage_encrypted
    error_message = "Database storage must be encrypted."
  }

  assert {
    condition     = !aws_db_instance.this.publicly_accessible
    error_message = "Database must not be publicly accessible."
  }

  assert {
    condition     = !aws_db_instance.this.multi_az
    error_message = "Development must use Single-AZ deployment."
  }

  assert {
    condition     = aws_db_instance.this.manage_master_user_password
    error_message = "Master credentials must be AWS-managed."
  }

  assert {
    condition     = aws_db_instance.this.max_allocated_storage == 0
    error_message = "Storage autoscaling must be disabled."
  }

  assert {
    condition     = aws_db_instance.this.deletion_protection
    error_message = "Database deletion protection must be enabled."
  }

  assert {
    condition     = aws_db_instance.this.backup_retention_period == 7
    error_message = "Database backup retention must be seven days."
  }

  assert {
    condition     = !aws_db_instance.this.skip_final_snapshot
    error_message = "Final database snapshot must be required."
  }

  assert {
    condition     = aws_db_instance.this.storage_type == "gp3"
    error_message = "Database must use gp3 storage."
  }

  assert {
    condition     = aws_db_instance.this.allocated_storage == 20
    error_message = "Development database must use 20 GiB storage."
  }

  assert {
    condition     = aws_db_instance.this.instance_class == "db.t4g.micro"
    error_message = "Unexpected development instance class."
  }

  assert {
    condition     = aws_db_instance.this.engine == "postgres"
    error_message = "Database engine must be PostgreSQL."
  }

  assert {
    condition     = aws_db_instance.this.engine_version == "17.12"
    error_message = "Unexpected PostgreSQL version."
  }

  assert {
    condition = anytrue([
      for parameter in aws_db_parameter_group.this.parameter :
      parameter.name == "rds.force_ssl" &&
      parameter.value == "1"
    ])

    error_message = "PostgreSQL SSL enforcement must be enabled."
  }

  assert {
    condition = (
      toset(aws_db_subnet_group.this.subnet_ids) ==
      var.private_subnet_ids
    )

    error_message = "Database must use the supplied private subnets."
  }

  assert {
    condition = (
      toset(aws_db_instance.this.vpc_security_group_ids) ==
      toset([var.database_security_group_id])
    )

    error_message = "Database must use the supplied security group."
  }
}

run "reject_invalid_storage" {
  command = plan

  variables {
    allocated_storage = 10
  }

  expect_failures = [
    var.allocated_storage
  ]
}

run "reject_insufficient_subnets" {
  command = plan

  variables {
    private_subnet_ids = [
      "subnet-0123456789abcdef0"
    ]
  }

  expect_failures = [
    var.private_subnet_ids
  ]
}

run "reject_invalid_identifier" {
  command = plan

  variables {
    identifier = "INVALID--DATABASE"
  }

  expect_failures = [
    var.identifier
  ]
}

run "reject_invalid_engine_version" {
  command = plan

  variables {
    engine_version = "15.1"
  }

  expect_failures = [
    var.engine_version
  ]
}
