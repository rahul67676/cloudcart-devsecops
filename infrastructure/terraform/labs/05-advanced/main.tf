resource "terraform_data" "app_server" {
  count = var.server_count

  input = {
    name        = "cloudcart-app-${count.index + 1}"
    environment = "development"
    port        = 8080
    index       = count.index
  }
}
