resource "docker_image" "nginx" {
  name         = "nginx:alpine"
  keep_locally = true
}

resource "docker_container" "dynamic_demo" {
  name  = "cloudcart-dynamic-demo"
  image = docker_image.nginx.image_id

  dynamic "ports" {
    for_each = var.port_mappings

    content {
      internal = ports.value.internal
      external = ports.value.external
      ip       = "127.0.0.1"
    }
  }
}
