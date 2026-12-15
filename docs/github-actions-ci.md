# CloudCart - GitHub Actions CI

## Stage 10 Implementation Summary

Date: December 15, 2026

## Objective

Implement automated continuous integration,
application testing, infrastructure validation,
container testing and CI security controls.

## Workflow Architecture

| Workflow | Purpose |
|---|---|
| Backend CI | PostgreSQL integration, API and concurrency tests |
| Frontend CI | ESLint, production build and artifact verification |
| Docker CI | Backend and frontend matrix image builds |
| Terraform CI | Formatting, validation and mock-provider tests |
| Compose Integration CI | Full application runtime integration |
| Secure Configuration CI | Repository variable and secret validation |
| PR Quality Gate | Repository validation and quality gate |
| Reusable Repository Validation | Shared required-file validation |

Seven workflows execute independently.
One workflow is invoked through workflow_call.

## Workflow Triggers

Six independent workflows support pull requests
targeting main and pushes to main.

Secure Configuration CI runs on main pushes
and manual execution, not pull requests.

Manual workflow execution is also configured.

## Backend Testing

- PostgreSQL service container
- Database schema and seed initialization
- Restricted application database role
- 28 API tests
- Inventory concurrency testing
- Overselling prevention verification
- API coverage reporting
- Temporary test configuration cleanup

Observed API coverage:

- Line coverage: 81.40%
- Branch coverage: 73.47%
- Function coverage: 91.67%

Coverage thresholds are not enforced.

## Frontend Testing

- Dependency installation using npm ci
- ESLint validation
- Production build
- Build artifact publication
- SHA256 checksum generation
- Independent artifact download and verification

## Docker CI

- Backend and frontend build matrix
- Independent matrix failure behavior
- GitHub Actions build caching
- Non-root runtime user validation
- Container healthcheck configuration validation

Images are built for CI validation.
Registry publishing is not implemented in this stage.

## Terraform CI

- Recursive formatting verification
- Provider initialization without remote backend
- Terraform configuration validation
- Mock AWS provider tests
- Four tests passed
- Linux and Windows provider lock checksums

CI does not provision AWS resources.

## Runtime Integration

- Isolated Docker Compose project
- Temporary PostgreSQL credentials
- Database, backend and frontend health validation
- Nginx endpoint validation
- Backend readiness validation
- Product API integration
- Seeded product verification
- Runtime test report publication
- Always-executed cleanup

## CI Security Controls

- Least-privilege workflow permissions
- Disabled checkout credential persistence
- Full commit SHA pinning for external actions
- Repository variables
- Protected demonstration secret
- Secret masking
- Gitleaks staged-change scanning
- Workflow execution timeouts
- Concurrency cancellation
- No real AWS credentials required for CI

## Reusable Workflows

The reusable validation workflow receives
a validation-context input and returns
a validation-result output.

The caller quality gate evaluates both
the reusable job status and its output.

Repository validation checks 13 required files.

Functional CI jobs are evaluated separately.

## Practical Failure and Recovery Testing

Pull request: #8

Negative test commit: c2cd0de

The frontend Dockerfile was intentionally
removed on an isolated test branch.

Observed results:

- Five successful checks
- Four failed checks
- Missing Dockerfile detected
- Reusable validation failed
- Repository quality gate failed
- Frontend Docker build failed
- Compose runtime integration failed

Recovery commit: 7b4ed01

- Original Dockerfile restored
- Git blob integrity verified
- Nine successful pull request checks
- Zero failed pull request checks

Merge commit: 2142a4c

Post-merge verification:

- Seven successful independent workflows
- Ten successful CI jobs
- Zero failed jobs

Temporary local and remote test branches
were safely deleted after merging.

## Dependabot

GitHub Actions dependency updates are checked
weekly, with a maximum of five open
version-update pull requests.

Five automated update branches and five
pull requests were observed.

A representative pull request was inspected.

Proposed updates:

- actions/checkout: 7.0.1
- actions/download-artifact: 8.0.2
- actions/setup-node: 7.2.0
- docker/build-push-action: 7.4.0
- docker/setup-buildx-action: 4.4.1

No dependency updates were merged.
Major-version compatibility review remains pending.

## Branch Protection

Classic branch protection was configured for main.

Nine required checks were selected:

1. Backend Integration Tests
2. Frontend Quality and Build
3. Frontend Artifact Verification
4. Docker Build - backend
5. Docker Build - frontend
6. Terraform Validation and Tests
7. CloudCart Runtime Integration
8. Reusable Repository Checks / Validate CloudCart Repository
9. Repository Quality Gate

Secure Configuration CI is excluded because
it does not execute on pull requests.

GitHub reported that protection rules are not
enforced under the current private repository plan.

The repository remains private.

Manual CI verification is used before merging.
This does not replace enforced branch protection.

## Outstanding Limitations

- Branch protection enforcement unavailable.
- Dependabot major-version upgrades require review.
- Coverage thresholds are not enforced.
- Terraform security findings remain open.
- Ten distinct Terraform findings were previously recorded.
- Full live Terraform state restoration was not tested.
- AWS billing and budget configuration were deferred.
- Container registry publishing and deployment are pending.
- CI success does not establish production readiness.
- Windows Git directory cleanup warnings occurred.
  Branch deletion succeeded, but the warning cause
  was not independently established.

## Stage Outcome

The Stage 10 GitHub Actions CI learning scope
has been implemented and practically verified,
subject to the documented limitations.

Final documentation CI verification is pending.

Next planned stage: Jenkins CI/CD.
