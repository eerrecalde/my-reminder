# 09: Fix npm tooling security advisories

**What to build:** Ding's build and development tooling uses compatible dependencies that address the identified `cross-spawn` and `minimatch` advisories, with the remaining risk and verification recorded.

**Blocked by:** None.

**Status:** ready-for-agent

- [x] Recheck the current advisories and resolved dependency paths. Address [GHSA-ghv9-86vm-4v8m / CVE-2026-137199](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) and [GHSA-g3hv-75wg-m249 / CVE-2026-118764](https://github.com/advisories/GHSA-g3hv-75wg-m249) with compatible updates, or document a concrete blocker and remaining exposure.
- [x] Review upstream compatibility and the changed lockfile and transitive graph. Avoid forcing an incompatible major version solely to suppress an advisory.
- [x] Run typecheck, lint, the full JavaScript tests, translation checks and applicable Android build and tests; exercise Windows tooling if a Windows environment is available, and explicitly report any unverified platform.
- [x] Repeat a suitable advisory check without disclosing the dependency inventory to a service unless separately authorised; record source, date, findings and limitations in the [security review](../preparation/security-review.md).
- [x] Follow the repository's feature-branch, review, commit, push and merge workflow; recheck the release artifact if the changes affect what ships.

## Context

On 1 December 2026, a local comparison of the npm lockfile against OSV's public archive matched `cross-spawn` 7.0.6 and development-only `minimatch` 10.2.6. The first advisory describes Windows command injection when untrusted arguments reach certain batch files; the second describes excessive CPU or memory use with hostile glob patterns. The published fixes at that time were `cross-spawn` 7.1.0 and `minimatch` 11.0.1; parent dependency compatibility must be checked rather than assumed. The `cross-spawn` lockfile entry is not marked development-only, although one path leads through React Native's debugger and development middleware. Neither package appeared in the version 4 release JavaScript source map; that is not proof about every build-tool path. The internal Play build was made on macOS.

On 2 December, Emiliano agreed to keep the existing one-person internal test running while these fixes are addressed separately. This decision is limited to that internal test; reassess risk and the final release before broader distribution.
