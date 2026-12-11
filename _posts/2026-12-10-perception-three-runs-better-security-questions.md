---
layout: post
title: "Three Runs with Microsoft Perception: More Context, More Specific Security Decisions"
description: "Across five Azure subscriptions, Perception connected threat intelligence, workload discovery, and technical evidence to practical security decisions."
date: 2026-12-10 19:59:36 -0600
permalink: /2026/12/10/perception-three-runs-better-security-questions.html
categories: security Microsoft Azure threat-intelligence
linkedin_promote: true
linkedin_promote_date: 2026-12-15
linkedin_blurb: "I ran Microsoft Perception's Protect against a threat workflow three times across five Azure subscriptions. It identified an added candidate, investigated plausible alternatives, and produced increasingly specific patch and network checks."
---

I wanted to see how Microsoft Perception would turn a new threat into practical decisions across my enterprise-style Azure landing zone and workloads.

Across three **Protect against a threat** runs, it connected threat intelligence, reconnaissance, prioritized actions, detection proposals, and executive summaries in one workflow. The analysis covered **five accessible subscriptions**, identified the candidate I added, and became more specific as additional context became available.

The useful result was a connected investigation: which workloads matched the threat, which alternatives could be excluded, and what the patch and network owners should verify next.

For a deeper technical review, see [the companion article]({% post_url 2026-12-10-perception-threat-evidence-practitioner-playbook %}).

## What changed across the runs

The selected threat was **CVE-2026-142748**, a .NET Framework remote-code-execution vulnerability rated **Critical, CVSS 3.1 9.8** in [Microsoft's CNA record](https://cveawg.mitre.org/api/cve/CVE-2026-142748). The threat intelligence report described an ASP.NET runtime-compilation issue, giving reconnaissance a specific application profile to investigate.

| | Run 1 | Run 2 | Run 3 |
|---|---|---|---|
| My setup | Baseline; no deliberately vulnerable added lab | Intentionally vulnerable virtual machine (VM) behind a web application firewall (WAF); built-in protection active per my recollection | Same VM; relevant built-in and added custom rule disabled; direct Microsoft Defender for Endpoint (MDE) access enabled |
| Public/public-fronted candidates matching the reconnaissance scope | 0 | 1 | 1 |
| Separate Windows hosts with CVE associations | 2 | 2 | 2 |
| End-to-end analysis time | About 37 minutes | About 41 minutes | About 44 minutes |

I verified the times in Perception's session histories, from session start to the original all-specialists completion recap. Durations are approximate because recap timestamps display only minutes; later follow-up questions are excluded.

## It found the added candidate and investigated alternatives

The baseline established a useful distinction: no workload met the requested runtime and public-fronting criteria, while two separate Windows hosts retained CVE associations. That gave me a focused starting point.

After I added the lab VM, reconnaissance identified one qualifying candidate behind an Application Gateway. The candidate remained visible in the third run.

The investigation also worked through plausible alternatives. A public Linux game server had a genuine exposure recommendation, but it did not match this Windows/.NET Framework threat. Linux runner and function roles were excluded for similarly relevant reasons. The reports distinguished ASP.NET Core inventory from the affected .NET Framework application profile.

That breadth matters. I want an investigation that follows credible leads and explains exclusions, so the resulting action list stays relevant to the selected threat.

## Additional context made the work more actionable

By Run 3, reconnaissance reported **KB5139776** missing on the lab candidate. [Microsoft's update article](https://support.microsoft.com/help/5139776) explicitly maps that .NET Framework update for Windows Server 2022 to the CVE.

That changed the patch discussion from a general recommendation into a concrete verification task: confirm the installed runtime, check the applicable or superseding update, install it, and verify activation.

Network findings became more specific too. The reports described the gateway-to-private-backend route and source restrictions, while inspected effective rules clarified direct-ingress boundaries for the other Windows hosts. Those details help assign the right checks to application and network owners.

The analysis also considered business consequence. Run 1 connected one CVE-linked host to vault secret-read authorization. That was a useful conditional access finding, not evidence of secret retrieval. Its omission from later rankings is something I would reconcile, alongside the changed host priority order.

## Why the summary and technical reports both matter

The reports themselves are technical. Runtime inventory, ingress configuration, patch assessments, identity permissions, and detection logic serve different specialists.

The executive summary brings those findings together for decisions about priority, ownership, and next steps. The detailed reports provide the supporting evidence for implementation. I found that combination particularly useful: a brief leadership discussion could lead directly to a specific technical task.

Each run completed that coordinated analysis in roughly 40 minutes across five accessible subscriptions. That included intelligence, reconnaissance, prioritization, detection engineering, and reporting—not just a summary of the threat article.

For the next review, I would use this short brief in a document or ticket:

```text
Threat and affected business service:
Candidate and supporting evidence:
Direct fix and complementary controls:
Owner and next verification:
Evidence required to close the action:
```

I plan a fourth run after patching through Azure Update Manager, potentially initiated through Perception if available and authorized, with both WAF controls enabled again. I want to compare the resulting patch, network, and detection findings.

My conclusion: Perception successfully connected a broad threat question to an identified candidate and increasingly concrete actions, with an executive summary supported by technical detail.

## AI cost

**Copilot usage for both articles: 439.03 AI credits, approximately $4.39**, through December 11, 07:51 CST. Research, drafting, review, and revisions share one session, so an equal allocation is **about $2.20 per article**, not a separately measured cost. This is usage value, not necessarily an invoice charge; the snapshot covers work before publication. [Accounting and pricing](https://github.com/x3nc0n/x3nc0n.github.io/blob/main/COST.md).
