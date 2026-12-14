provider "aws" {
  region  = "us-east-1"
  profile = "cloudcart"

  default_tags {
    tags = {
      Project     = "CloudCart"
      Environment = "development"
      ManagedBy   = "Terraform"
    }
  }
}
