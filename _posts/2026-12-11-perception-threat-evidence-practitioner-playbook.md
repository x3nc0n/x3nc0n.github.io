---
layout: post
title: "How Perception connected the evidence on a private IIS VM"
description: "Across three runs and five Azure subscriptions, Perception narrowed a patch-week search to one gateway-backed IIS lab candidate, surfaced a .NET Framework update lead, and kept an unsupported detection out of the handoff."
date: 2026-12-11 00:00:00 -0600
permalink: /2026/12/11/perception-threat-evidence-practitioner-playbook.html
categories: security Microsoft Azure detection-engineering
linkedin_promote: true
linkedin_promote_date: 2026-12-11
linkedin_blurb: "Perception searched five Azure subscriptions, set aside a visible Linux host that didn’t fit the advisory, and found the path from a public HTTPS listener to a private IIS lab VM. It also surfaced a .NET Framework patch lead and held back a detection that lacked supporting data. Here’s what made that investigation useful and what I’d verify before closing the ticket."
---

December patch week brought several Windows web-server advisories that could all show up in an IIS ticket. But IIS is the web server, not the application runtime, and those advisories didn’t all apply to the same workloads. For NemesIIS, my scoping question was: Which IIS applications actually use the affected classic ASP.NET component, how could traffic reach them, and what evidence would I need to decide whether to patch or investigate further?

## Patch-week context: three advisories, three different checks

