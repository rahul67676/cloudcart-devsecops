variable "enable_monitoring" {
  description = "Enable CloudCart monitoring"
  type        = bool
  default     = true
  nullable    = false
}

resource "terraform_data" "monitoring" {
  count = var.enable_monitoring ? 1 : 0

  input = {
    name        = "cloudcart-monitoring"
    tool        = "Prometheus"
    port        = 9090
    environment = "development"
  }
}

output "monitoring_enabled" {
  value = var.enable_monitoring
}

output "monitoring_id" {
  value = one(terraform_data.monitoring[*].id)
}
