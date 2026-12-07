---
permalink: /2026/12/07/Post-Quantum-PKI-Readiness-for-Enterprises.html
date: 2026-12-07
layout: post
title: "Post-Quantum Readiness for Enterprise PKI: What to Upgrade First"
description: "A practical private-PKI readiness plan: what Windows Server 2025 needs for hybrid TLS key exchange, what Intune Cloud PKI can replace, and what it cannot."
categories: security cryptography pki tls windows-server intune
linkedin_promote: true
linkedin_promote_date: 2026-12-08
linkedin_blurb: "Post-quantum readiness is not a CA forklift upgrade. For Windows Server TLS endpoints, hybrid ML-KEM key exchange is a separate Schannel capability—and it has specific Windows Server 2025, patch, TLS 1.3, and supported-group requirements. I also cover where Intune Cloud PKI can reduce client-certificate work, and why backend TLS still needs an answer."
---

# Post-Quantum Readiness for Enterprise PKI: What to Upgrade First

Post-quantum cryptography (PQC) readiness is not a project to replace every certificate authority, reissue every certificate, and hope the new algorithms work everywhere. For most enterprises, the first useful move is more focused: find the TLS connections protecting data that must remain confidential for years, then test hybrid post-quantum key exchange at the actual TLS termination points.

That is a **TLS endpoint** project, not a certificate-authority switch.

Microsoft's hybrid ML-KEM key exchange for Windows Schannel has concrete prerequisites: **Windows Server 2025**, an update that includes the feature, TLS 1.3 on both peers, and an explicitly enabled hybrid supported group. Microsoft says the [hybrid groups are disabled by default](https://learn.microsoft.com/en-us/windows/win32/secauthn/tls-supported-groups-in-windows-11-24h2-and-later), and its [Windows Server 2025 update notes](https://support.microsoft.com/en-us/servicing/os/windows-server/2026/07/july-14-2026-kb5099536-os-build-26100-33158) document the feature. Your private CA can continue issuing conventional RSA or ECDSA certificates while you pilot this key-exchange protection.

One terminology correction up front: people often call these “hybrid ciphersuites.” In TLS 1.3, the hybrid option is a **supported group** (the key-establishment method), not a cipher suite. The cipher suite still chooses how the established traffic keys protect application data.

## What “post-quantum” changes in a TLS handshake

TLS does two different jobs:

