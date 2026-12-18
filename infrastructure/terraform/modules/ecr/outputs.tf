output "repository_names" {
  description = "Names of the ECR repositories."

  value = {
    for name, repository in aws_ecr_repository.this :
    name => repository.name
  }
}

output "repository_arns" {
  description = "ARNs of the ECR repositories."

  value = {
    for name, repository in aws_ecr_repository.this :
    name => repository.arn
  }
}

output "repository_urls" {
  description = "URLs used to tag and publish Docker images."

  value = {
    for name, repository in aws_ecr_repository.this :
    name => repository.repository_url
  }
}

output "registry_ids" {
  description = "AWS registry IDs associated with the repositories."

  value = {
    for name, repository in aws_ecr_repository.this :
    name => repository.registry_id
  }
}
