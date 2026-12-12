module "development" {
  source = "../../modules/application"

  application_name = "cloudcart"
  environment      = "development"
  port             = 3000
  replicas         = 1
}

module "production" {
  source = "../../modules/application"

  application_name = "cloudcart"
  environment      = "production"
  port             = 8080
  replicas         = 5
}
