terraform {
  backend "s3" {
    key          = "dev/terraform.tfstate"
    region       = "us-east-1"
    profile      = "cloudcart"
    encrypt      = true
    use_lockfile = true
  }
}
