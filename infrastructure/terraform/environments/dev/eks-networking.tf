variable "enable_public_subnet_ipv4" {
  description = "Opt in to public IPv4 assignment for development worker nodes"
  type        = bool
  default     = false
}

variable "enable_kubernetes_subnet_tags" {
  description = "Opt in to Kubernetes load balancer subnet discovery"
  type        = bool
  default     = false
}
