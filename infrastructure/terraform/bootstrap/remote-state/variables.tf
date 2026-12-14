variable "aws_region" {
  description = "AWS region for CloudCart remote state"
  type        = string
  default     = "us-east-1"

  validation {
    condition     = var.aws_region == "us-east-1"
    error_message = "CloudCart remote state must use us-east-1."
  }
}

variable "aws_profile" {
  description = "AWS CLI authentication profile"
  type        = string
  default     = "cloudcart"
}

variable "aws_account_id" {
  description = "Expected AWS account ID"
  type        = string

  validation {
    condition     = can(regex("^[0-9]{12}$", var.aws_account_id))
    error_message = "AWS account ID must contain exactly 12 digits."
  }
}
