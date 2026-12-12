variable "port_mappings" {
  description = "CloudCart dynamic port mappings"

  type = map(object({
    internal = number
    external = number
  }))

  default = {
    primary = {
      internal = 80
      external = 18091
    }

    secondary = {
      internal = 80
      external = 18092
    }
  }
}
