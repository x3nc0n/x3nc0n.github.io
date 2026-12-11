# COST.md — Blog Production & Hosting

Tracks the AI cost to **produce** this blog (the "AI-Accelerated DevSecOps" series and
future posts) and the estimated cost to **run** it. Source-repo *build* costs are tracked
in each repo's own `COST.md` and cited per-post; this file covers blog production only.

> Cost accounting here is deliberately **flat**: source-repo build cost (cited per post) +
> blog production cost (research / writing / review). No meta-costs, no recursion.

## Assumptions

- Model: **Claude Sonnet 4.6** for research, writing, and review agents.
- Indicative pricing used for estimates: **~$3 / M input tokens, ~$15 / M output tokens**.
- Figures are **estimates** derived from agent run scope (context read + output produced),
  not exact billing. Treat as order-of-magnitude.

## Per-post blog production (flat model)

Each post carries a small cost section built from these line items:

| Item                         | Est. cost / post |
|------------------------------|------------------|
| Research (per-post share)    | ~$0.40           |
| Writing (one drafting pass)  | ~$0.30           |
| Review / edit (one pass)     | ~$0.30           |
| **Blog production subtotal** | **~$1.00**       |

The post's total cost line = **source-repo build cost (from that repo's COST.md)** +
**~$1.00 blog production**.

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
| Perception two-part case study (research, writing, review; flat estimate) | 2 posts | ~$2.00 |
| **Estimated campaign total to date**             |                 | **~$24.40** |

_Updated each session as the campaign progresses._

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
| 2026-12-10 | Perception two-part case study: research, drafting, review allowance (flat estimate, not billing or Perception usage) | ~$2.00 |
