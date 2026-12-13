# GitHub Security Checklist

## Repository target

- Dependency graph enabled.
- Dependabot alerts, security updates, grouped security updates, and monthly grouped version updates enabled. `.github/workflows/dependabot-auto-merge.yml` queues auto-merge only for Dependabot's minor and patch pull requests, so they merge once `site` passes; major updates are merged by hand. It runs only on Dependabot's pull requests, never on a schedule.
- CodeQL default setup enabled for JavaScript/TypeScript.
- Secret scanning and push protection enabled if the repository/plan supports them; verify status after activation.
- Private vulnerability reporting enabled and the public `SECURITY.md` points to it.
- Workflow token default remains read-only.
- Actions allow only GitHub-owned actions and explicitly approved third-party actions; every workflow reference is pinned to a reviewed full commit SHA.
- The baseline check (`bash scripts/check-baseline.sh`, run by `.github/workflows/baseline-check.yml` on pull requests and `main`) enforces in-repository what settings cannot: required policy files present, no secret-style files tracked, SHA-pinned actions, a top-level `permissions:` block in every workflow, and no `pull_request_target`. It needs no secrets and is not a required check.
- Workflows from untrusted external contributors require approval and receive no repository secrets.
- `main` ruleset requires a pull request, the exact current `site` validation check with branches up to date, and resolved conversations; zero approving reviews avoids single-maintainer lockout.
- Squash merge only; head branches are deleted after merge. "Allow auto-merge" and "Always suggest updating pull request branches" are on. Auto-merge is turned on for a pull request only with the maintainer's approval, because it merges to production as soon as `site` passes. The one standing exception, approved by the maintainer on December 13, 2026, is Dependabot's minor and patch updates, queued by the workflow above.
- Force pushes and deletion of `main` are blocked. The ruleset's only bypass is the Organization admin role in pull-request mode (a pull request can be merged past a broken check; direct pushes stay blocked), for documented emergencies.

## Organization 2FA staged rollout

Do not activate organization-wide 2FA until TJ explicitly approves all stages:

1. Inventory members and outside collaborators who do not have 2FA.
2. Confirm recovery codes and at least two usable factors (preferably passkey/hardware key plus backup) for every owner.
3. Review which members, collaborators, forks, tokens, and automations would lose access when enforcement removes noncompliant accounts.
4. Designate and test a trusted emergency organization owner on a separate secured identity.
5. Schedule the change, notify affected people, record rollback/escalation contacts, and obtain TJ's written approval.
6. Enable enforcement, verify membership and critical integrations, and record the post-change snapshot.

## Emergency bypass use

Use owner bypass only to restore a broken production path or repair a ruleset that prevents legitimate maintenance. Record who used it, when, why, the exact commit/settings changed, validation evidence, and when normal protections were restored. Never use bypass for convenience.
