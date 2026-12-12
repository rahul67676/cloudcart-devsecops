resource "terraform_data" "configuration" {
  input = "config-v2"
}

resource "terraform_data" "service" {
  input = "CloudCart API Service"

  lifecycle {
    replace_triggered_by = [
      terraform_data.configuration
    ]
  }
}
