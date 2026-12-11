---
layout: post
title: "Three Runs with Microsoft Perception: From Threat Intelligence to Better Security Decisions"
description: "A five-subscription demo shows where Perception connected threat intelligence to useful decisions—and where the evidence still needed a human."
date: 2026-12-10 19:59:36 -0600
permalink: /2026/12/10/perception-three-runs-better-security-questions.html
categories: security Microsoft Azure threat-intelligence
linkedin_promote: true
linkedin_promote_date: 2026-12-15
linkedin_blurb: "I ran Microsoft Perception's Protect against a threat workflow three times across a five-subscription demo. The useful result wasn't a bigger finding count. It was a sharper distinction between an applicable threat, an unrelated exposure, and evidence we still needed. Part 1: the decisions, the value, and the limits."
---

A critical CVE is not a work plan.

It doesn't tell me which application actually uses the affected runtime, whether a public gateway reaches it, or which missing control changes the business consequence. And a dashboard full of red does not answer those questions either.

I ran Microsoft Perception's **Protect against a threat** workflow three times against my enterprise-style demo landing zone and workloads. The accessible scope covered **five Azure subscriptions**. I changed the setup between runs, including adding an intentionally vulnerable candidate and enabling direct endpoint access for the third run.

The useful result was not proof that everything was protected. It was a more focused set of decisions: which workload deserved attention, which tempting findings did not fit this threat, and what evidence was still missing.

This is Part 1, the leadership-friendly case study. [Part 2 walks through the technical evidence and a reusable review worksheet]({% post_url 2026-12-10-perception-threat-evidence-practitioner-playbook %}).

## What I actually evaluated

In these runs, Perception produced five kinds of output: **threat intelligence, reconnaissance, prioritized posture actions, detection proposals, and an executive summary**. That's the product value I can discuss from evidence—not an invented description of its internals or a promise about availability or licensing.

The selected threat concerned **CVE-2026-142748**, a .NET Framework remote-code-execution vulnerability. Microsoft's published CNA record rates it **Critical, CVSS 3.1 9.8**. The supplied intelligence reports describe a request-path issue involving ASP.NET runtime page compilation. That is a more specific question than “find anything running .NET.” [V1; E1]

My evidence is fifteen author-provided demo report exports, five per run. I did not independently replay their underlying collector queries. The exports do **not** document tenant exploit attempts, successful exploitation, compromise, or measured end-to-end execution times. The posture reports explicitly say they did not perform an activity assessment. [E2]

Keep four things separate:

1. What I intended to configure.
2. What the reports say they observed.
3. What public vendor documentation corroborates.
4. What I infer we should do next.

Flatten those into one confident story and you can make almost any demo look better than it was.

## Three runs, three different evidence pictures

I recall running these at roughly **noon, 3 PM, and 5 PM Central on December 10**. Those are approximate operator recollections, not stopwatch data. Reconnaissance collection timestamps are separate artifacts; they do not establish workflow start or finish times. Part 2 preserves that distinction.

These are three selected report sets from a live demo day, not the only Perception runs I performed. Other demos and tangential deployments were happening too. I'll keep unrelated noise out of the story, without assuming every difference between exports was caused by my intended scenario change.

| Question | Run 1: baseline | Run 2: added candidate | Run 3: changed setup and visibility |
|---|---|---|---|
| My intended setup | No deliberately added vulnerable lab workload | Added candidate, with intended built-in WAF protection | Same built-in rule off; added custom rule also off; direct endpoint access enabled |
| Qualifying public/public-fronted candidates reported | **0** | **1** | **1** |
| Separate Windows hosts with Defender CVE associations | **2** | **2** | **2** |
| Detection proposals delivered | **0** | **2** | **1** |
| Deploy-ready detections | None delivered | **0** | **0** |
| Exploit-specific initial-access detection | Deferred | Deferred | Deferred |

*Candidate, posture, and detection counts come from different report populations; do not add them together.* [E2–E4]

The baseline did **not** mean “no vulnerable assets.” Two Windows machines still had CVE associations. It meant reconnaissance found no workload meeting both its requested runtime-class and public-fronting criteria. That is a useful narrowing of the question, not a clean bill of health.

For privacy, I'll call the added candidate **CVE-LAB**, the directory-role-signaled host **DIRECTORY**, and the other CVE-linked host **SCANNER**.

