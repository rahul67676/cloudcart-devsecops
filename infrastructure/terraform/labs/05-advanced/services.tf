resource "terraform_data" "service" {
  for_each = var.services

  input = {
    name        = "cloudcart-${each.key}"
    service     = each.key
    port        = each.value.port
    replicas    = each.value.replicas
    environment = "development"
  }
}
