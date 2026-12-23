resource "aws_vpc_security_group_ingress_rule" "database_from_eks" {
  count = var.enable_eks && var.enable_rds ? 1 : 0

  security_group_id = module.vpc.database_security_group_id

  referenced_security_group_id = module.eks[0].cluster_security_group_id

  description = "Allow PostgreSQL traffic from CloudCart EKS workers"

  from_port   = 5432
  to_port     = 5432
  ip_protocol = "tcp"
}