### The WAF comparison needs an asterisk

My recollection is that Run 2 was covered by a built-in WAF rule. I believe that was the protection in place. For Run 3, that same rule was off, and I had added a custom rule—also off—based on a Microsoft blog.

The Run 2 export records the CVE-named **custom** rule and a fail-closed custom rule as disabled. That does not, by itself, disprove my intended **managed-rule** protection. They are different controls. But the exports do not verify the built-in rule's identity, version, enabled state, effective association, or request outcomes either. [E5]

So this was **not a controlled proof of protection with WAF on versus off**. Source restrictions also remained in the reported configuration. “A relevant rule was off” is not equivalent to “the application was open to everyone.”

That caveat doesn't erase the demo. It tells me exactly what a stronger next experiment must preserve.

## Where Perception earned its place

### It narrowed without throwing away consequence

Reconnaissance excluded a public Linux game server from this Windows/.NET Framework threat question. The game server still had a real internet-exposure recommendation. It simply wasn't the right finding to fill this particular action list. Linux function and runner roles were other useful exclusions. [E6]

That's the kind of restraint I want. A threat-driven workflow should not become an excuse to dump every outstanding recommendation into a report.

Meanwhile, posture analysis kept the two separately CVE-linked Windows hosts in view. In Run 1 it connected SCANNER to **secret-read authorization on a vault** and an expiration-related recommendation. That changes the consequence question: if that host were compromised, what might its identity be allowed to reach?

It did **not** establish secret retrieval, misuse, or compromise. And the vault action's disappearance from later ranked lists does not mean someone fixed it. It remains a reconciliation question. [E7]

### It made the next verification more concrete

Run 3 reported **KB5139776** missing on CVE-LAB. Microsoft's public update article explicitly associates that .NET Framework update for Windows Server 2022 with this CVE. A separate missing Windows Server update, **KB5143584**, was also reported; I am not treating that second package as independently verified CVE-specific remediation. [V2; E8]

That's more useful than a generic “patch Windows” instruction. It gives the patch owner something specific to validate: installed runtime, applicable update or superseding update, installation, and activation.

The report also said `rebootPending=false`. That is not evidence that the required update was installed or that a full restart occurred. A negative flag is not a completion receipt.

The ranked antivirus/signature recommendations have value as adjacent defense. They are **not the fix for the compiler flaw**. I want that distinction to survive the executive slide.

### It exposed uncertainty instead of manufacturing a detection

Run 1 delivered no detection proposals. Run 2 delivered two needing tuning; Run 3 delivered one needing tuning. Every run deferred the exploit-specific initial-access rule because the mechanism was not sufficiently grounded for that detection. [E4]

I consider that restraint useful. Shipping a plausible-looking rule is easy. Demonstrating that it is bound to the right telemetry, detects the intended behavior, and has tolerable noise is the work.

More visibility did not produce monotonically more proposals. Nor did it prove better detection efficacy. The proposal logic and available grounding changed. Part 2 explains why the apparent **67% → 33% “coverage”** decline is proposal-label accounting, not an efficacy score.

## The speed story is less tab switching—not a stopwatch claim

The positive case for Perception here is **consolidation and time-to-understanding**: one workflow brought the intelligence, candidate discovery, prioritized controls, detection engineering, and executive explanation into a set of artifacts I could compare.

Across five accessible subscriptions, that let me ask more focused questions about runtime, ingress, identity consequence, and patch evidence instead of treating each as an unrelated queue.

I have no defensible “X minutes,” “N times faster,” or saved-analyst-hours number. Five subscriptions are the accessible scope, not a quantified enterprise estate or a scale benchmark. The value is visible in the work products; its elapsed-time advantage was not measured.

There were handoff problems too. Run 3 reconnaissance had a current candidate and missing-update evidence, while posture still treated that candidate's applicability as unresolved or historical. Graph-derived “public” labels for the other Windows hosts also needed reconciliation with reconnaissance and effective ingress rules. [E9]

That's where a human reviewer earns their place: reconcile the underlying evidence before turning a polished summary into an authorization to act.

## What I would ask for in the next review

Here's the leadership brief I'd use. It works in a document or a ticket; no premium Copilot tier is required.

