
## Local PostgreSQL recovery drill - 2026-12-24

### Backup method

- PostgreSQL logical backup using pg_dump.
- Custom archive format.
- Ownership and privilege restoration excluded.
- SHA-256 checksum generated and verified.
- Backup retained outside the Git repository.

### Recovery results

| Metric | Result |
|---|---|
| Backup size | 5.6 KB |
| Backup duration | 2 seconds |
| Observed recovery duration | 11 seconds |
| Original product count | 4 |
| Restored product count | 4 |
| Original order count | 3 |
| Restored order count | 3 |
| Products data comparison | Passed |
| Orders data comparison | Passed |
| Original application health | UP |

Recovery was performed in an isolated PostgreSQL container
with no external network or published ports.

The original database was not reset or overwritten.
The temporary recovery container was removed after verification.

No data loss was detected in the compared tables.
The observed recovery time is not a production RTO guarantee.

Database roles, privileges, continuous WAL archiving and
point-in-time recovery were not covered by this logical backup.
