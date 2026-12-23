locals {
  public_subnets = zipmap(
    var.availability_zones,
    var.public_subnet_cidrs
  )

  private_subnets = zipmap(
    var.availability_zones,
    var.private_subnet_cidrs
  )
}

resource "aws_subnet" "public" {
  for_each = local.public_subnets

  vpc_id                  = aws_vpc.this.id
  availability_zone       = each.key
  cidr_block              = each.value
  map_public_ip_on_launch = var.enable_public_subnet_ipv4

  tags = merge(
    local.common_tags,
    {
      Name = "${local.name_prefix}-public-${each.key}"
      Tier = "public"
    },
    var.enable_kubernetes_subnet_tags ? {
      "kubernetes.io/role/elb" = "1"
    } : {}
  )
}

resource "aws_subnet" "private" {
  for_each = local.private_subnets

  vpc_id                  = aws_vpc.this.id
  availability_zone       = each.key
  cidr_block              = each.value
  map_public_ip_on_launch = false

  tags = merge(
    local.common_tags,
    {
      Name = "${local.name_prefix}-private-${each.key}"
      Tier = "private"
    },
    var.enable_kubernetes_subnet_tags ? {
      "kubernetes.io/role/internal-elb" = "1"
    } : {}
  )
}
