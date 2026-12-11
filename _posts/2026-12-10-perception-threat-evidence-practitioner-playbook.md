---
layout: post
title: "The Perception Threat Playbook: Follow the Evidence Past the Summary"
description: "A technical walkthrough of three Perception runs: runtime applicability, effective ingress, endpoint visibility, patch proof, and detections that still need tuning."
date: 2026-12-10 19:59:36 -0600
permalink: /2026/12/10/perception-threat-evidence-practitioner-playbook.html
categories: security Microsoft Azure detection-engineering
linkedin_promote: true
linkedin_promote_date: 2026-12-17
linkedin_blurb: "A public gateway isn't proof of application reachability. An MDE extension isn't proof of healthy device telemetry. And 67% proposal coverage isn't 67% protection. Part 2 of my Microsoft Perception case study follows the evidence across three runs—with a copy-paste analyst worksheet."
---

The most dangerous word in a threat review is **“therefore.”**

The VM has a public-exposure label; therefore the vulnerable application is reachable. The endpoint query returned nothing; therefore nothing happened. The report says two of two phases covered; therefore we have the whole attack chain.

Those are three different ways to skip the evidence.

In [Part 1]({% post_url 2026-12-10-perception-three-runs-better-security-questions %}), I covered the decision-making value of three Microsoft Perception **Protect against a threat** runs across five accessible Azure subscriptions in my demo estate. Here is the practitioner version: what each evidence source answered, what it couldn't answer, and how I'd turn the output into a reviewable work plan.

The product's observed contribution was substantial: intelligence, reconnaissance, prioritized posture actions, detection proposals, and executive summaries in one workflow. The discipline is not to mistake those related outputs for a single, fully reconciled observation.

## Start with provenance, not a score

I reviewed fifteen author-provided exports—five per run—not independently replayed collector queries or captured attack telemetry. Public vendor sources corroborate the CVE and one update mapping. They do not attest to the tested tenant.

The run sequence was:

1. **Baseline:** no deliberately added vulnerable lab workload.
2. **Added candidate:** an intentionally vulnerable Windows candidate with intended built-in WAF protection.
3. **Changed setup:** that built-in rule off, an added custom rule also off, and direct endpoint access enabled.

Those are my operator descriptions. Report observations get their own column:

These exports were selected from a day with other Perception runs and concurrent, sometimes unrelated deployments. They are not isolated, synchronized experimental snapshots. Collection freshness and intervening activity are alternative explanations to check when counts, rankings, or inventory change—not explanations I can assume without corroboration.

| Evidence population | Run 1 | Run 2 | Run 3 |
|---|---|---|---|
| Qualifying public/public-fronted candidates | 0 | 1 | 1 |
| Separately CVE-linked Windows hosts | 2 | 2 | 2 |
| Detection proposals delivered / deploy-ready | 0 / none | 2 / 0 | 1 / 0 |

These are not interchangeable populations. Run 2 posture additionally inspected seven Azure VM records, two Application Gateways, and three managed-server records. That isn't a comparable estate census across all runs; the inventories can overlap. Don't add them into a made-up scale denominator. [E1]

### The timestamps are not a benchmark

I recall the runs at approximately noon, 3 PM, and 5 PM Central on December 10. The reconnaissance **collection** timestamps were:

- Run 1: December 10, **18:27:11 UTC**.
- Run 2: December 10, **22:30:33 UTC**.
- Run 3: December 11, **00:03:37 UTC**.

Those timestamps describe a different artifact from my recalled launch times. They aren't start/end pairs, and their spacing isn't execution duration. Run 3's next-day UTC timestamp is still the evening of December 10 Central. Six-day and fourteen-day detection-grounding windows likewise describe historical lookbacks, not processing time. [E2]

The qualitative speed value is consolidating evidence into something I can reason about. A benchmark would additionally need workflow start/end times, retries, source freshness, comparable tasks, and a manual baseline.

## 1. Define the affected application before chasing exposure

