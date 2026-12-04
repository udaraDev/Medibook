# MediBook CI Governance and Deployment Isolation Policy

## Purpose

This repository (`udaraDev/Medibook`) separates continuous integration verification from container publication and live Oracle Cloud Infrastructure (OCI) deployment while phased SRE hardening pull requests are integrated cleanly onto `main`.

## Permanent Safeguards Enforced by PR #1

1. **No Automatic Push-to-Deploy:** `.github/workflows/deploy.yml` has been removed from the active branch head so pushes or merges to `main` cannot trigger unreviewed container builds, GitHub Container Registry (GHCR) writes, or SSH deployments to OCI. *(The original workflow remains preserved solely as read-only historical commits in upstream Git history.)*
2. **Non-Deploying Governance CI Only:** `.github/workflows/ci-governance-baseline.yml` runs strictly on `pull_request` (`main`) and `workflow_dispatch`, enforces top-level `permissions: {}` with job-scoped `contents: read`, pins all actions to 40-character commit SHAs (`persist-credentials: false`), sets explicit `timeout-minutes` (`5–10` min) and `concurrency` controls for `$0` GitHub Free usage budgets, and generates ephemeral test secrets at runtime without accessing production credentials.
3. **No Registry Publishing or Production Secrets:** `packages: write`, GHCR image pushes, and live deployment actions (`appleboy/ssh-action`, `appleboy/scp-action`, `OCI_*` secrets) remain blocked from `.github/workflows/` until subsequent hardening PRs pass verification and a dedicated fail-closed release gate reaches `ELIGIBLE`.
4. **Deferred SRE Workflows:** Additional quality, security scanning, SBOM/release-gate, and manual digest-pinned rollback workflows will be introduced sequentially only after their prerequisite application, container, migration, disaster recovery, and observability implementations are reviewed and merged.

## Original Team Attribution

All existing application architecture, domain models, frontend pages, and academic documentation remain the work of the University of Ruhuna `EC8208` MediBook project contributors as credited in [README.md](../README.md).
