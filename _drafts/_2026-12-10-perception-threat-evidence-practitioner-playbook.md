---
layout: post
title: "Private IP, patched Windows: What I still needed to check on IIS"
description: "I followed one Azure lab VM from its public HTTPS listener to IIS, the .NET Framework update, and Defender process telemetry. Here’s what each layer could—and couldn’t—tell me about NemesIIS."
date: 2026-12-10 19:59:36 -0600
permalink: /2026/12/10/perception-threat-evidence-practitioner-playbook.html
categories: security Microsoft Azure detection-engineering
linkedin_promote: true
linkedin_promote_date: 2026-12-17
linkedin_blurb: "A private IP and a green Windows update status sound reassuring. Neither tells you whether a public gateway can reach classic ASP.NET or whether the right .NET Framework fix is active. I walk one Azure lab finding from the listener to the IIS worker and show what I’d need to close it."
---

“No public IP. Windows is patched. We’re good, right?” I can see why I’d want that answer on a busy patch night. Both checks are useful. Neither tells me whether a public gateway forwards requests to the VM, which application answers them, or whether that application’s runtime has the right fix. I can get two green checks and still be looking at the wrong layer.

This week made that mistake easy. [CERT-EU’s advisory](https://cert.europa.eu/publications/security-advisories/2026-024/) covers three vulnerabilities that can land in the same IIS ticket even though they affect different components:

| Update date | Vulnerability | What the ticket needs to distinguish |
| --- | --- | --- |
| Dec. 8 | **NemesIIS**, [CVE-2026-142748](https://msrc.microsoft.com/update-guide/vulnerability/CVE-2026-142748) | Critical remote code execution in classic ASP.NET’s runtime compilation on .NET Framework. |
| Dec. 8 | **IIS2Bleed**, CVE-2026-145705 | Information disclosure in HTTP.sys, the Windows HTTP component beneath IIS. |
| Dec. 10 | **CVE-2026-105519** | An emergency IIS update for a bypass of application access restrictions that depends on how the application is configured. |

The [Cyber Security Agency of Singapore](https://www.csa.gov.sg/alerts-and-advisories/alerts/al-2026-180/) reported active exploitation of NemesIIS and the emergency IIS flaw. Its alert didn’t make that claim for IIS2Bleed. That’s not an all-clear for the third issue. It’s a reason to track the evidence for each one separately.

I investigated only NemesIIS. Here’s the route I followed on paper before deciding what I’d need to verify in the lab:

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

The gateway-to-backend route was configured. The question marks are guest checks I hadn’t completed. That difference matters: the diagram shows where to look, not what a request proved.

## First, find out what answers the request

**HTTP.sys** is the Windows component that receives and queues HTTP requests for IIS. **IIS** is the web server: it uses bindings such as host name and port to route a request to a site, and the request path can select an application within it. An **application pool** groups applications that run in an IIS worker process, typically `w3wp.exe`. The worker’s identity matters because its permissions help determine what files, configuration, and credentials code running there can reach. A worker process name tells me where to start looking; it doesn’t tell me the identity’s permissions.

**Classic ASP.NET** is the web application framework that runs on **.NET Framework**, the Windows runtime. **Runtime compilation** lets classic ASP.NET turn certain pages or application files into executable code when the app needs them, rather than requiring everything to be compiled before deployment. NemesIIS is in that compilation layer. **ASP.NET Core** is a different web framework. It can also sit behind IIS, but the [Canadian Centre for Cyber Security](https://www.cyber.gc.ca/en/alerts-advisories/al26-030-critical-vulnerability-impacting-microsoft-net-framework-aspnet-cve-2026-142748) confirms it isn’t affected by NemesIIS. Seeing an ASP.NET Core app in inventory doesn’t tell me what a different site on the same server is running.

That was a real distinction in my experiment. I ran Microsoft Perception Protect three times across five Azure subscriptions I could access. Run 1 reported no matching candidates behind a public frontend. I introduced a deliberately vulnerable lab VM for Run 2, and Runs 2 and 3 each reported one candidate. Two other Windows hosts were associated with the CVE in all three runs, but their ASP.NET Core inventory neither proved classic ASP.NET was in use nor ruled out a side-by-side installation. The Linux game server, runner, function, and syslog assets weren’t matches. The game server’s exposure was a separate issue.

For the lab VM I’d map the gateway backend and host name to the IIS binding, then inspect the selected site, its applications, and the effective ASP.NET settings. I’d verify the installed framework version, what the worker actually uses, and whether classic ASP.NET and runtime compilation are enabled on that path. I wouldn’t stop at the custom app: CERT-EU notes that a default IIS installation with classic ASP.NET enabled can be affected too. My lab setup and the report gave me a candidate, not a guest-side record of which code was serving requests.

## Then separate the route, the policy, and the traffic

The VM had no reported public network interface (NIC). The public address belonged to the gateway, whose HTTPS listener forwarded to a private IIS backend. That’s how both statements can be true: the VM doesn’t need a public address to serve traffic that entered through a public listener. The reports described an approved ingress source and gateway subnet restrictions. They also showed effective NIC rules on the two *other* Windows hosts that denied direct internet ingress but allowed internal traffic. Those rules aren’t evidence about the lab VM’s gateway path. Where the Graph views disagreed on what was public, I’d reconcile the resource IDs and the configured route before putting a label in the ticket.

A **web application firewall** (WAF) inspects web requests. In Run 2 the custom rules were disabled; I recall the built-in protection remaining active. One setting doesn’t establish the state of the other. Run 3 changed the control configuration and my direct access to Defender, so it wasn’t a one-variable comparison. To establish what the [Application Gateway WAF](https://learn.microsoft.com/en-us/azure/web-application-firewall/ag/ag-overview) was doing, I’d check which policy actually applied to the listener or route, its mode, and its exclusions. Then I’d correlate an authorized, ordinary request across the gateway access log, WAF records, and IIS logs. A rule match in detection mode is a log entry, not a block. An HTTP error alone doesn’t say which layer produced it.

I didn’t observe evidence that the WAF blocked anything in these runs. Even a confirmed block would establish what the gateway did to that request, not whether IIS was patched or whether an earlier request succeeded. As [CERT-EU summarizes Microsoft’s guidance](https://cert.europa.eu/publications/security-advisories/2026-024/), WAF protections complement patching; they don’t replace it.

## Read the patch assessment as an assessment

Run 3 reported KB5139776 missing. Azure Resource Manager (ARM) exposes Azure resource and management data; Azure Resource Graph lets me query inventory and reported state across resources. The patch assessment surfaced there is useful for triage. It’s a point-in-time report, not a fresh read of which runtime the IIS worker has loaded.

There’s another wrinkle: [Microsoft’s Windows Server 2022 update page](https://support.microsoft.com/en-us/servicing/dotnetframework/microsoft-server/2022/2026/12/december-8-2026-5139776) uses **KB5139776** as an umbrella. It lists **KB5137287** for .NET Framework 3.5 and 4.8 and **KB5137284** for 3.5 and 4.8.1. If the guest has 4.8.1, I’d check for the applicable 4.8.1 package or a verified superseding update, not insist that the umbrella number appear in installed history. I’d confirm the package or fixed build on the guest and verify that any required restart took place and the application is running on the updated runtime. `rebootPending=false` says no reboot was reported pending; it doesn’t prove the fix installed or took effect. Current endpoint security signatures don’t prove either.

Patching answers whether the vulnerability has been fixed. It doesn’t tell me what happened while the host may have been exposed. Where prior exposure warrants it, I’d preserve and review gateway, IIS, and endpoint evidence for that period and handle any suspected compromise through incident response. A successful update is not evidence that nothing happened before it.

## Look at what Defender can actually see

Run 2 recorded the `MDE.Windows` extension. Run 3 gave me direct access to Microsoft Defender for Endpoint (MDE). An extension record isn’t proof of healthy onboarding; query access isn’t proof that this VM is sending useful events. I’d verify onboarding and sensor health, match the Azure VM to the Defender device identity, and check recent [DeviceProcessEvents](https://learn.microsoft.com/en-us/defender-xdr/advanced-hunting-deviceprocessevents-table) for that device. In a process-creation event, the child is the process that started and the initiating process is the one that launched it. I’d check that the names, command lines, and device identifiers the proposal needs are actually populated.

The runs produced zero, two, and one detection proposals, respectively. Run 2 suggested looking for an IIS worker launching a shell and for identity discovery. Run 3 kept the shell hypothesis and withheld the discovery proposal for lack of data. A shell started by an IIS worker deserves a look, but an approved deployment or legacy application task might explain it. Neither proposal was an exploit-specific initial-access rule, and no such rule appeared in any run.

Even the two shell proposals asked different questions. A filename identifies the executable by its name; a version-information description is metadata that can vary or be absent. An exclusion for a known command on one device is narrower than a command-only exclusion that could suppress a match on other devices. I’d review ordinary observations and use sanctioned benign validation to check the relevant fields and exclusion behavior without running an exploit. An **empty validation cohort** means there were no records in the set used to evaluate the proposal. It’s not a passing grade: there’s no basis there for estimating missed activity or false alerts. None of the proposals was ready to deploy.

## What I’d hand back for this VM

The reconnaissance view surfaced a candidate and a patch lead; the posture view treated applicability as unresolved or historical. I’d keep both observations and tie them to resource IDs and timestamps instead of letting one report silently overwrite the other.

| Question | What I’d need before closing it |
| --- | --- |
| Is the served application affected? | The gateway target mapped to the IIS application, with guest evidence of the effective classic ASP.NET configuration, compilation behavior, and runtime version. |
| Can approved traffic reach it, and what does the WAF do? | The effective route and WAF policy, plus correlated gateway and IIS records from approved traffic. Call a block only when the records establish one. |
| Is the fix active? | The applicable or superseding package or fixed build on the guest, evidence of any required restart, and the updated runtime serving the app. |
| Can I trust the detection? | The right Defender device, healthy telemetry, populated fields, and benign validation of the proposed logic and exclusions. Until then, keep it in review. |

I’d also keep a separate note on the early report of vault secret-read authorization on another host. Permission to read a secret isn’t evidence of a read, and a later report dropping the finding isn’t evidence the permission was removed.

My planned fourth run was after patching through Azure Update Manager and restoring the intended WAF configuration. I hadn’t completed it. If both changes land, the next run can tell me what Perception reports about the new state. It can’t tell me which change caused a difference. The [leadership companion]({{ '/2026/12/10/perception-three-runs-better-security-questions.html' | relative_url }}) takes up what that means for deciding where to spend the team’s time.

*Cost note: The original drafting of the two posts cost [439.03 credits combined](https://github.com/x3nc0n/x3nc0n.github.io/blob/main/COST.md) (about $4.39) as of December 11 at 07:51 CST. That wasn’t the cost of running Perception.*
