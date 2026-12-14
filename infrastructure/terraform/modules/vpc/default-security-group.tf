resource "aws_default_security_group" "restricted" {
  vpc_id = aws_vpc.this.id

  ingress = []
  egress  = []

  tags = merge(
    local.common_tags,
    {
      Name = "${local.name_prefix}-default-restricted-sg"
      Tier = "restricted"
    }
  )
}
