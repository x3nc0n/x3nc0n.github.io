---
layout: post
title: "What the Perception Reports Showed as I Added Context"
description: "The technical findings from three Perception runs: workload applicability, gateway routing, patch metadata, and detection proposals."
date: 2026-12-10 19:59:36 -0600
permalink: /2026/12/10/perception-threat-evidence-practitioner-playbook.html
categories: security Microsoft Azure detection-engineering
linkedin_promote: true
linkedin_promote_date: 2026-12-17
linkedin_blurb: "The technical companion to my three-run Microsoft Perception case study: how the reports identified an added candidate, separated Framework from Core, traced ingress, and surfaced a relevant missing update. Includes the detection changes and a compact review template."
---

The most useful technical result from my three Microsoft Perception runs was the progression from workload discovery to specific verification tasks.

Across **five accessible Azure subscriptions**, **Protect against a threat** combined intelligence, reconnaissance, prioritized posture actions, detection proposals, and executive summaries. [Part 1 covers the leadership view]({% post_url 2026-12-10-perception-three-runs-better-security-questions %}); here I focus on what practitioners can use.

## The comparison

| | Run 1 | Run 2 | Run 3 |
|---|---|---|---|
| My setup | Baseline; no deliberately vulnerable added lab | Added vulnerable VM; built-in WAF protection active per my recollection | Same VM; relevant built-in and added custom rule off; direct endpoint/MDE access enabled |
| Scoped public/public-fronted candidates | 0 | 1 | 1 |
| Separate CVE-linked Windows hosts | 2 | 2 | 2 |
| Detection proposals | 0 | 2 | 1 |
| End-to-end analysis time | About 37 minutes | About 41 minutes | About 44 minutes |

I checked each matching Perception session's start time and original all-specialists completion recap. Recap times have minute-level precision; later follow-up questions are excluded. These are elapsed workflow times, not the short response-level "Done in" badges.

## Finding the relevant workload