The selected intelligence record stayed at the same catalog version across the runs. The changing findings should not be casually attributed to a changing threat. [E3]

Microsoft's [CNA record](https://cveawg.mitre.org/api/cve/CVE-2026-142748) identifies **CVE-2026-142748** as .NET Framework network code injection, rated **CVSS 3.1 9.8 Critical**. The supplied intelligence describes request-path characters affecting generated compiler directives during ASP.NET runtime page compilation. That detailed mechanism is report-sourced here.

The distinctions matter:

- **.NET Framework is not ASP.NET Core.** Run 3 found ASP.NET Core inventory on the two separately CVE-linked Windows hosts. That alone does not establish affected Framework/WebForms usage—or prove Framework isn't co-installed.
- **Windows Server plus an `iis` backend-pool name is candidacy evidence, not guest attestation.** Exact enabled features, application mapping, and runtime compilation still needed verification on CVE-LAB.
- **A worker name in a hunt isn't an affected-product list.** A PHP process name in a source query does not make PHP vulnerable to this Framework flaw.
- **A real exposure can be irrelevant to this CVE.** Linux GAME, RUNNER, FUNCTION, and SYSLOG roles were useful near misses. Their exclusion was scoped, not an assertion that those resources were safe. [E4]

That last point is a genuine strength of the reports. They didn't equate “internet-facing” with “belongs in this threat's remediation list.”

## 2. Trace the route; don't trust a “public” label

CVE-LAB had no reported public IP on its NIC. The configured path was:

```text
Public HTTPS listener :443
    -> Application Gateway / associated policy to verify
    -> private backend HTTP :80
    -> actual IIS site and affected runtime: still to verify
```

The reported restrictions allowed an approved single-source address at ingress and gateway-subnet traffic to the backend. I've omitted addresses and identifying resource names. This is a configuration sketch, not a captured successful request path. Backend health and application response were not established. [E5]

DIRECTORY and SCANNER exposed another useful discrepancy. Posture carried graph-derived public-IP/customer-facing labels, while reconnaissance did not classify them as public candidates. In Run 3, inspected effective NIC rules denied direct internet ingress and allowed internal traffic; gateway-origin access was still unresolved. [E6]

Don't declare one report the winner. Ask whether they evaluated the same route, time, and definition of exposure. A graph label, direct NIC ingress, gateway routing, guest listener, and application prerequisite answer different questions.

### WAF evidence has several rungs

I believe Run 2's intended CVE protection came from a built-in rule. The export explicitly shows the CVE-named **custom** rule and fail-closed custom rule disabled. That is not necessarily a contradiction: a managed rule could be separate. But the exports don't verify that built-in rule's identity, version, enabled state, association, exclusions, or outcomes. For Run 3, my stated change was the same built-in rule off plus an added custom rule also off. The exported evidence does not establish a controlled protection differential. [E5]