1. **Key establishment** lets the client and server agree on shared secrets. Hybrid key exchange combines a classical algorithm with a post-quantum one, such as X25519 with [ML-KEM-768 (NIST FIPS 203)](https://csrc.nist.gov/pubs/fips/203/final).
2. **Authentication** lets each side validate the other side's identity, commonly by checking a certificate and its signature chain.

The [hybrid ML-KEM groups](https://techcommunity.microsoft.com/blog/post-quantum-crypto-tech-blog/windows-tls-1-3-and-post-quantum-crypto-faq/4556389) address the first job. They reduce the “harvest now, decrypt later” risk for captured TLS traffic: a future attacker would need to defeat both the classical and post-quantum parts of the negotiated key exchange. The certificate is still important, but changing its issuer or signature algorithm does not enable hybrid key exchange.

In TLS 1.3, the cipher suite might remain `TLS_AES_128_GCM_SHA256` or `TLS_AES_256_GCM_SHA384`, while the negotiated group is `X25519MLKEM768`. Those are separate handshake choices. Microsoft explicitly distinguishes groups from cipher suites in its [Windows TLS and PQC FAQ](https://techcommunity.microsoft.com/blog/post-quantum-crypto-tech-blog/windows-tls-1-3-and-post-quantum-crypto-faq/4556389).

That distinction changes how I would plan a private-PKI upgrade:

- **Don't wait for post-quantum certificate issuance before piloting hybrid TLS key exchange.** They are separate migrations.
- **Don't assume a “PQC-ready” CA makes your services PQC-ready.** The TLS client, server, proxy, load balancer, and any other termination point must negotiate the right group.
- **Don't count TLS 1.3 alone as success.** A TLS 1.3 session can still use a classical group. Record the negotiated group as well as the protocol and cipher suite.

## What your private PKI owns—and what it doesn't

A private PKI issues and manages the certificates that let devices, people, services, and network infrastructure prove identities. It also has to keep chains, trust distribution, revocation, templates, enrollment, renewals, and key protection working. That is already a substantial dependency map.

But the CA does not normally choose the ephemeral key-exchange group for a TLS session. The TLS stack at the client and server does. If an IIS server uses Schannel, for example, it is the Windows TLS configuration on that server—plus the connecting client's support and configuration—that determines whether the hybrid group can be negotiated.

So a practical first phase can leave existing server certificates and private trust anchors in place. You still need to inventory them, because certificate lifetimes, key algorithms, key sizes, signatures, templates, and client compatibility matter for the later authentication/signature transition. But those certificates are not the switch for hybrid ML-KEM key exchange.

Keep the two workstreams visible in your plan:

| Workstream | What changes | Main readiness question |
|---|---|---|
| Hybrid TLS key exchange | TLS protocol and supported-group configuration on clients and TLS endpoints | Can both peers negotiate TLS 1.3 using an approved hybrid group? |
| PQ certificate signatures | CA algorithms, templates, issued certificates, trust chains, and relying-party validation | Can every relevant client, service, appliance, and trust path validate the new certificate/signature format? |

Microsoft's [AD CS PQC overview](https://learn.microsoft.com/en-us/windows-server/identity/ad-cs/post-quantum-cryptography-overview) describes the difference between pure and composite post-quantum certificates and lists the current AD CS algorithm support. As that overview notes, ML-DSA digital signatures are available, while ML-KEM and composite certificate support are planned phases. That is a different status from Schannel's hybrid TLS key exchange.

### Does the AD CS PKI itself have to move to Server 2025?

**For hybrid ML-KEM TLS key exchange: no.** The requirement is on the Schannel TLS endpoint and its peer, not the CA. A Windows Server 2025 web server can negotiate a hybrid group while presenting an ordinary RSA- or ECDSA-based certificate from an existing private CA; Microsoft's [supported-groups guidance](https://learn.microsoft.com/en-us/windows/win32/secauthn/tls-supported-groups-in-windows-11-24h2-and-later) describes that Schannel capability separately from certificate issuance. You don't need to upgrade the CA just to turn on that key-exchange feature.

**For AD CS to issue ML-DSA-signed PQ certificates: yes, under Microsoft's current implementation, the CA servers in that new hierarchy need Windows Server 2025 with the May 2026 security update, KB5087539, or later, as specified in the [AD CS ML-DSA platform requirements](https://learn.microsoft.com/en-us/windows-server/identity/ad-cs/ml-dsa-overview#platform-requirements).** This is not an in-place conversion of an existing CA: [Microsoft says ML-DSA CAs must be newly installed](https://learn.microsoft.com/en-us/windows-server/identity/ad-cs/ml-dsa-overview). Its [CA configuration guide](https://learn.microsoft.com/en-us/windows-server/identity/ad-cs/configure-ml-dsa-certification-authority) directs administrators to set up a new ML-DSA root and subordinate CA; use a parallel hierarchy to pilot it and migrate workloads deliberately. For a certificate chain to have ML-DSA signatures end to end, [Microsoft requires ML-DSA across the entire chain](https://learn.microsoft.com/en-us/windows-server/identity/ad-cs/ml-dsa-overview#ca-hierarchy): the root and every issuing CA in that chain must also sign with ML-DSA. Upgrading only the leaf-issuing CA does not make the chain fully post-quantum.

And installing Server 2025 does **not** make every certificate a PQ certificate. You must configure and publish an ML-DSA-capable template, use a CNG Key Storage Provider, set the template for signature-only use, and enroll only where the server and its relying clients can handle the certificate. Microsoft's [ML-DSA template requirements](https://learn.microsoft.com/en-us/windows-server/identity/ad-cs/configure-ml-dsa-certificate-templates) call out the CNG provider, signature-only purpose, and compatible EKU/Key Usage settings. ML-DSA is for signatures; it does not do key exchange or encryption. Existing templates can continue to issue conventional certificates, and those conventional certificates can still be used with hybrid TLS key exchange.

See Microsoft's [ML-DSA support overview](https://learn.microsoft.com/en-us/windows-server/identity/ad-cs/ml-dsa-overview) and [new CA hierarchy setup guide](https://learn.microsoft.com/en-us/windows-server/identity/ad-cs/configure-ml-dsa-certification-authority) for the version floor, full-chain requirement, and no-in-place-migration limitation.

## Windows Server 2025: exact prerequisites for Schannel hybrid key exchange

For the **native Windows Schannel implementation on a Windows Server TLS endpoint**, use this checklist. Windows Server 2025 is required for this Windows Server implementation; installing a CA role on an older server does not add the Schannel groups.

1. **Run Windows Server 2025.** Microsoft's [Schannel protocol support table](https://learn.microsoft.com/en-us/windows/win32/secauthn/protocols-in-tls-ssl--schannel-ssp-) shows TLS 1.3 support on Windows Server 2025; the [Windows Server hybrid-PQC feature update](https://support.microsoft.com/en-us/servicing/os/windows-server/2026/07/july-14-2026-kb5099536-os-build-26100-33158) is for that operating system.
2. **Install the July 14, 2026 update, KB5099536, or a later cumulative update.** Microsoft lists that update as adding hybrid PQC key exchange in TLS 1.3 for Windows Server 2025. The later [October 13, 2026 update, KB5126646](https://support.microsoft.com/en-us/servicing/os/windows-server/2026/10/kb5126646-windows-server-2025-security-update), also documents ML-KEM post-quantum key exchange support in TLS 1.3. In production, deploy the current approved cumulative update rather than freezing on an old feature-enabling patch.
3. **Use TLS 1.3 on both sides.** Microsoft's [Schannel protocol table](https://learn.microsoft.com/en-us/windows/win32/secauthn/protocols-in-tls-ssl--schannel-ssp-) lists TLS 1.3 for Windows Server 2025. Confirm that policy or application-specific settings have not disabled it. As Microsoft's [PQC FAQ explains](https://techcommunity.microsoft.com/blog/post-quantum-crypto-tech-blog/windows-tls-1-3-and-post-quantum-crypto-faq/4556389), TLS 1.0, 1.1, and 1.2 do not negotiate these post-quantum groups.
4. **Enable a supported hybrid group.** Microsoft's [supported-groups documentation](https://learn.microsoft.com/en-us/windows/win32/secauthn/tls-supported-groups-in-windows-11-24h2-and-later) says the new groups are supported but not enabled by default. Choose a group that matches your interoperability and cryptographic policy.
5. **Make sure the peer supports and offers the same group.** If the peers don't agree on a hybrid group, a connection can still succeed using another mutually supported TLS 1.3 group. A successful handshake is not proof of hybrid protection. For Windows 11 24H2 and 25H2 clients, Microsoft's FAQ lists [KB5089573 or later](https://support.microsoft.com/en-us/servicing/os/windows-11/2026/05/may-26-2026-kb5089573-os-builds-26200-8524-and-26100-8524-preview); other clients need a vendor build that supports the same TLS 1.3 group.
6. **Test the real termination point.** Include IIS/Schannel servers, reverse proxies, load balancers, API gateways, and appliances. A front-end proxy that terminates TLS is the endpoint to configure; changing a backend Windows server won't change that front-end handshake.

The three hybrid groups Microsoft documents are:

| Windows supported-group name | Combination | Practical note |
|---|---|---|
| [`X25519_MLKEM768`](https://learn.microsoft.com/en-us/windows/win32/secauthn/tls-supported-groups-in-windows-11-24h2-and-later) | X25519 + ML-KEM-768 | A common interoperability starting point for general web workloads. |
| [`SecP256r1_MLKEM768`](https://learn.microsoft.com/en-us/windows/win32/secauthn/tls-supported-groups-in-windows-11-24h2-and-later) | P-256 + ML-KEM-768 | A NIST-curve option; confirm that your policy and peers support it. |
| [`SecP384r1_MLKEM1024`](https://learn.microsoft.com/en-us/windows/win32/secauthn/tls-supported-groups-in-windows-11-24h2-and-later) | P-384 + ML-KEM-1024 | A higher-strength option; select it only where your required profile and ecosystem call for it. |

Don't treat a group name by itself as a compliance attestation. Validate the applicable profile, cryptographic module requirements, client support, and peer interoperability with your security and compliance teams.

### Enable one group with PowerShell

For a lab or a server managed locally, Microsoft's [PQC FAQ documents](https://techcommunity.microsoft.com/blog/post-quantum-crypto-tech-blog/windows-tls-1-3-and-post-quantum-crypto-faq/4556389) this elevated PowerShell command:

```powershell
Enable-TlsEccCurve -Name "X25519_MLKEM768" -Position 0
```

`-Position 0` puts the hybrid group first in the local preference order. To pilot a different policy-approved group, use its exact supported name instead:

```powershell
Enable-TlsEccCurve -Name "SecP256r1_MLKEM768" -Position 0
# Or, when required by your approved profile:
Enable-TlsEccCurve -Name "SecP384r1_MLKEM1024" -Position 0
```

For centrally managed servers, configure **Computer Configuration → Administrative Templates → Network → SSL Configuration Settings → ECC Curve Order** and include the enabled groups in the priority order you intend to deploy. Microsoft's [supported-groups guidance](https://learn.microsoft.com/en-us/windows/win32/secauthn/tls-supported-groups-in-windows-11-24h2-and-later#enabling-supported-groups) says Group Policy overrides the local TLS cmdlet setting and that the new group priority order takes effect after a reboot. Pick one source of configuration rather than setting a local order that domain policy later replaces; include that reboot in your change plan. The [Windows Server TLS management documentation](https://learn.microsoft.com/en-us/windows-server/security/tls/manage-tls#manage-tls-ecc-order) covers the related policy configuration.

## Common Linux distributions: check the shipped TLS stack and release

Linux doesn't have one universal “enable PQC” switch. The distribution release matters, but so do the OpenSSL/GnuTLS package version, the server application's linked TLS library, and its configured supported groups. These are useful **starting points**, not a substitute for checking the software actually terminating TLS:

The table is about **TLS 1.3 hybrid key exchange**, not post-quantum X.509 certificate signatures or CA issuance. A Linux endpoint negotiating a hybrid group does not mean its private CA can issue ML-DSA certificates, and an updated OS alone does not migrate a private PKI.

| Platform baseline | What the vendor/upstream documents | Readiness implication |
|---|---|---|
| **Red Hat Enterprise Linux 10.1** (released November 12, 2025) | Red Hat's [10.1 release notes](https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/10/html/10.1_release_notes/new-features-and-enhancements) list ML-KEM, ML-DSA, and SLH-DSA support and add hybrid ML-KEM groups to OpenSSL's default TLS group list. For FIPS mode, Red Hat specifically documents that OpenSSL can obtain the ECDH component of hybrid ML-KEM groups from the FIPS provider. See the [RHEL 10.1 release announcement](https://www.redhat.com/en/about/press-releases/red-hat-delivers-evolving-foundation-modern-it-latest-version-red-hat-enterprise-linux). | This is a strong vendor-supported baseline for Linux hybrid TLS pilots. Still verify the exact RHEL minor release, crypto policy/FIPS mode, and application TLS implementation; don't assume an older RHEL 9 host has the same behavior. |
| **Ubuntu 25.10 and 26.04 LTS** (released October 9, 2025 and April 23, 2026) | Canonical's [Ubuntu PQC implementation notes](https://discourse.ubuntu.com/t/post-quantum-support-in-the-upcoming-26-04-lts/76840) demonstrate `X25519MLKEM768` with Ubuntu 25.10's OpenSSL 3.5.3 and nginx, and identify 26.04 LTS as carrying the same hybrid-default direction. Ubuntu 25.10's [release notes](https://discourse.ubuntu.com/t/questing-quokka-release-notes/59220) say its nine-month support runs only until July 2026; Canonical announced [Ubuntu 26.04 LTS availability on April 23, 2026](https://ubuntu.com/blog/canonical-releases-ubuntu-26-04-lts-resolute-raccoon), and its [OpenSSL package listing](https://packages.ubuntu.com/resolute/amd64/openssl) shows the 3.5.5 package line. The same PQC test on **Ubuntu 24.04** negotiates classical `X25519` with its shipped curl/OpenSSL stack. | Ubuntu 25.10 is useful evidence of the behavior but is out of support now; for a maintained fleet, use 26.04 LTS or validate a vendor-supported TLS stack on 24.04. Confirm the application isn't using a bundled TLS library. |
| **Debian 13 “Trixie”** | Debian 13 was [released August 9, 2025, with five years of support](https://www.debian.org/News/2025/20250809.en.html). Its [OpenSSL package](https://packages.debian.org/trixie/openssl) is on the OpenSSL 3.5 line; the package listing currently shows `3.5.10-1~deb13u1`. OpenSSL 3.5 documents hybrid TLS groups and its `DEFAULT` list selects `X25519MLKEM768` as a predicted key share ([OpenSSL group configuration reference](https://docs.openssl.org/3.5/man3/SSL_CTX_set1_curves/)). | The OpenSSL capability is present in the Debian 13 system package line, but verify the installed security-updated package and whether your specific daemon uses it. Distribution package support does not prove that every application, proxy, container image, or embedded TLS stack has enabled or negotiated the group. |
| **Windows Server 2025** | Microsoft documents hybrid ML-KEM key exchange beginning with [KB5099536 (July 14, 2026)](https://support.microsoft.com/en-us/servicing/os/windows-server/2026/07/july-14-2026-kb5099536-os-build-26100-33158); the groups remain **disabled by default** per its [Schannel supported-groups guidance](https://learn.microsoft.com/en-us/windows/win32/secauthn/tls-supported-groups-in-windows-11-24h2-and-later). | Patch the endpoint, use TLS 1.3, and deliberately enable/order an approved group through policy or the TLS cmdlet. Verify the negotiated group rather than assuming it from the OS version. |

The practical Linux inventory question is not just “what distro is this?” Capture the distro release, package version, TLS implementation used by the listener, and the result of a real handshake. For OpenSSL-based software, useful first checks are:

```bash
openssl version -a
openssl list -tls-groups
curl -V
```

Those commands show library versions and supported groups, not proof that a production connection negotiated one. Test the actual server through its normal listener, proxy, and inspection path, and record the selected TLS version and group. Containers and appliances deserve their own inventory: they can ship an older or independently built TLS library even when the host operating system is current.

### Verify the handshake, not just the setting

Test from a client that supports the chosen hybrid group, then check all three results: **TLS version, negotiated group, and cipher suite**. For example, Microsoft's FAQ shows an OpenSSL test in this form:

```bash
openssl s_client -connect service.example.com:443 \
  -servername service.example.com \
  -tls1_3 -brief
```

For a successful hybrid test, confirm that the result reports TLS 1.3 **and** a group such as `X25519MLKEM768`; a cipher-suite result such as `TLS_AES_256_GCM_SHA384` is expected, but it does not identify the key-exchange group. Test from representative client platforms and through the same load balancer or proxy path that production uses. Keep a baseline of handshake failures and fallback rates before widening the pilot.

## Intune Cloud PKI can reduce client-certificate work—not replace backend TLS PKI

Microsoft [Cloud PKI for Intune](https://learn.microsoft.com/en-us/intune/cloud-pki/) is useful when the problem is issuing, renewing, and revoking certificates for **Intune-enrolled devices**. Microsoft documents supported platforms and SCEP profile requirements in its [Cloud PKI prerequisites](https://learn.microsoft.com/en-us/intune/cloud-pki/#prerequisites). It supports device certificate scenarios such as Wi-Fi and VPN, and can replace on-premises CA, NDES, and certificate-connector components for supported enrollment patterns, as explained in its [Cloud PKI architecture](https://learn.microsoft.com/en-us/intune/cloud-pki/#architecture). With its [bring-your-own-CA option](https://learn.microsoft.com/en-us/intune/cloud-pki/#overview-of-features), an issuing CA can chain to an existing private root.

That can meaningfully reduce dependence on a private PKI for managed-device client certificates. Microsoft's [Cloud PKI fundamentals](https://learn.microsoft.com/en-us/intune/cloud-pki/fundamentals) explicitly distinguish the device client-authentication certificate Cloud PKI can issue from the TLS/SSL server certificate still issued by the relying party's private CA. It is not a general-purpose replacement for every internal CA workload:

- It doesn't automatically replace certificates presented by backend web servers, APIs, service meshes, databases, or load balancers for **server-authenticated infrastructure TLS**.
- It doesn't remove the need to operate trust distribution, revocation, and certificate lifecycle for services and devices outside its supported Intune-enrolled SCEP model.
- It doesn't turn a conventional TLS certificate into a hybrid key exchange or make an endpoint negotiate ML-KEM. That's a separate TLS-stack configuration.

In short: use Cloud PKI where its managed-device scope fits; keep a clear owner and migration plan for backend service identities and infrastructure TLS.

## A private-PKI readiness plan I would actually run

### 1. Inventory certificates and TLS termination points

Start with observable facts, not an algorithm shopping list. For each certificate, record the owner, subject/SANs, issuer, algorithm and key size, signature hash, template or issuance source, validity and renewal window, private-key storage, EKUs, revocation path, and relying parties.

Separately map every TLS termination point: Windows services, Linux and appliance workloads, ingress controllers, load balancers, WAFs, VPN concentrators, API gateways, and outbound inspection proxies. Record TLS versions and supported groups where you can observe them. A CA inventory without a TLS endpoint inventory misses the control that actually negotiates the key exchange.

### 2. Prioritize data by confidentiality lifetime and exposure

Ask how long a captured session would remain sensitive. Prioritize high-value traffic that must stay confidential for years, especially where an adversary could collect it now. Include internal east-west traffic; “inside the network” is not a cryptographic property.

Also prioritize endpoints where you can get both sides of the handshake upgraded and instrumented. A controlled service-to-service pilot can tell you more than a broad policy push to clients that do not yet have hybrid support.

### 3. Pilot TLS 1.3 hybrid groups independently of certificate replacement

Choose a representative Windows Server 2025 endpoint and a supported client. Patch it, confirm TLS 1.3, enable one policy-approved group through one management path, and record the negotiated group. Keep conventional server certificates during the initial pilot unless you have a separate, tested certificate-signature migration plan.

Test compatibility and failure modes: older clients, TLS-inspecting devices, mutual TLS, certificate selection, larger handshake messages, application dependencies, and failover routes. A hybrid negotiation may increase handshake data; measure rather than assume it is operationally invisible.

### 4. Build a separate certificate-signature roadmap

Plan for how your CA hierarchy, issuance templates, hardware security modules, enrollment protocols, client trust stores, revocation services, and applications will handle post-quantum signatures. Start with a test chain and explicit relying-party coverage. Don't issue novel certificates broadly until the clients and services that must validate them are ready.

For Microsoft's current AD CS ML-DSA path, read the [platform prerequisites](https://learn.microsoft.com/en-us/windows-server/identity/ad-cs/post-quantum-cryptography-overview) and the [template configuration guide](https://learn.microsoft.com/en-us/windows-server/identity/ad-cs/configure-ml-dsa-certificate-templates). Microsoft's current baseline is Windows Server 2025 with the May 2026 security update, KB5087539, or later on AD CS servers; enrollment testing requires Windows 11 24H2 or 25H2 with KB5067036 or later. The ML-DSA templates need a CNG Key Storage Provider and signature-only usage; ML-DSA cannot perform encryption. Those are certificate-signature requirements, not prerequisites for Schannel hybrid key exchange.

### 5. Decide where Cloud PKI belongs

For Intune-managed user and device certificates, compare Cloud PKI with the current private-CA enrollment path and measure what infrastructure it can retire. For server, workload, network-device, and non-Intune use cases, document the remaining CA and lifecycle responsibilities instead of assuming they disappear with the client-certificate move.

## The short version

You do not need to wait for every private-CA certificate to become post-quantum before beginning TLS key-exchange readiness. For native Windows Schannel hybrid key exchange, the practical baseline is **Windows Server 2025, KB5099536 or later, TLS 1.3 on both peers, an explicitly enabled supported hybrid group, and a client that negotiates it**. The private CA still matters for identity and trust, but it does not turn the feature on.

Microsoft Cloud PKI can take work out of the **Intune-managed client-certificate** path. Keep backend infrastructure TLS, service identity, and other private-PKI workloads in scope. And when the pilot says “TLS 1.3 succeeded,” ask one more question: **which key-exchange group did the handshake actually negotiate?**

## References

- [Microsoft: Windows TLS 1.3 and Post-Quantum Crypto FAQ](https://techcommunity.microsoft.com/blog/post-quantum-crypto-tech-blog/windows-tls-1-3-and-post-quantum-crypto-faq/4556389)
- [Microsoft: TLS Supported Groups in Windows 11 versions 24H2, Windows Server 2025, and later](https://learn.microsoft.com/en-us/windows/win32/secauthn/tls-supported-groups-in-windows-11-24h2-and-later)
- [Microsoft: July 14, 2026—KB5099536 for Windows Server 2025](https://support.microsoft.com/en-us/servicing/os/windows-server/2026/07/july-14-2026-kb5099536-os-build-26100-33158)
- [Microsoft: October 13, 2026—KB5126646 for Windows Server 2025](https://support.microsoft.com/en-us/servicing/os/windows-server/2026/10/kb5126646-windows-server-2025-security-update)
- [Microsoft: Post-Quantum Cryptography in AD CS overview](https://learn.microsoft.com/en-us/windows-server/identity/ad-cs/post-quantum-cryptography-overview)
- [Microsoft: ML-DSA support in AD CS](https://learn.microsoft.com/en-us/windows-server/identity/ad-cs/ml-dsa-overview)
- [Microsoft: Configure an AD CS CA hierarchy for ML-DSA](https://learn.microsoft.com/en-us/windows-server/identity/ad-cs/configure-ml-dsa-certification-authority)
- [Microsoft: Configure certificate templates for ML-DSA in Windows Server](https://learn.microsoft.com/en-us/windows-server/identity/ad-cs/configure-ml-dsa-certificate-templates)
- [Microsoft: Microsoft Cloud PKI for Intune](https://learn.microsoft.com/en-us/intune/cloud-pki/)
- [NIST: FIPS 203, Module-Lattice-Based Key-Encapsulation Mechanism Standard](https://csrc.nist.gov/pubs/fips/203/final)
- [NIST: FIPS 204, Module-Lattice-Based Digital Signature Standard](https://csrc.nist.gov/pubs/fips/204/final)

## AI cost

This is original research and guidance, not a walkthrough of a specific implementation repository. There is no source-repo build cost to cite. Blog production follows this site's flat model: research ~$0.40, writing ~$0.30, review/edit ~$0.30—approximately **$1.00** total.
