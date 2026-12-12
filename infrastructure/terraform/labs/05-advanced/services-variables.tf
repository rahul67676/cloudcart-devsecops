variable "services" {
  description = "CloudCart application service configurations"

  type = map(object({
    port     = number
    replicas = number
  }))

  default = {
    frontend = {
      port     = 8080
      replicas = 2
    }

    backend = {
      port     = 3000
      replicas = 2
    }

    database = {
      port     = 5432
      replicas = 1
    }
  }
}
