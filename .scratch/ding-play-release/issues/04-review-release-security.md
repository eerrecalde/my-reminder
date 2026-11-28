# 04: Review release security and dependencies

**What to build:** Emiliano has a current, evidence-based security assessment for Ding's proposed Play release and can decide how to handle findings.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [ ] Reassess changes since the previous focused review, including data handling, permissions, exported components and Setup links.
- [ ] Generate the resolved Android release runtime dependency graph and check applicable versions against suitable advisory sources; repeat relevant JavaScript dependency checks.
- [ ] Investigate applicable findings and document fixes or explicit risk decisions, along with review scope and limitations.
- [ ] Record actual release artifact and signing checks that must be completed in ticket 05.