[Microsoft's Application Gateway WAF documentation](https://learn.microsoft.com/en-us/azure/web-application-firewall/ag/ag-overview) is the interpretation guide, not proof of this deployment:

| Evidence | What I can conclude |
|---|---|
| Policy is Enabled/Prevention | Configured enforcement mode—not complete CVE protection |
| Applicable rule/version, exclusions, and effective association | Better configuration evidence—not a request outcome |
| Rule match | Something matched—not necessarily a terminal block |
| Correlated terminal blocked transaction | That request was blocked there—not every variant or bypass |
| Allowed request or HTTP success | A request outcome—not successful exploitation |
| Correlated application and endpoint evidence | A basis to investigate execution—not automatic wider compromise |

None of the supplied reports includes request-level WAF outcomes establishing attempts or blocking. A FUNCTION response of **403** in Run 3 is not attribution to a CVE rule. Source restrictions also persisted, so a denied request could fail before the interesting application path. [E4–E5]

I would preserve effective configuration and transaction correlation before making a protection claim. I would not disable defenses just to make the experiment more dramatic.

## 3. Separate endpoint access from device evidence

My setup change was **direct endpoint access enabled for Run 3**. It would be inaccurate to rewrite that as “Run 2 had no MDE.”

Run 2 reconnaissance already observed an `MDE.Windows` extension. Detection authoring also described live-schema observations and a six-day grounding check. Run 3 used fourteen-day grounding but still lacked the relevant worker-parent sample. [E7]

Keep this ladder intact:

```text
Extension present
    != successful onboarding
    != healthy current sensor
    != analyst/query access
    != usable events for this device
    != populated fields for this detection
```

Microsoft documents [DeviceProcessEvents](https://learn.microsoft.com/en-us/defender-xdr/advanced-hunting-deviceprocessevents-table) as MDE-populated data. Unavailable service, permissions, freshness, retention, device mapping, field population, and overly narrow predicates can all matter when interpreting empty results. An extension observation doesn't settle them.

Crucially, Run 3's missing-KB discovery came through **ARM/Azure Resource Graph patch and assessment metadata**, not demonstrated endpoint causality. Reconnaissance still lacked a matching software-inventory row for CVE-LAB. I cannot credit MDE with discovering that patch simply because access changed in the same run. [E7]

Nor can I turn an empty authoring cohort into “no attack.” The posture reports did not perform an activity assessment.

## 4. Read the patch evidence separately from the action ranking

Run 3 reported two missing updates on CVE-LAB:

| Update | Evidence-bounded interpretation |
|---|---|
| **KB5139776** | Reported missing .NET Framework update; [Microsoft's update article](https://support.microsoft.com/help/5139776) explicitly maps it to CVE-2026-142748 for Windows Server 2022 |
| **KB5143584** | Separately reported missing Windows Server security update; not independently mapped to this CVE in this review |

The Framework update covers version families 3.5, 4.8, and 4.8.1. That package description does not prove which features are enabled on this guest. A Critical CVE and an Important-classified update are different fields, not inherently inconsistent. [E8]

The source intelligence calls for the applicable update and a **full computer restart**, not just an IIS restart or app-pool recycle. `rebootPending=false` proves neither installation nor completion of that restart. Validate applicability, supersedence, installation evidence, and actual boot completion.

Meanwhile, the ranked actions focused on antivirus/signature hardening for the separately CVE-linked Windows hosts. Useful payload defense; **not a compiler-vulnerability patch**.

Why wasn't the lab's direct fix cleanly promoted into the same action list? Run 3 posture still treated its current applicability as unresolved or historical, and its baseline excluded update/code/IaC categories and omitted managed-device update campaigns. That is a scope and handoff limitation to reconcile—not evidence that the candidate was fixed or irrelevant. [E8]

## 5. Treat detection output as engineering work, not a protection percentage

Here is the accounting behind the tempting headline:

| Detection report field | Run 1 | Run 2 | Run 3 |
|---|---|---|---|
| Behavioral clusters | 3 | 3 | 3 |
| Delivered proposals | 0 | 2 | 1 |
| Exact technique-label overlap | 0/3 | 2/3 (67%) | 1/3 (33%) |
| Claimed phase coverage | 0/2 | 2/2 | 1/2 |
| Deploy-ready | None | 0; two need tuning | 0; one needs tuning |

**These are proposal-label counts, not measured recall, precision, efficacy, or estate coverage.** The two-phase denominator covers **Execution and Discovery**. Initial Access, T1190, remains deferred in every run even though it appears in the appendices. Run 2's “2/2” is not full kill-chain protection. [E9]

### The rules changed too

Run 2 proposed an IIS-worker-to-shell behavior and an identity-discovery behavior. Run 3 retained a shell proposal but withheld discovery candidates for insufficiently confirmed data.

The retained shell logic wasn't identical:

- Run 2 used worker/shell **filenames**; Run 3 used **version-description metadata**. That changes assumptions about renaming, localization, and populated fields. File description is not signature attestation.
- Run 2 exclusions were **device plus exact command**; Run 3 exclusions were **command-only**, potentially suppressing the same command across devices.
- Both considered URI text in a command, with slightly different predicates. URI text does not prove a connection or download.
- Delivered proposals used hourly schedules with one-hour ingestion lookbacks. Those are proposed settings, not measured alert latency or evidence of deployment. [E10]

Run 2's authoring notes report synthetic parser regressions passing. That supports the parser shapes exercised, not tenant attack sensitivity. Empty grounding and authoring cohorts left noise and worker-specific field population unresolved; Moderate/High noise estimates were estimates, not measured false-positive rates.

This is why fewer proposals can be an honest outcome. It isn't proof that detection improved or regressed. The useful next step is population validation and tuning, not arguing over a generated percentage.

## 6. Reconcile what summaries compress

Three details deserve an explicit handoff ticket:

1. **A conditional consequence disappeared.** Run 1 ranked SCANNER's vault secret-read authorization and an expiration issue. Later lists omitted that action. No evidence establishes remediation, secret retrieval, or misuse.
2. **Priority order reversed.** Run 1 favored SCANNER's verified authorization consequence; later runs put DIRECTORY first. Evidence selection and consequence judgment influenced the order. Treat ranking as explained judgment, not a stable numerical truth.
3. **Summary language got stronger.** Run 2's summary described exploitation activity “against” the runtime; its intelligence report more cautiously described Microsoft **investigating activity linked to** the CVE. Preserve the narrower wording and don't transplant global intelligence into the demo tenant. [E11]

Likewise, a posture “public exploit” flag and an intelligence report with no supplied public proof-of-concept are different source fields. Neither gives me permission to invent a payload or claim an observed exploit.

All three intelligence exports had no qualifying extracted IOCs. An empty indicator set is not complete indicator protection. Behavioral proposals are not campaign IOCs just because a metadata field labels their strategy that way. [E3; E10]

## Steal this evidence worksheet

This is a reusable review method, not a promise of Perception access on any particular license. It works with a text editor, a ticket, and authorized read-only evidence. No premium Copilot tier, attack payload, or infrastructure mutation required.

```text
Threat / vendor advisory:
Operator-described change:
Collection time and source freshness:
Accessible scope / inaccessible scope:

Candidate definition:
  Runtime/product evidence:
  Guest application prerequisites still unknown:
  Positive CVE associations:
  Exclusions, and why they are threat-specific:

Effective route:
  Public listener -> gateway -> backend -> application:
  Source restrictions / alternate paths:
  WAF rule identity, version, state, exclusions, association:
  Terminal action and correlated outcome evidence:

Endpoint evidence:
  Extension / onboarding / health / access / device mapping:
  Required populated fields and relevant cohort:
  Empty result: exact population, window, possible explanations:

Direct fix:
  Applicable or superseding update:
  Installed-state and full-restart evidence:
  Adjacent hardening kept separate:

Detection:
  Hypothesis / data binding / exclusions / measured noise:
  Draft, tuning required, validated, or deployed:
  Coverage denominator and explicitly deferred behavior:

Decision:
  Observation versus inference:
  Cross-report conflicts and omitted prior findings:
  Owner / next artifact / completion criterion:
```

For a future fourth run, I plan to patch through Azure Update Manager, possibly initiated through Perception if available and authorized, and have **both built-in and custom WAF rules enabled**. No integration guarantee or completed remediation is implied. Changing both controls is an operational assurance check, not causal isolation.

I'd compare preserved configuration, guest/update/restart evidence, endpoint health, and report reconciliation. I'd also capture real start/end times if I want a speed claim next time. I do not need to turn protection off to improve the evidence.

My bottom line: Perception made a sprawling threat question more coherent across the accessible estate. The reports' useful exclusions, conditional consequences, and withheld detections are part of that value. **The final deliverable isn't the prettiest summary. It's a decision whose evidence survives review.**

## AI cost

**Blog production estimate: $1.00**—research **$0.40**, drafting **$0.30**, review **$0.30**, under the blog's [flat model]({{ '/COST.md' | relative_url }}). This is not an actual token/model invoice or Perception run charge.

The supporting public [DeepSeismic infrastructure COST.md, pinned revision, lines 9–20](https://github.com/Spava-Corp/deepseismic2-infra/blob/a3d9ec6d8f94add9fe40bfcd165383eb5b2d5636/COST.md#L9-L20) has ten priced historical AI-session rows: **$0.40 + $0.60 + $1.50 + $6.00 + $3.00 + $2.00 + $1.50 + $2.00 + $1.00 + $1.50 = $19.50**. Later unpriced entries mean this is a documented subset, not a complete build total. It does not price the tested estate, the lab, or Perception, and a public repository does not establish the exact deployed tenant. I am not adding this historical amount again to the blog ledger. Complete estate-build and Perception-run costs are unavailable.

## Evidence notes

Public vendor links appear beside the claims they support. Detailed mechanism and restart guidance are attributed to the supplied intelligence reports; missing patch and configuration observations are attributed to demo exports, not independent live validation.

Report references below use plain names and physical Markdown line ranges. Run 1 uses base filenames, Run 2 the `(1)` suffix, Run 3 the `(2)` suffix. The exports are author-provided, not public raw telemetry; internal evidence links and identifying filename prefixes are intentionally omitted.

- **E1 — Populations:** `reconnaissance_report`: Run 1 lines 5–35, Run 2 lines 5–15, 56–58, Run 3 lines 5–23. `prioritization_response`: Run 1 lines 11, 40, 63; Run 2 lines 7, 73–74; Run 3 lines 7, 23–24, 78.
- **E2 — Timing:** `reconnaissance_report`: Run 1 line 5, Run 2 line 15, Run 3 line 15. `detection_report`: Run 2 lines 161, 303; Run 3 line 159.
- **E3 — Intelligence boundaries:** all runs, `threat_intelligence_report` lines 5–7; Run 1 lines 13–56, 170–176; Run 2 lines 13–58, 128–134; Run 3 lines 13–58, 176–182.
- **E4 — Applicability and near misses:** Run 1 `reconnaissance_report` lines 19–35; Run 2 lines 23, 38–40; Run 3 lines 23, 29–39. Run 1 `threat_intelligence_report` line 98; Run 3 `prioritization_response` line 78.
- **E5 — Candidate route/WAF:** Run 2 `reconnaissance_report` lines 29–32, 54–58 and `prioritization_response` line 76; Run 3 `reconnaissance_report` lines 7, 23, 35–40.
- **E6 — Exposure conflict:** Run 2 `reconnaissance_report` line 58 versus `prioritization_response` lines 29, 51, 76–77; Run 3 `prioritization_response` lines 29, 82.
- **E7 — Endpoint context:** Run 2 `reconnaissance_report` line 39; `detection_report` lines 161–162, 303–304. Run 3 `reconnaissance_report` lines 23, 37–40; `detection_report` lines 159–160. Activity limits: `prioritization_response`, Run 1 line 92, Run 2 line 79, Run 3 line 92.
- **E8 — Direct fix and handoff:** Run 3 `reconnaissance_report` lines 23, 37–40; `prioritization_response` lines 44, 66, 80, 88–92. Restart guidance: `threat_intelligence_report`, Run 1 lines 90–91, Run 2 line 93, Run 3 lines 96–97.
- **E9 — Delivery and denominators:** all runs, `detection_report` lines 8–22; Run 1 lines 25–72, 83–117; Run 2 lines 343–351, 362–396; Run 3 lines 198–228, 239–273.
- **E10 — Detection implementation and grounding:** Run 2 `detection_report` lines 82–106, 121–173, 206–248, 270–304; Run 3 lines 81–104, 119–171, 198–228.
- **E11 — Consequence, ranking, summary:** Run 1 `prioritization_response` lines 28–29, 40–57, 85–90; Run 2 lines 24–25, 74; Run 3 lines 23–24. Run 2 `summary` line 7 versus `threat_intelligence_report` lines 13, 44.
