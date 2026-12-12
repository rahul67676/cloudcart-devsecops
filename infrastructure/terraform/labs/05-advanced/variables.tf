variable "server_count" {
  description = "Number of CloudCart application servers"
  type        = number
  default     = 3

  validation {
    condition = (
      var.server_count >= 0 &&
      var.server_count <= 5 &&
      floor(var.server_count) == var.server_count
    )
    error_message = "Server count must be a whole number between 0 and 5."
  }
}
