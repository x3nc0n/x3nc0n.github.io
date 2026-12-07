---
permalink: /2026/12/14/Post-Quantum-Certificates-ML-DSA-and-Merkle-Trees.html
date: 2026-12-14
layout: post
title: "Post-Quantum Certificates: ML-DSA, Merkle Trees, and the Two Paths to Trust"
description: "A practical guide to conventional ML-DSA certificates and Merkle Tree Certificates, and why enterprise PKI and public HTTPS may take different paths."
categories: security cryptography pki tls postquantum
linkedin_promote: true
linkedin_promote_date: 2026-12-14
linkedin_blurb: "My last post separated post-quantum TLS key exchange from certificates. This time I look at the authentication side: conventional ML-DSA certificate chains, Merkle Tree Certificates, and why private PKI and the public web may take different paths."
---

# Post-Quantum Certificates: ML-DSA, Merkle Trees, and the Two Paths to Trust

In my [last post on post-quantum PKI readiness](/2026/12/07/Post-Quantum-PKI-Readiness-for-Enterprises.html), I made a distinction that is easy to miss: protecting the secret negotiated by a TLS connection and proving the identity of the server are different jobs.

That post focused on the first job. You can start testing hybrid post-quantum key establishment without replacing your private certificate authority. But that still leaves a question: **how do we make the authentication side of TLS quantum-resistant?**

There are two approaches worth understanding: conventional certificate chains using **ML-DSA**, and **Merkle Tree Certificates**, or MTCs. I keep seeing this framed as "ML versus MTC." That's useful shorthand, but it is also misleading. ML-DSA is a signature algorithm. MTC is a certificate and trust architecture that can use ML-DSA. They are not competing algorithms.

My take: **don't turn this into a single enterprise-wide technology choice.** Private PKI and the public web have different trust owners, different operational constraints, and potentially different migration paths.

## First, separate the TLS jobs

Here's the simplified version of a TLS 1.3 connection:

```text
Client                                              Server
  | ---- negotiate TLS and establish a secret ------> |
  | <--- present certificate and prove key possession |
  | ---- validate identity and trust ---------------- |
  | <============== encrypted traffic ==============> |
```

The order and details are simplified; the point is that these are distinct security properties.

| Job | Question | Post-quantum example |
|---|---|---|
| Key establishment | Can the peers establish a shared secret that remains confidential? | Hybrid X25519 + ML-KEM |
| Authentication | Is this the server I intended to connect to, and does it control the corresponding private key? | A quantum-resistant certificate trust path and handshake signature |