[Microsoft's CNA record](https://cveawg.mitre.org/api/cve/CVE-2026-142748) identifies **CVE-2026-142748** as a Critical .NET Framework remote-code-execution vulnerability. The supplied intelligence describes request-path handling during ASP.NET runtime page compilation.

Reconnaissance applied that profile across different workload types. It excluded Linux game, runner, function, and syslog roles. The game server's internet exposure remained a separate valid concern; it simply was not an application match for this threat.

Run 3 also distinguished **ASP.NET Core inventory from .NET Framework** on the two separately CVE-linked hosts. Core inventory alone did not establish affected Framework usage or exclude co-installation.

The added Windows Server candidate was identified in Runs 2 and 3. Its gateway backend configuration and deployment context supported investigation; the next guest check is the actual IIS application, enabled Framework features, and runtime-compilation use.

That is useful investigative breadth: the reports considered plausible alternatives and explained why some belonged outside this particular remediation scope.

## From public front end to specific network checks

The lab VM had no reported public NIC address. Reconnaissance described this configured route:

```text
Public HTTPS listener :443
  -> Application Gateway
  -> private backend HTTP :80
  -> IIS application/runtime to verify
```

Reported restrictions allowed an approved source at ingress and gateway-subnet traffic to the backend. Run 3's inspected effective NIC rules also clarified that the two other Windows hosts denied direct internet ingress while allowing internal traffic.

For the WAF comparison, Run 2's disabled custom rules were separate from the built-in protection I recall using. My Run 3 change disabled the relevant built-in rule and left the added custom rule disabled too. The next verification is the effective rule/version, exclusions, and gateway/listener/path association, followed by correlated request outcomes. [Microsoft's WAF documentation](https://learn.microsoft.com/en-us/azure/web-application-firewall/ag/ag-overview) explains those policy and action distinctions.

## Patch metadata made the next action concrete

Run 3 reconnaissance reported **KB5139776** missing on the lab candidate. [Microsoft explicitly maps that Windows Server 2022 .NET Framework update to this CVE](https://support.microsoft.com/help/5139776).

The finding came from **ARM/Azure Resource Graph patch and assessment metadata**, giving the patch owner a specific package to investigate. I would verify the installed runtime, applicable or superseding update, installation state, and full computer restart required by the supplied intelligence guidance. The reported `rebootPending=false` flag does not establish installation or a completed restart.

Antivirus/signature recommendations for the two separately CVE-linked hosts complement that work as payload defense; they do not replace the Framework update.

I enabled direct endpoint access for Run 3. Run 2 already recorded an `MDE.Windows` extension, so extension presence and the access change are distinct. Per-device onboarding, sensor health, identity mapping, and populated fields remain useful checks. Microsoft's [DeviceProcessEvents reference](https://learn.microsoft.com/en-us/defender-xdr/advanced-hunting-deviceprocessevents-table) documents the MDE process data used for this kind of investigation.

## Detection proposals became a focused engineering task

The reports delivered **0, 2, and 1 proposals** respectively. None was deploy-ready; delivered proposals needed tuning, and all three runs deferred an exploit-specific initial-access rule pending better mechanism grounding.

Run 2 proposed IIS-worker-to-shell behavior and identity discovery. Run 3 retained a shell proposal and withheld discovery candidates where data confirmation was insufficient. The shell logic also changed:

- Run 2 classified processes by filename; Run 3 used version-description metadata.
- Run 2 exclusions paired a device with an exact command; Run 3 exclusions were command-only, broadening their scope.

Those details make the reports useful for review. I would validate worker-field population, localization assumptions, exclusions, and benign activity before deployment. An empty grounding cohort does not measure detection efficacy, and proposal counts alone do not describe improvement or regression.

## Findings for the next run

Three less obvious findings deserve follow-up. First, Run 1's vault secret-read authorization added a conditional consequence to one host's priority; later omission is not confirmed remediation or evidence of theft. Second, the host ranking changed, making the supporting consequence analysis worth retaining. Third, Run 3 reconnaissance had current candidate/patch evidence while posture still treated applicability as unresolved or historical. Graph-derived public labels also differed from reconnaissance's classifications.

I would reconcile those source, scope, and freshness differences in the next review. The executive summary is useful for assigning the work; the technical reports provide the details needed to complete it.

This template summarizes the technical review:

```text
Threat/advisory and accessible scope:
Candidate: runtime, application, CVE association:
Excluded alternatives and reasons:
Route: listener -> gateway -> backend -> application:
WAF: effective rule, association, correlated outcome:
Endpoint: device health, access, populated fields:
Fix: applicable update, installed state, full restart:
Detection: hypothesis, exclusions, tuning, validation:
Owner, next evidence, completion criterion:
```

My planned fourth run follows Azure Update Manager patching, potentially initiated through Perception if available and authorized, with both WAF controls enabled again. I will compare patch activation, effective routing, endpoint health, and report consistency.

Each workflow completed in approximately 37–44 minutes, combining the four specialist tasks and consolidated reporting. The practical contribution was increasingly specific evidence and actions across five accessible subscriptions, supported by both an executive summary and detailed technical reports.

## AI cost

**Recorded Copilot usage for both articles: 404.11 AI credits, approximately $4.04**, across 122 GPT-6.1 Sol calls through December 10, 20:55 CST. That includes research, drafting, review, and revisions. An equal allocation is **about $2.02 per article**, not separately metered work. This is usage value, not an invoice charge; included credits may cover it. [Accounting and pricing]({{ '/COST.md' | relative_url }}).

**Source-build context:** the [DeepSeismic infrastructure COST.md](https://github.com/Spava-Corp/deepseismic2-infra/blob/a3d9ec6d8f94add9fe40bfcd165383eb5b2d5636/COST.md#L9-L20) has ten priced historical AI-session rows: **$0.40 + $0.60 + $1.50 + $6.00 + $3.00 + $2.00 + $1.50 + $2.00 + $1.00 + $1.50 = $19.50**. Later unpriced entries make this a documented subset, not the complete estate, lab, or Perception cost. Complete estate-build and Perception-run costs are unavailable; this historical amount is not added to blog production.

## Sources and evidence notes

Public vendor links accompany the supported claims. Timing comes from the matching Perception session histories. Supplied exports use base report names for Run 1, `(1)` for Run 2, and `(2)` for Run 3:

- `threat_intelligence_report`: mechanism and update/restart guidance.
- `reconnaissance_report`: scope, candidate/exclusion findings, gateway configuration, extension presence, and Run 3 patch assessment.
- `prioritization_response`: persistent CVE associations, effective ingress, signature controls, vault authorization, rankings, and applicability scope.
- `detection_report`: proposal readiness, deferred initial access, query identity/exclusions, and grounding checks.
- `summary`: executive synthesis.

Raw exports, internal links, and identifying infrastructure details are not reproduced.
