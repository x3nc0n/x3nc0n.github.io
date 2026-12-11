# COST.md — Blog Production & Hosting

Tracks the AI cost to **produce** this blog (the "AI-Accelerated DevSecOps" series and
future posts) and the estimated cost to **run** it. Source-repo *build* costs are tracked
in each repo's own `COST.md` and cited per-post; this file covers blog production only.

> Cost accounting here is deliberately **flat**: source-repo build cost (cited per post) +
> blog production cost (research / writing / review). No meta-costs, no recursion.

## Accounting method

Use recorded GitHub Copilot usage where available, including research, drafting,
review, revisions, and coordination. Deduplicate model-call accounting records;
do not add embedded agent usage or cumulative checkpoints a second time.
Report the snapshot cutoff and replace an earlier session subtotal when refreshing it.

Value recorded AI credits using [GitHub's Copilot pricing](https://docs.github.com/en/copilot/reference/copilot-billing/models-and-pricing):
**1 AI credit = $0.01 USD**. This is consumption value, not necessarily an invoice
charge: included credits, the user's plan, and billing adjustments affect paid spend.
Do not substitute vendor-direct API prices for Copilot billing.

Both Perception articles share one production session. Any per-article allocation
is a split of that session's measured usage, not independently metered work.
Keep source-repository build costs separate rather than charging them again.

## Historical estimates

Earlier entries used scope-based estimates, including a **$1.00 per-post allowance**
($0.40 research, $0.30 writing, $0.30 review). Some assumed Claude Sonnet 4.6 pricing
of approximately $3/million input and $15/million output tokens. These were not
measured Copilot charges. The **$22.40 pre-Perception subtotal** remains a historical
estimate; it has not been retrospectively verified against usage records.

## Campaign cumulative (AI-Accelerated DevSecOps series)

| Phase                                            | Runs            | Est. cost |
|--------------------------------------------------|-----------------|-----------|
| Research (topic clusters, cost collection, restaurant IR evidence) | ~5 runs | ~$9.40 |
| Writing (16 posts, incl. a re-run after a failed batch) | ~18 runs | ~$5.30 |
| Review / editorial + security redaction passes   | ~5 runs         | ~$2.30 |
| Automation build (LinkedIn on-push + scheduled, incl. one retry) | ~3 runs | ~$3 |
| Site maintenance (Google verification file)      | 1 session       | ~$0.10 |
| Post-quantum private-PKI article (research, writing, review) | 1 post | ~$1.00 |
| Linux PQC timeline follow-up (research/editorial addendum) | 1 session | ~$0.30 |
| Post-quantum certificate approaches article (research, writing, review) | 1 post | ~$1.00 |
| Perception two-part case study (recorded Copilot usage snapshot below) | 2 posts; 122 model calls | ~$4.04 |
| **Historical estimates + recorded usage value** |                 | **~$26.44** |

_Updated each session as the campaign progresses._

## Perception two-article usage snapshot

**Cutoff: December 10, 2026, 20:55:44 CST (December 11, 02:55:44 UTC).**
The local session accounting stream records **122 GPT-6.1 Sol calls** across the
coordinator and six agent contexts: **404.10677 AI credits**, or **$4.0410677**
at GitHub's published conversion. This includes recorded research, writing,
review, revisions, coordination, and verification through the cutoff.
Subsequent finalization is not included.

The initial accounting snapshot was cross-checked against the local usage
database. The final snapshot uses the same event stream, deduplicated by event ID
and source-session/sequence pair. Embedded agent records are included once;
cumulative checkpoints are excluded.

| Priced token category | Recorded tokens | Copilot USD / million tokens | Usage value |
|----------------------|----------------:|-----------------------------:|------------:|
| Ordinary input | 2,021 | $2.00 | $0.0040420 |
| Cache read | 13,652,707 | $0.10 | $1.3652707 |
| Cache write | 714,526 | $2.50 | $1.7863150 |
| Output | 88,544 | $10.00 | $0.8854400 |
| **Total** | | | **$4.0410677** |

Total input is **14,369,254 tokens**, already including both cache categories;
do not add them again. Prices are GitHub's
[GPT-6.1 Sol default-context Copilot rates](https://docs.github.com/en/copilot/reference/copilot-billing/models-and-pricing),
not vendor-direct API estimates. The token calculation reconciles with the
recorded credit total.

An equal allocation is **$2.02053385 per article**, approximately **$2.02**.
It is a shared-session allocation, not separately metered article work.
Actual paid charges depend on
[included credits and applicable billing adjustments](https://docs.github.com/en/copilot/concepts/billing-and-usage/individuals/billing);
no invoice or account allowance was inspected.

This **replaces the former $2.00 placeholder**: the preserved $22.40 historical
estimate plus $4.0410677 usage value gives approximately **$26.44**.
Source-repository build costs and Perception execution charges are separate.

## Estimated hosting / runtime cost

| Component                               | Cost |
|-----------------------------------------|------|
| GitHub Pages hosting (public repo)      | $0 (free) |
| GitHub Actions (LinkedIn promotion)     | $0 — within free minutes for a public repo |
| LinkedIn API usage                      | $0 (free tier, personal posting) |
| **Total monthly run cost**              | **~$0** |

## Session log

| Date (ET)  | Session focus                                              | Est. AI cost |
|------------|------------------------------------------------------------|--------------|
| 2026-06-29 | Series setup, research (14 briefs), posts 1–6, LinkedIn automation, cost tooling | ~$19 |
| 2026-08-08 | Restaurant IR post: evidence review, drafting, security redaction | ~$1 |
| 2026-12-06 | Google site verification file and configuration review (estimate, not billing) | ~$0.10 |
| 2026-12-07 | Post-quantum private-PKI readiness research and post production | ~$1.00 |
| 2026-12-07 | Linux PQC timeline research and article addendum | ~$0.30 |
| 2026-12-07 | Post-quantum certificate approaches research and post production | ~$1.00 |
| 2026-12-10 | Perception two-part case study: 404.10677 recorded Copilot AI credits through 20:55:44 CST; shared production and revisions, not invoice or Perception charges | ~$4.04 |