[ML-KEM](https://csrc.nist.gov/pubs/fips/203/final) is a key-encapsulation mechanism. [ML-DSA](https://csrc.nist.gov/pubs/fips/204/final) is a digital signature algorithm. Neither is a replacement for the other. A successful hybrid key exchange does not make an RSA- or ECDSA-based authentication path post-quantum.

This distinction also changes the threat model. Captured traffic can be stored now and attacked later if its key establishment is vulnerable: "harvest now, decrypt later." Authentication forgery generally matters when an attacker can impersonate a server or otherwise forge a trusted signature, so plan for both risks without pretending they have identical timelines.

## Path one: conventional certificate chains with ML-DSA

The first approach keeps the familiar certificate hierarchy and uses ML-DSA for signatures:

```text
Trust anchor
    |
    +-- ML-DSA issuing CA
            |
            +-- server certificate with an ML-DSA public key
                     |
                     +-- server proves possession during TLS
```

This is a conceptual picture, not an instruction to trust a particular hierarchy. The client must trust the appropriate anchor, validate the certification path and certificate identity, and verify the server's handshake signature. A classical signature elsewhere in the relevant authentication path means you should not call the whole path quantum-resistant.

The appeal is obvious: organizations already know how to operate CAs, issue certificates, manage renewal, and distribute trust. But "familiar" does not mean "drop-in." The CA, key provider, enrollment tooling, application TLS stack, load balancer, monitoring, and every relying client have to understand and accept what you issue.

There's also a size cost. [NIST's ML-DSA-44 parameters](https://datatracker.ietf.org/doc/html/draft-ietf-plants-merkle-tree-certs-09#section-1) use a 1,312-byte public key and a 2,420-byte signature. A certificate chain and its associated transparency data can involve multiple signatures, so those bytes add up. The full handshake cost depends on the chain, policies, and client—not a single universal multiplier.

### What this means for Microsoft private PKI

Microsoft documents [ML-DSA support in AD CS](https://learn.microsoft.com/en-us/windows-server/identity/ad-cs/ml-dsa-overview), including TLS certificates, with Windows Server 2025 and the specified updates. Its current guidance requires **newly installed ML-DSA CAs**, not an in-place conversion of an existing CA. Build a parallel hierarchy in a lab, configure appropriate signature-only templates, and test actual clients and applications before migrating production workloads.

That is a **private PKI** scenario: you control, or can coordinate, the trust anchors and clients. It does not imply that a public browser will trust a new ML-DSA public CA. And it does not mean the CA controls which hybrid key-establishment group Schannel negotiates.

## Path two: Merkle Tree Certificates

An MTC changes how issuance and certificate authentication fit together. A CA records issued certificate information in a public log organized as a Merkle tree. Rather than relying only on an individually signed certificate chain, a client can verify a compact **inclusion proof** against authenticated tree information.

```text
Certificate A ─┐
Certificate B ─┼─> hashes combined into a Merkle tree
Certificate C ─┤              |
      ...      ─┘              v
                    authenticated tree information
                               ^
Server's certificate + inclusion proof ──> client verifies membership
```

Think of the proof as a short set of receipts showing that one entry belongs in an authenticated book. The CA and other trusted parties authenticate tree information; the proof connects the individual certificate to that information. The client still validates identity and trust, and the server still has to prove it controls its private key during the handshake. An inclusion proof alone does not establish either fact.

The design combines issuance with public logging, so transparency is built into the model. It also aims to reduce the overhead of carrying large post-quantum signatures and transparency evidence in every connection. It does **not** make signatures disappear from the system. An MTC can use ML-DSA for authenticated tree information, among other uses.

There are different MTC presentations. In the [IETF draft](https://datatracker.ietf.org/doc/html/draft-ietf-plants-merkle-tree-certs-09), a **standalone** certificate includes proof and cosignatures. A **landmark-relative** certificate can omit those signatures from its presentation when the client has suitable, up-to-date trusted tree information. The latter is a potential size optimization, not a promise that every MTC handshake is signature-free or that every client already has the required state.

As of December 2026, the MTC specification is an **Internet-Draft: work in progress**, not a final RFC. Treat implementation timelines and wire formats as subject to change.

## So which one is better?

Better for *which trust environment*?

| Question | Conventional ML-DSA certificate chain | Merkle Tree Certificate |
|---|---|---|
| What changes? | Signature algorithms and keys within the familiar certificate-chain model | Certificate issuance, authentication proof, logging, and relying-party trust machinery |
| Can ML-DSA be involved? | Yes, for certificate and handshake signatures | Yes, including for authentication of tree information |
| Why consider it? | Familiar operational model for an ecosystem that supports the new algorithms | Integrated transparency and potential reductions in per-connection authentication overhead |
| Main deployment questions | CA and client support, chain trust, key protection, lifecycle tooling, and payload size | Issuance logs, cosigners, trust distribution, client support, lifecycle tooling, and presentation size |

Neither column is a product-readiness guarantee. The [enterprise deployment considerations draft](https://datatracker.ietf.org/doc/html/draft-elkins-plants-enterprise-mtc-deployment-02) explicitly calls for evidence across browsers, certificate management, TLS terminators, and recovery procedures rather than assuming either path is simpler.

## Public web and private PKI are not the same migration

For private PKI, an enterprise can test new trust anchors and software with managed clients, then migrate controlled workloads. That's still hard, but the organization has a say in both ends of many connections.

For a public website, your customers' browsers and other unmanaged clients decide which roots and certificate formats they trust. A CA's ability to issue a certificate is not the same thing as browser acceptance.

[Chrome's February 2026 announcement](https://blog.google/security/cultivating-a-robust-and-efficient-quantum-safe-https/) describes an MTC-based direction for its public quantum-resistant root program and says it has no immediate plan to add traditional post-quantum X.509 certificates to the Chrome Root Store. It also describes a separate private-PKI path for traditional post-quantum certificates. The announcement describes experiments and planned phases—not a promise that every site or client is ready today.

That is Chrome's announced direction, not a statement that every browser or every private PKI will make the same choice. Check current policies and vendor support when you plan a deployment.

## A practical plan I would run

1. **Keep the workstreams separate.** Record the negotiated TLS key-establishment group *and* the certificate path and handshake signature. "TLS 1.3" or "PQC enabled" alone is not enough.
2. **Map the trust boundary.** Label each connection as public browser-facing, managed private PKI, service-to-service, device, or partner. Identify who controls its trust anchors and where TLS actually terminates.
3. **Pilot a private ML-DSA path.** Start with a new lab hierarchy and a small set of real clients. Check enrollment, renewal, validation, revocation, monitoring, and rollback—not just whether a CA can issue a certificate.
4. **Ask public-edge suppliers for evidence.** Can your CA, CDN, WAF, load balancer, certificate manager, and clients issue, serve, select, and validate the proposed credential? What happens when a client doesn't support it? Get supported versions and documented test results, not just a roadmap slide.
5. **Measure on the real path.** Capture certificate and handshake sizes, connection success, latency, CPU, and behavior through proxies and inspection devices. Compare equivalent scenarios before declaring one architecture faster or smaller.
6. **Plan coexistence deliberately.** During migration, classical and post-quantum paths may coexist. Document which clients use which path, what fallback means for security, and how you will detect and retire old dependencies. Do not disable certificate validation to make a pilot work.

Here is a simple inventory template I would put in front of the owners:

```text
Service / connection:
Public or private trust:
TLS termination point and owner:
Client populations and trust-anchor owner:
Current certificate / chain / handshake signature:
Negotiated key-establishment group:
Candidate PQ authentication path:
CA, TLS, and lifecycle tooling support:
Evidence: versions, test results, and date:
Fallback, monitoring, and rollback owner:
```

You don't need a premium AI subscription, a new product, or an enterprise-wide forklift upgrade to start filling this out. You do need the people who own the actual endpoints and trust stores in the room.

## The short version

**ML-KEM protects key establishment. ML-DSA provides signatures. MTC changes how certificate issuance and authentication proofs are organized—and can use ML-DSA.**

For an enterprise private PKI, a controlled ML-DSA hierarchy is a concrete path to evaluate. For public HTTPS, browser trust programs and the evolving MTC ecosystem are part of the decision. Keep working on hybrid TLS key establishment while you build the authentication roadmap; one does not complete the other.

## References

- [NIST: FIPS 203, ML-KEM](https://csrc.nist.gov/pubs/fips/203/final)
- [NIST: FIPS 204, ML-DSA](https://csrc.nist.gov/pubs/fips/204/final)
- [IETF: Merkle Tree Certificates, draft-ietf-plants-merkle-tree-certs-09](https://datatracker.ietf.org/doc/html/draft-ietf-plants-merkle-tree-certs-09) — work in progress
- [IETF: Enterprise Deployment Considerations for Post-Quantum TLS Server Authentication](https://datatracker.ietf.org/doc/html/draft-elkins-plants-enterprise-mtc-deployment-02) — work in progress
- [Chrome: Cultivating a robust and efficient quantum-safe HTTPS](https://blog.google/security/cultivating-a-robust-and-efficient-quantum-safe-https/)
- [Microsoft: ML-DSA support in AD CS](https://learn.microsoft.com/en-us/windows-server/identity/ad-cs/ml-dsa-overview)

## AI cost

This is original research and guidance, not a walkthrough of a specific implementation repository. There is no source-repo build cost to cite. Blog production follows this site's flat estimate: research ~$0.40, writing ~$0.30, and review/edit ~$0.30—approximately **$1.00** total, not a measured invoice.