[CERT-EU’s advisory](https://cert.europa.eu/publications/security-advisories/2026-024/) covers three issues that could land in the same IIS ticket. The December 8 **NemesIIS** advisory, [CVE-2026-142748](https://msrc.microsoft.com/update-guide/vulnerability/CVE-2026-142748), concerns classic ASP.NET runtime compilation on .NET Framework. The December 8 **IIS2Bleed** issue (CVE-2026-145705) concerns information disclosure in HTTP.sys, the Windows HTTP component beneath IIS. The December 10 emergency update (CVE-2026-105519) concerns an IIS application access restriction bypass that depends on configuration. The [Cyber Security Agency of Singapore](https://www.csa.gov.sg/alerts-and-advisories/alerts/al-2026-180/) reported active exploitation of NemesIIS and the emergency IIS flaw, but didn’t make that claim for IIS2Bleed. That’s advisory context, not evidence of exploitation in my environment. My investigation covered NemesIIS only.

## What I wanted Perception to connect

I used Microsoft Perception’s **Protect against a threat** workflow to go from an advisory to an investigation I could act on. The workflow’s specialists use the advisory to establish what software and conditions matter, then check that against cloud inventory. They can follow a configured ingress path from a public frontend to a private workload and bring in patch assessments and endpoint telemetry where available. The value for me was seeing those pieces together: why an asset was a candidate, what evidence supported that assessment, and what still needed checking before I could close the ticket.

## How I tested it

I ran the workflow three times across the five Azure subscriptions I could access. A **subscription** is an Azure management boundary; looking across five meant I didn’t have to assume the relevant workload lived in any one of them. I ran it once against the existing environment to establish a baseline. Before Run 2, I deliberately added the NemesIIS lab VM, a known Windows/IIS workload behind Azure Application Gateway with no public network interface (NIC). I wanted a known candidate to check against the baseline and a way to see whether Perception would trace the gateway’s public HTTPS listener to its private IIS backend rather than rely on a public IP on the VM itself.

## 1. Perception searched broadly without making every exposed asset a match

Run 1 reported no matching candidates behind a public frontend. Runs 2 and 3 each reported one: the lab VM I’d added. The useful result was that the lab candidate appeared in both later runs without everything else in inventory becoming a match.

The Linux game server is my favorite example. Its exposure was worth tracking, but it didn’t match a vulnerability in classic ASP.NET on Windows .NET Framework. The runner, function, and syslog assets weren’t matches either. I’d keep the game server’s exposure in a separate ticket. A **public frontend** tells me traffic can enter at a public-facing resource; it doesn’t tell me the workload behind it runs the affected component. Perception kept those two questions separate.

## 2. Perception kept the runtime question open where inventory couldn’t answer it

Two other Windows hosts were associated with the CVE in all three runs, but their inventory showed ASP.NET Core. That was useful evidence, just not decisive. **Classic ASP.NET** runs on Windows **.NET Framework**. **Runtime compilation** means the application can compile some of its files when it needs them rather than compiling everything before deployment. NemesIIS concerns that layer in classic ASP.NET. **ASP.NET Core** is a different web framework; it can also sit behind IIS, but the [Canadian Centre for Cyber Security](https://www.cyber.gc.ca/en/alerts-advisories/al26-030-critical-vulnerability-impacting-microsoft-net-framework-aspnet-cve-2026-142748) confirms it isn’t affected by NemesIIS.

The distinction matters in both directions. Seeing Core didn’t establish that either host served classic ASP.NET, and it didn’t rule out a different IIS site running classic ASP.NET on the same host. I’d leave those hosts unresolved on applicability rather than count them as affected or clear them on inventory alone. That’s different from setting aside the Linux game server, where the operating system didn’t fit the advisory.

## 3. Perception followed the public listener to a private IIS backend

The lab VM had no reported public network interface (NIC). Perception found the public address on **Azure Application Gateway** instead. The gateway’s **HTTPS listener** accepts traffic for the configured frontend, and its routing configuration forwards traffic to a **backend** that can have only a private address. That connection is what made the VM worth investigating. If I’d filtered for public VM addresses, I’d have missed the configured path.

```text
Approved client source (reported)
        |
        v
Public HTTPS listener on Azure Application Gateway
        |  WAF policy at the gateway
        v
Private backend: Windows VM
        |
        v
HTTP.sys -> IIS -> site / application -> application pool worker
                                           |
                                           v
                      Classic ASP.NET on .NET Framework?
                         Runtime compilation in use?
```

The first half is the configured Azure route, not a record of a request traversing it. The reports described an approved ingress source and gateway subnet restrictions; a public listener doesn’t mean every client can reach the backend. Effective NIC rules on the two *other* Windows hosts denied direct internet ingress but allowed internal traffic. Those rules didn’t describe the lab VM’s gateway path. Where the Graph views disagreed on what was public, I’d reconcile the resource IDs and the configured route before assigning an exposure label.

The second half shows how I’d turn Perception’s cloud finding into guest evidence. **HTTP.sys** receives and queues HTTP requests for IIS. IIS uses a **binding**, such as host name and port, to select the site, and the request path can select an application within it. An **application pool** groups applications that run in a worker process, typically `w3wp.exe`. The name tells me which process to inspect, not what the worker’s identity can access. I’d map the gateway backend and host name to the IIS binding, then verify the selected application’s effective settings, its runtime, and whether classic ASP.NET and runtime compilation were in use there. I wouldn’t skip a default IIS site: CERT-EU notes that a default installation with classic ASP.NET enabled can also be affected. I hadn’t completed those guest checks.

I’d verify the gateway policy separately. A **web application firewall** (WAF) inspects web requests; a rule match in detection mode is a log entry, not a block. Run 2 had custom rules disabled, and I recall the built-in protection remaining active. One setting doesn’t establish the other. Run 3 changed both the control configuration and my direct access to Defender, so it wasn’t a one-variable comparison. I’d check which [Application Gateway WAF](https://learn.microsoft.com/en-us/azure/web-application-firewall/ag/ag-overview) policy applied to the route, its mode and exclusions, then correlate an authorized, ordinary request across gateway access logs, WAF records, and IIS logs. I didn’t observe evidence of a block. Even if I had, it would tell me what happened to one request, not whether IIS was patched. As [CERT-EU summarizes Microsoft’s guidance](https://cert.europa.eu/publications/security-advisories/2026-024/), WAF protections complement patching; they don’t replace it.

## 4. Perception surfaced a patch lead I could verify on the guest

Run 3 reported KB5139776 missing on the lab candidate. That gave me a much better next step than asking whether Windows Update was green. **Azure Resource Manager (ARM)** exposes Azure resource and management data; **Azure Resource Graph** lets me query inventory and reported state across resources. A **patch assessment** in that view is point-in-time management evidence. It tells me what was reported, not which runtime an IIS worker has loaded now.

[Microsoft’s Windows Server 2022 update page](https://support.microsoft.com/en-us/servicing/dotnetframework/microsoft-server/2022/2026/12/december-8-2026-5139776) uses **KB5139776** as an umbrella. It lists **KB5137287** for .NET Framework 3.5 and 4.8 and **KB5137284** for 3.5 and 4.8.1. If the guest has 4.8.1, I’d look for the applicable package or a verified superseding update, not insist the umbrella number appear in installed history. I’d confirm the package or fixed build on the guest, any required restart, and the updated runtime serving the app. `rebootPending=false` says no reboot was reported pending, not that the fix is installed or active. Current endpoint security signatures don’t prove either.

Perception’s reconnaissance view surfaced a candidate and a patch lead; the posture view treated applicability as unresolved or historical. I’d keep both observations with their resource IDs and timestamps. I’d also keep remediation separate from incident review: if prior exposure warrants it, preserve and review gateway, IIS, and endpoint records for that period. A successful update wouldn’t tell me what happened before it.

## 5. Perception proposed a detection—and knew when to hold one back

Run 2 recorded the `MDE.Windows` extension. Run 3 gave me direct access to **Microsoft Defender for Endpoint (MDE)**. The extension record isn’t proof of healthy onboarding; query access isn’t proof that this VM is sending useful events. I’d match the Azure VM to the Defender device identity, verify sensor health, and look for recent [DeviceProcessEvents](https://learn.microsoft.com/en-us/defender-xdr/advanced-hunting-deviceprocessevents-table) for that device. In a process-creation event, the **child** is the process that started and the **initiating process** is the one that launched it. I’d check whether the relevant process names, command lines, and device identifiers are actually populated.

The runs produced zero, two, and one detection proposals, respectively. Run 2 proposed looking for an IIS worker launching a shell and for signs of identity discovery. Run 3 retained the worker-to-shell hypothesis and withheld the identity-discovery proposal for lack of data. I count that as a win: the specialists kept a lead worth reviewing without dressing an unsupported idea up as coverage. Even the retained hypothesis isn’t proof of exploitation—an approved deployment or legacy application task might explain the event. None of the runs produced an exploit-specific initial-access rule.

The two shell proposals also used different fields and exclusions. An executable filename is not the same as its version-information description, which can vary or be absent. An exclusion tied to a known command on one device is narrower than a command-only exclusion that could suppress a match elsewhere. I’d use ordinary observations and sanctioned benign validation to check both the fields and the exclusion behavior. An **empty validation cohort** means there were no records in the set used to evaluate the proposal; it tells me nothing about missed activity or false alerts. None of the proposals was ready to deploy.

## What I’d hand back to the team

What made Perception effective was the combination of breadth, depth, and discrimination: it searched across subscriptions, followed the configured route to a private backend, and connected that candidate to patch and endpoint evidence without treating every lead as confirmed. I’d put the decisions still open in the handoff next to the findings that prompted them:

| What Perception gave me | What I’d verify before closing it |
| --- | --- |
| A public gateway listener connected to a private IIS lab backend | Map the effective route to the IIS application. Confirm the WAF policy and correlate approved traffic in gateway and IIS records. Call a block only if the records establish one. |
| A runtime distinction that inventory alone couldn’t settle | Verify classic ASP.NET, the effective compilation settings, and the runtime actually serving the application. |
| A reported missing .NET Framework update | Confirm the applicable or superseding package or fixed build on the guest, any required restart, and the runtime actually serving the app. |
| An endpoint hypothesis worth reviewing and a second one withheld | Verify the Defender device, sensor health, populated fields, and benign validation of the logic and exclusions before deploying anything. |

I’d keep a separate note on the early report of vault secret-read authorization on another host. Permission to read a secret isn’t evidence of a read, and a later report dropping the finding isn’t evidence the permission was removed.

My planned fourth run, after patching through Azure Update Manager and restoring the intended WAF configuration, hadn’t happened. If both changes land, a new run can show what Perception reports about the new state, not which change caused a difference. The win I can point to now is in the three completed runs: Perception found the lab candidate across a broad inventory, followed the evidence past the VM’s private IP, and left the team with concrete checks instead of premature conclusions. The [leadership companion]({{ '/2026/12/11/perception-three-runs-better-security-questions.html' | relative_url }}) looks at what that means for deciding where to spend the team’s time.

*AI cost: Drafting and revisions for both posts used [529.07 Copilot credits combined](https://github.com/x3nc0n/x3nc0n.github.io/blob/main/COST.md) (about $5.29 in usage value) through December 11 at 12:36 CST. Later publication work isn’t included.*