```text
Threat decision:
Which business service could be affected, and on what evidence?

Scope:
What was accessible? What was not assessed?

Action:
What fixes the underlying issue?
Which other controls reduce consequence but do not replace that fix?

Confidence:
What is observed, operator-recalled, inferred, or still unknown?

Closure:
Who owns verification, and which artifact proves completion?
```

I plan a **fourth run** after patching through Azure Update Manager, potentially initiated through Perception if that path is available and authorized, with **both built-in and custom WAF rules enabled again**. That is a future experiment, not completed work or a guaranteed product integration.

Changing patch and WAF state together would support an operational assurance check, not isolate which change caused a result. I do not need to weaken either control to get useful evidence. I need preserved configuration, update/restart verification, healthy data sources, and explicit success criteria.

My takeaways:

1. **Reward relevant exclusions.** Fewer distractions can be more useful than more findings.
2. **Separate association, exposure, attempt, and compromise.** None automatically proves the next.
3. **Demand closure evidence.** A recommendation, an absent row, and a completed fix are different things.
4. **Use Perception to sharpen decisions—not outsource judgment.** These runs made the investigation more coherent. They did not make uncertainty disappear.

## AI cost

**Blog production estimate: $1.00**—research **$0.40**, drafting **$0.30**, review **$0.30**, using this blog's [flat accounting model]({{ '/COST.md' | relative_url }}). This is an editorial allowance, not a token/model invoice or Perception run cost.

For source-build context, the public [DeepSeismic infrastructure ledger, pinned revision, lines 9–20](https://github.com/Spava-Corp/deepseismic2-infra/blob/a3d9ec6d8f94add9fe40bfcd165383eb5b2d5636/COST.md#L9-L20) contains ten priced historical AI-session rows that sum to **$19.50**. That is only a documented subset for one demo repository—not the cost of the tested estate, this lab, or these Perception runs. Public source code is not proof of the exact tested deployment. I have no complete estate-build or Perception-run cost to report; the historical subtotal is not added to blog production.

## Sources and evidence notes

**Public references**

- **V1:** [Microsoft CNA record for CVE-2026-142748](https://cveawg.mitre.org/api/cve/CVE-2026-142748): affected product, network code injection, CVSS severity. Detailed compilation mechanism above is attributed to the supplied intelligence exports.
- **V2:** [Microsoft KB5139776](https://support.microsoft.com/help/5139776): .NET Framework update for Windows Server 2022 and explicit CVE mapping.
- [Application Gateway WAF documentation](https://learn.microsoft.com/en-us/azure/web-application-firewall/ag/ag-overview): policy association, modes, and actions.

**Demo-export references:** supplied author reports, not publicly hosted raw telemetry. Line ranges refer to the supplied Markdown exports; Run 1 uses the base report names, Run 2 the `(1)` suffix, Run 3 the `(2)` suffix. Identifying filenames and infrastructure details are intentionally omitted.

- **E1:** All runs, `threat_intelligence_report`, threat description and gaps; Run 1 lines 13–56, Run 2 lines 13–58, Run 3 lines 13–58.
- **E2:** `prioritization_response`: Run 1 lines 9–15, 85–92; Run 2 lines 7, 73–79; Run 3 lines 23–30, 78–92.
- **E3:** `reconnaissance_report`: Run 1 lines 5–35; Run 2 lines 5–15, 56–58; Run 3 lines 5–23.
- **E4:** `detection_report`: all runs lines 8–22; Run 1 lines 25–72; Run 2 lines 343–351; Run 3 lines 198–228.
- **E5:** Run 2 `reconnaissance_report` lines 29–32; Run 2 `prioritization_response` line 76; Run 3 `reconnaissance_report` lines 7, 23, 38.
- **E6:** Run 1 `reconnaissance_report` lines 20–35 and `prioritization_response` lines 33–34, 91; Run 3 `reconnaissance_report` lines 29–33.
- **E7:** Run 1 `prioritization_response` lines 28–29, 40–57, 85–90; Run 2 lines 24–25; Run 3 lines 23–24.
- **E8:** Run 3 `reconnaissance_report` lines 23, 37–40; `prioritization_response` lines 44, 66, 80, 88.
- **E9:** Run 2 `reconnaissance_report` line 58 versus `prioritization_response` lines 29, 51, 76–77; Run 3 `prioritization_response` lines 29, 80–92.
