---
layout: post
title: "Three web security advisories in three days. Who owns the next move?"
date: 2026-12-10 19:59:36 -0600
permalink: /2026/12/10/perception-three-runs-better-security-questions.html
categories: security Microsoft Azure threat-intelligence
description: "The December IIS and ASP.NET advisories looked like one emergency. Three Azure lab runs against NemesIIS show why leaders need separate decisions about patching, exposure, and possible compromise."
linkedin_promote: true
linkedin_promote_date: 2026-12-15
linkedin_blurb: "Three web security advisories landed in three days. If your team says ‘we patched IIS,’ what exactly did they fix? I used three Azure lab runs against NemesIIS to look at what it takes to get from an advisory to a named owner, a verified fix, and a defensible close."
---

Between December 8 and 10, Microsoft released fixes for three different flaws that could land in the same inbox under “IIS.” If I’d been told on December 10 that “we patched IIS,” my next question would have been uncomfortable: **Which problem did we fix, and who’s checking whether anyone got in before we fixed it?**

On December 8, Microsoft released updates for two separate problems. [NemesIIS (CVE-2026-142748)](https://msrc.microsoft.com/update-guide/vulnerability/CVE-2026-142748) was a critical flaw in the part of classic ASP.NET on .NET Framework that compiles code at runtime. An attacker could run code remotely on an affected server. IIS2Bleed (CVE-2026-145705) was a memory disclosure flaw in HTTP.sys, a Windows component that handles web requests. On December 9, [CISA added NemesIIS to its Known Exploited Vulnerabilities Catalog](https://www.cisa.gov/news-events/alerts/2026/12/09/cisa-adds-six-known-exploited-vulnerabilities-catalog) based on evidence of active exploitation. Then on December 10, Microsoft issued an emergency, out-of-band IIS update for CVE-2026-105519, an access-control flaw whose impact depends on how the application is configured. [CERT-EU’s advisory](https://cert.europa.eu/publications/security-advisories/2026-024/) puts all three on one timeline. That makes them easier to follow, not interchangeable.

As of December 11, the [Cyber Security Agency of Singapore](https://www.csa.gov.sg/alerts-and-advisories/alerts/al-2026-180/) reported active exploitation of NemesIIS and the emergency IIS flaw. It did not report active exploitation of all three. In its [December 11 report](https://www.withsecure.com/en/resources-hub/w-labs/nemesiis/), WithSecure identified more than 1,000 organizations affected by NemesIIS across sectors and countries within its own visibility. That’s not a worldwide infection count, and it’s not a figure from my lab. WithSecure also observed credential and configuration theft and attackers establishing ways to retain access. Those are reasons to keep an investigation open even after an update is installed: patching doesn’t take back a stolen credential or remove access an attacker already established.

There’s an old version of the same management problem. On July 19, 2001, [CAIDA measured more than 359,000 Code Red infections in less than 14 hours](https://www.caida.org/archive/code-red/coderedv2_analysis/). Different bug, self-spreading worm. I’m not suggesting NemesIIS spreads that way. The lesson I’d keep is simpler: a fix being available and a fix protecting your systems are two different events. The time between them is yours to manage.

## Three things an advisory can’t tell you

IIS is the web server that hosts the site. Classic ASP.NET on .NET Framework is one way the application on that site runs. HTTP.sys is part of Windows that handles web traffic underneath the site. Those layers can all be on the same machine. Fixing one layer doesn’t establish that the other two are fixed, and the name of the website won’t tell you which layers are in use. An inventory entry that says ASP.NET Core, for example, is not evidence that the application uses classic ASP.NET on .NET Framework.

I’d keep a separate patch track for the Framework flaw, the Windows HTTP.sys flaw, and the emergency IIS update. The same Windows team might deploy more than one update, but I’d still want the application owner to confirm the runtime and relevant settings, the networking owner to confirm what’s reachable, and incident response to own the review for signs of compromise where warranted. One umbrella ticket can be useful. One umbrella checkbox isn’t.

An **advisory** tells me what can happen and under what conditions. **Exposure** is whether those conditions apply to a system we operate and whether the affected service is reachable. **Compromise** is whether someone actually gained access or did something they shouldn’t have. Evidence of exploitation elsewhere raises the urgency of the second and third questions. It does not answer them for us.

## Run one: zero candidates is a narrow answer

I ran Microsoft Perception Protect three times against **NemesIIS only**, across the five subscriptions I could access in my enterprise-style Azure landing zone. I hadn’t intentionally added a vulnerable VM for the first run. It returned zero matching candidates behind public frontends. That’s an answer about what surfaced in the visible scope, not proof that the enterprise had no exposure. Two separate Windows hosts were associated with the CVE in all three runs. I’d ask their owners to verify the runtime before treating either host as affected.

An internet-facing Linux game server was worth addressing, but it was not a match. I left it on a separate exposure track and excluded the Linux runners and functions from this review. That’s not a judgment that those assets are secure. It’s a decision not to spend this response window proving that the loudest unrelated finding is unrelated. A false lead costs time from the same people you need to verify the real candidates.

The first run also flagged permission to read vault secrets on a separately linked host. Permission to read is not evidence of a read. I’d reconcile that finding against the underlying reports if it moved down the list or disappeared from a later recap, rather than take a quieter summary as proof that the permission was gone.

## Run two: a private backend can still serve a public site

I added a lab VM behind Azure Application Gateway and a web application firewall (WAF), which inspects web traffic and can block requests based on its policy. The second run returned one matching candidate. Now I had a concrete handoff: a networking owner could check which public listener routed to the VM, which WAF policy applied, and whether there was any way to reach the backend without going through the gateway.

A VM doesn’t need its own public address to serve a request that started on the internet. The gateway can accept the request and pass it to the private backend. I remember the built-in protection being active in this run, but I didn’t confirm it. I wouldn’t tell leadership the application was protected on the strength of my recollection or the presence of a WAF in a diagram.

## Run three: a finding specific enough to verify

The third run returned the same lab VM as its one matching candidate. This time the relevant WAF rules were off, and I’d enabled direct access to Microsoft Defender for Endpoint (MDE), which provides security telemetry from the host. The report said the Windows Server 2022 VM was missing [KB5139776](https://support.microsoft.com/help/5139776). That gave the patch owner a concrete task: check which package applies to the VM, then verify that the update is installed and active before closing the patch item.

The consolidated recaps took about 37, 41, and 44 minutes from the start of each session, excluding follow-up questions. That’s time to a recap, not time to respond, remediate, or close. It’s not a speedup figure either. I changed more than one condition, so I can’t credit the added Defender access or the WAF change with a particular result. My plan is to patch through Azure Update Manager, restore the WAF controls, and run it a fourth time. I haven’t done that yet.

## What I’d measure the next time

I’d start the clock when the advisory enters the response queue. **Time to ownership** ends when a named person accepts a specific action, not when a ticket lands in a team inbox. For this case, “Windows team notified” would not count. A patch owner accepting the job of verifying KB5139776 would. If a case sits unassigned, that’s useful evidence about the handoff, not a reason to restart the clock.

**Time to verification** ends when the owner attaches evidence for the question they were asked. For the patch owner, that’s the applicable update active on the VM. For the networking owner, it’s the actual route and policy in effect. An executive recap can help decide which check goes first. I’d use the underlying reports and the owners’ checks to validate the answers. The [companion practitioner playbook]({{ '/2026/12/10/perception-threat-evidence-practitioner-playbook.html' | relative_url }}) goes into that technical work.

**Time to closure** ends when the required actions are verified and any compromise review has its own documented disposition. If patching is done but an investigation is still open, say both things. If there’s an exception or a gap in visibility, keep it visible with an owner and a review date. I didn’t measure these three intervals in the lab. I’d track them in a real response because they tell me where work is waiting, not because they prove a return on a tool.

The next advisory will have different software and a different set of unknowns. I’d carry forward the same questions: What exactly is affected? What can we see? Who has accepted the next action, and what evidence will let them close it? If I can answer those without turning “not checked” into “not affected,” I have a status update I’m willing to give.