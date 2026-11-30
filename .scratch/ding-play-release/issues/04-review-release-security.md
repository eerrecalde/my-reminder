# 04: Review release security and dependencies

**What to build:** Emiliano has a current, evidence-based security assessment for Ding's proposed Play release and can decide how to handle findings.

**Blocked by:** None (can start immediately).

**Status:** resolved

- [x] Reassess changes since the previous focused review, including data handling, permissions, exported components and Setup links.
- [x] Generate the resolved Android release runtime dependency graph and check applicable versions against suitable advisory sources; repeat relevant JavaScript dependency checks.
- [x] Investigate applicable findings and document fixes or explicit risk decisions, along with review scope and limitations.
- [x] Record actual release artifact and signing checks that must be completed in ticket 05.

## Comments

29 November 2026: [Partial review](../preparation/security-review.md) records the source reassessment, resolved Android graph, OSV finding and ticket 05 handoff. The npm advisory check was blocked by automatic approval review; the Okio finding still needs a tested fix or explicit owner risk decision. The dependency and findings criteria remain open.

30 November 2026: Downloaded the public OSV npm archive and matched the lockfile locally without sending dependency metadata. The review records the matching development-only minimatch advisory, the Android Okio finding, provisional deferrals and limitations. Ticket 05 must obtain a release decision on Okio, repeat applicable checks and inspect the actual Play artifacts.
