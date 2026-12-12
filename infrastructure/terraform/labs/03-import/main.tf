resource "docker_container" "nginx" {
  name  = "cloudcart-terraform-import"
  image = "nginx:alpine"

  ports {
    internal = 80
    external = 18090
    ip       = "127.0.0.1"
    protocol = "tcp"
  }

  lifecycle {
    ignore_changes  = [env]
    prevent_destroy = true
  }
}
