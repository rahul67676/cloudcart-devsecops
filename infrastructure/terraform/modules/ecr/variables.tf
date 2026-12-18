variable "repository_names" {
  description = "Names of the private ECR repositories."
  type        = set(string)

  validation {
    condition = (
      length(var.repository_names) > 0 &&
      alltrue([
        for name in var.repository_names :
        can(regex("^[a-z0-9]+([._/-][a-z0-9]+)*$", name))
      ])
    )

    error_message = "Provide at least one valid lowercase ECR repository name."
  }
}

variable "tagged_image_retention" {
  description = "Maximum number of tagged images retained per repository."
  type        = number
  default     = 10

  validation {
    condition = (
      var.tagged_image_retention >= 1 &&
      floor(var.tagged_image_retention) == var.tagged_image_retention
    )

    error_message = "Tagged image retention must be a positive integer."
  }
}

variable "untagged_image_expiration_days" {
  description = "Number of days before untagged images become eligible for expiration."
  type        = number
  default     = 7

  validation {
    condition = (
      var.untagged_image_expiration_days >= 1 &&
      floor(var.untagged_image_expiration_days) == var.untagged_image_expiration_days
    )

    error_message = "Untagged image expiration must be a positive integer."
  }
}

variable "tags" {
  description = "Additional tags applied to ECR repositories."
  type        = map(string)
  default     = {}
}
