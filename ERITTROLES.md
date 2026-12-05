# ERITTROLES.md — "I Love English" Roles Handbook

> The complete, cross-linked reference for **every role** on the platform: who they are, how they get access, what they can and cannot do, what they see, how they connect to other roles, and how we keep them safe.

**Companion to:** `errit.md` (platform blueprint)
**Version:** 1.0
**Market context:** Algeria (Arabic, French, Tamazight, Darija; Algerian schools, trades, and institutions)
**Audience:** product, design, engineering (RBAC), support, content, legal, partners

---

## How to use this document

- Every role has a stable ID (`R01`…`R29`) and an anchor, so you can link directly: e.g. [Parent / Guardian](#role-parent).
- Each profile follows the **same template** (Section 3) so roles are comparable.
- Permission codes like `progress.read.class` are defined in the [Permission Catalogue](#9-permission-catalogue) and mapped back to roles.
- Workflows (`W01`…`W12`) in [Section 7](#7-cross-role-workflows) show how roles hand work to each other.
- Items marked ⚠ need confirmation with official sources, providers, or legal counsel before being finalized.

---

## Table of Contents

1. [Role Model Overview](#1-role-model-overview)
2. [Role Relationship Maps](#2-role-relationship-maps)
3. [Profile Template](#3-profile-template)
4. [Group A — Learners and Families](#4-group-a--learners-and-families)
   [Guest](#role-guest) · [Adult Learner](#role-adult-learner) · [Teen Learner](#role-teen-learner) · [Child Learner](#role-child-learner) · [Parent / Guardian](#role-parent) · [Senior Learner](#role-senior-learner)
5. [Group B — Educators](#5-group-b--educators)
   [Teacher](#role-teacher) · [Private Tutor](#role-tutor) · [Mentor (Volunteer)](#role-mentor) · [Pedagogical Inspector](#role-inspector)
6. [Groups C–G — Organizations, Content, Operations, Community, Governance](#6-groups-cg--organizations-content-operations-community-governance)
   [Institution Admin](#role-institution-admin) · [Company Training Manager](#role-company-manager) · [Sponsor / Funder](#role-sponsor) · [Content Author](#role-author) · [Content Reviewer](#role-reviewer) · [Linguist](#role-linguist) · [Audio/Media Producer](#role-media-producer) · [AI Quality Auditor](#role-ai-auditor) · [Assessment Lead](#role-assessment-lead) · [Support Agent](#role-support) · [Community Moderator](#role-moderator) · [Finance Officer](#role-finance) · [Partner Manager](#role-partner-manager) · [Data Analyst](#role-analyst) · [Wilaya Ambassador](#role-ambassador) · [Voucher Reseller](#role-reseller) · [Platform Admin](#role-platform-admin) · [Compliance Officer](#role-compliance) · [Super Admin](#role-super-admin)
7. [Cross-Role Workflows](#7-cross-role-workflows)
8. [Matrices: Interaction, RACI, Escalation, Separation of Duties](#8-matrices-interaction-raci-escalation-separation-of-duties)
9. [Permission Catalogue](#9-permission-catalogue)
10. [Role Lifecycle, Combinations and Switching](#10-role-lifecycle-combinations-and-switching)
11. [Data Visibility Rules](#11-data-visibility-rules)
12. [Role-Aware Notifications and Channels](#12-role-aware-notifications-and-channels)
13. [Abuse, Fraud and Safety Playbook](#13-abuse-fraud-and-safety-playbook)
14. [Implementation Notes (RBAC/ABAC)](#14-implementation-notes-rbacabac)
15. [Open Questions](#15-open-questions)

---

## 1. Role Model Overview

### 1.1 Principles

| # | Principle | Meaning in practice |
|---|---|---|
| 1 | **Least privilege** | A role gets only the permissions its job requires |
| 2 | **Scope-bound** | Permissions apply to a scope: *self, guardian-child, class, organization, region, partner, track, global* |
| 3 | **Multiple hats** | One person can hold several roles and switch between them ([Section 10](#10-role-lifecycle-combinations-and-switching)) |
| 4 | **Verified before trusted** | Teacher, tutor, institution, author, ambassador, reseller, and staff roles need verification |
| 5 | **Minors protected structurally** | Some capabilities are impossible for child accounts, not merely hidden |
| 6 | **Auditable** | Grants, publications, refunds, exports, overrides, and break-glass access are logged |
| 7 | **Human in the loop** | AI never makes high-stakes decisions alone (certificates, suspensions, safety escalations) |
| 8 | **Separation of duties** | Authors don't approve their own content; refunds above thresholds need two people |

### 1.2 Role groups and IDs

| Group | ID | Role | Trust tier |
|---|---|---|---|
| **A. Learners and families** | R01 | [Guest](#role-guest) | T0 Anonymous |
| | R02 | [Adult Learner](#role-adult-learner) | T1 Registered |
| | R03 | [Teen Learner](#role-teen-learner) | T1 Registered (guardian-linked) |
| | R04 | [Child Learner](#role-child-learner) | T1 Restricted (guardian-owned) |
| | R05 | [Parent / Guardian](#role-parent) | T2 Verified |
| | R06 | [Senior Learner](#role-senior-learner) | T1 (adult variant) |
| **B. Educators** | R07 | [Teacher](#role-teacher) | T2 Verified |
| | R08 | [Private Tutor](#role-tutor) | T2 Verified |
| | R09 | [Mentor (Volunteer)](#role-mentor) | T2 Verified |
| | R10 | [Pedagogical Inspector](#role-inspector) | T2 Verified (read-only) |
| **C. Organizations** | R11 | [Institution Admin](#role-institution-admin) | T3 Contracted |
| | R12 | [Company Training Manager](#role-company-manager) | T3 Contracted |
| | R13 | [Sponsor / Funder](#role-sponsor) | T3 Contracted (read-only) |
| **D. Content, AI, Assessment** | R14 | [Content Author](#role-author) | T3 Contracted |
| | R15 | [Content Reviewer](#role-reviewer) | T4 Staff |
| | R16 | [Linguist (Algerian Context)](#role-linguist) | T3/T4 |
| | R17 | [Audio/Media Producer](#role-media-producer) | T3/T4 |
| | R18 | [AI Quality Auditor](#role-ai-auditor) | T4 Staff |
| | R29 | [Assessment Lead](#role-assessment-lead) | T4 Staff |
| **E. Operations** | R19 | [Support Agent](#role-support) | T4 Staff |
| | R20 | [Community Moderator](#role-moderator) | T3/T4 |
| | R21 | [Finance Officer](#role-finance) | T4 Staff |
| | R22 | [Partner Manager](#role-partner-manager) | T4 Staff |
| | R23 | [Data Analyst](#role-analyst) | T4 Staff |
| **F. Community and growth** | R24 | [Wilaya Ambassador](#role-ambassador) | T3 Volunteer |
| | R25 | [Voucher Reseller](#role-reseller) | T3 Contracted |
| **G. Governance** | R26 | [Platform Admin](#role-platform-admin) | T5 Privileged |
| | R27 | [Compliance Officer](#role-compliance) | T5 Privileged |
| | R28 | [Super Admin](#role-super-admin) | T6 Root |

**Trust tiers:** T0 anonymous → T1 registered → T2 verified person → T3 contracted party → T4 staff → T5 privileged staff → T6 root.

### 1.3 Scope types

| Scope | Example | Used by |
|---|---|---|
| `self` | My profile and progress | R01–R06 and everyone for own data |
| `guardian_child` | Parent ↔ children | [R05](#role-parent) |
| `class` | Class 3A | [R07](#role-teacher), [R08](#role-tutor) |
| `org` | School X / Company Y | [R11](#role-institution-admin), [R12](#role-company-manager), [R10](#role-inspector) |
| `region` | Wilaya of Oran | [R24](#role-ambassador), [R25](#role-reseller) (aggregate) |
| `partner` | Co-branded portal | [R22](#role-partner-manager) |
| `track` | "Auto Repair English" | [R14](#role-author), [R15](#role-reviewer) |
| `global` | Whole platform | R26–R28 |

---

## 2. Role Relationship Maps

### 2.1 Who manages / supervises whom

```mermaid
flowchart TD
    SA[R28 Super Admin] --> PA[R26 Platform Admin]
    SA --> CO[R27 Compliance Officer]
    PA --> SUP[R19 Support Agent]
    PA --> MOD[R20 Community Moderator]
    PA --> FIN[R21 Finance Officer]
    PA --> PM[R22 Partner Manager]
    PA --> AN[R23 Data Analyst]
    PA --> REV[R15 Content Reviewer]
    REV --> AUT[R14 Content Author]
    REV --> LIN[R16 Linguist]
    REV --> MED[R17 Media Producer]
    PA --> AUD[R18 AI Quality Auditor]
    PA --> AL[R29 Assessment Lead]
    PM --> IA[R11 Institution Admin]
    PM --> CM[R12 Company Training Manager]
    PM --> SP[R13 Sponsor]
    PM --> AMB[R24 Wilaya Ambassador]
    PM --> RES[R25 Voucher Reseller]
    IA --> TCH[R07 Teacher]
    IA --> INS[R10 Inspector view access]
    TCH --> TEEN[R03 Teen Learner]
    TCH --> ADL[R02 Adult Learner]
    TCH --> CHD[R04 Child Learner via school license]
    PAR[R05 Parent] --> CHD
    PAR --> TEEN
    TUT[R08 Private Tutor] --> ADL
    TUT --> TEEN
```

### 2.2 How work and information flow between roles

```mermaid
flowchart LR
    LRN[Learners R02/R03/R04/R06] -- submits work --> TCH[Teacher R07 / Tutor R08]
    TCH -- feedback and grades --> LRN
    LRN -- reports and consent --> PAR[Parent R05]
    PAR -- limits and payment --> LRN
    TCH -- class reports --> IA[Institution Admin R11]
    IA -- aggregated reports --> INS[Inspector R10]
    IA -- impact reports --> SPN[Sponsor R13]
    AUT[Author R14] -- drafts --> REV[Reviewer R15]
    REV -- published lessons --> LRN
    LRN -- flags and feedback --> AUT
    AI[AI Tutor] -- sampled interactions --> AUD[AI Auditor R18]
    AUD -- tickets --> AUT
    AUD -- prompt changes --> PA[Platform Admin R26]
    SUP[Support R19] -- escalates --> FIN[Finance R21]
    SUP -- escalates --> MOD[Moderator R20]
    MOD -- high-risk incidents --> CO[Compliance R27]
    RES[Reseller R25] -- vouchers --> LRN
    AMB[Ambassador R24] -- referrals and events --> LRN
```

### 2.3 Role dependency summary (quick table)

| Role | Created / granted by | Manages | Escalates to | Receives work from |
|---|---|---|---|---|
| [Guest](#role-guest) | Automatic | — | — | — |
| [Adult Learner](#role-adult-learner) | Self-registration | — | [Support](#role-support) | [Teacher](#role-teacher), [Tutor](#role-tutor), [Mentor](#role-mentor) |
| [Teen Learner](#role-teen-learner) | Self + [Parent](#role-parent) consent, or school | — | [Parent](#role-parent), [Teacher](#role-teacher) | [Teacher](#role-teacher) |
| [Child Learner](#role-child-learner) | [Parent](#role-parent) or [Institution Admin](#role-institution-admin) | — | [Parent](#role-parent) | [Teacher](#role-teacher) |
| [Parent](#role-parent) | Self-registration + verification | Child/Teen profiles | [Support](#role-support) | Platform reports |
| [Teacher](#role-teacher) | [Institution Admin](#role-institution-admin) invite / document check | Classes | [Institution Admin](#role-institution-admin), [Support](#role-support) | Students' submissions |
| [Institution Admin](#role-institution-admin) | [Partner Manager](#role-partner-manager) | Teachers, org learners | [Partner Manager](#role-partner-manager) | Teacher reports |
| [Content Author](#role-author) | [Reviewer](#role-reviewer)/[Platform Admin](#role-platform-admin) | — | [Reviewer](#role-reviewer) | Learner flags |
| [Support Agent](#role-support) | [Platform Admin](#role-platform-admin) | Tickets | [Finance](#role-finance), [Moderator](#role-moderator), [Compliance](#role-compliance) | Users |
| [Platform Admin](#role-platform-admin) | [Super Admin](#role-super-admin) | Staff roles (below Super Admin) | [Super Admin](#role-super-admin) | All |

---

## 3. Profile Template

Every role profile in Sections 4–6 uses this structure:

| Block | Content |
|---|---|
| **Identity card** | ID, group, trust tier, scope types, who grants it, can it be combined |
| **Summary** | One-paragraph purpose |
| **Linked roles** | Works with · Managed by · Manages · Escalates to · Hands off to |
| **Entry and verification** | How a person becomes this role |
| **Goals and pains** | What they want and what frustrates them |
| **Capabilities** | What they can do (permission codes → [catalogue](#9-permission-catalogue)) |
| **Restrictions** | What they cannot do |
| **Key screens** | Dashboard/workspace elements |
| **User stories + acceptance** | 2–4 stories with testable acceptance criteria |
| **Workflows** | Which [W-flows](#7-cross-role-workflows) they take part in |
| **Data visibility** | What data they can and cannot see |
| **Notifications** | What they receive, and through which channel |
| **KPIs** | How we measure this role's success |
| **Risks and controls** | Abuse scenarios and mitigations |
| **Edge cases** | Unusual situations and how they are handled |

---

## 4. Group A — Learners and Families

<a id="role-guest"></a>
### R01 · Guest

| Field | Value |
|---|---|
| **ID / Group / Tier** | R01 / A / T0 |
| **Scope** | Temporary device session |
| **Granted by** | Automatic (no sign-up) |
| **Can combine with** | None (becomes [Adult Learner](#role-adult-learner), [Teen](#role-teen-learner), or [Parent](#role-parent) on sign-up) |

**Summary.** An anonymous visitor who explores the platform. The goal is to deliver one real moment of value in under two minutes and convert to an account.

**Linked roles**
- Becomes → [Adult Learner](#role-adult-learner) · [Parent](#role-parent) (to create a child profile) · [Teacher](#role-teacher) (after sign-up and verification)
- Supported by → [Support Agent](#role-support) (public help center only)

**Entry and verification:** none. Device-based temporary session; cookies/local storage with consent banner (Arabic/French/English).

**Goals and pains:** "I want to see if this works for me before I register." Pains: forced sign-up, slow loading on weak data, English-only screens.

**Capabilities** — `demo.play`, `catalog.browse`, `lang.switch`, `pricing.view`
- One demo lesson (e.g., "Ordering at a café in Algiers").
- 5-question mini placement preview (not saved as a level).
- Browse tracks (Career, Exam Prep, Kids), pricing, FAQs.

**Restrictions:** no saved progress, no AI tutor chat, no speaking coach, no downloads, no community, no payments.

**Key screens:** language selector (AR/FR/EN) · "Try a lesson now" card · track catalog · pricing · "Save my progress" sign-up banner.

**User stories**
1. *As a guest, I try a lesson without registering.* **Accept:** first interactive screen loads in < 3 s on 3G-class connection; no login wall before the lesson.
2. *As a guest, my demo result is carried into my new account.* **Accept:** after sign-up, the demo score and chosen language are imported.
3. *As a guest, I see prices in DZD.* **Accept:** pricing page shows DZD by default; no currency confusion.

**Workflows:** [W01 Onboarding](#w01--learner-onboarding-and-placement).

**Data visibility:** none beyond public content.

**Notifications:** none (no identity).

**KPIs:** demo start rate, demo completion rate, demo→signup conversion (target > 15%).

**Risks and controls**

| Risk | Control |
|---|---|
| Scraping/bots | Rate limiting; CAPTCHA only on suspicious traffic |
| Content theft | Demo content limited; watermarked audio |

**Edge cases:** guest on a shared cyber-café PC → no persistent storage after the session ends (privacy mode toggle); guest switching device mid-demo → no carry-over (explained in UI).

---

<a id="role-adult-learner"></a>
### R02 · Adult Learner (18+)

| Field | Value |
|---|---|
| **ID / Group / Tier** | R02 / A / T1 |
| **Scope** | `self` (plus `class`/`org` memberships) |
| **Granted by** | Self-registration (phone OTP, email, or Google) |
| **Can combine with** | [Parent](#role-parent), [Teacher](#role-teacher), [Author](#role-author), [Mentor](#role-mentor), [Ambassador](#role-ambassador), [Tutor](#role-tutor) |

**Summary.** The core user: students, graduates, workers, tradespeople, professionals, freelancers, travelers — anyone 18+ learning English by chosen mode and track.

**Linked roles**
- Works with → [Teacher](#role-teacher) (class), [Tutor](#role-tutor), [Mentor](#role-mentor), [Company Training Manager](#role-company-manager) (employer cohorts)
- Managed by → no one (self-managed); billing via [Finance](#role-finance) policies
- Escalates to → [Support Agent](#role-support); safety reports → [Moderator](#role-moderator)
- Referred by → [Ambassador](#role-ambassador), [Reseller](#role-reseller) (vouchers)

**Entry and verification:** phone OTP (SMS/WhatsApp) preferred in Algeria; email/Google optional. No identity documents required. Student discount requires proof (card/certificate) → [Support](#role-support) or automatic institution email domain.

**Goals and pains:** goals — pass exams, get a job, serve foreign clients, travel, study abroad. Pains — limited data, no time, fear of speaking, generic foreign content, no proof of level.

**Capabilities** — `lesson.play`, `lesson.download` (plan-based), `review.practice`, `ai.tutor.use` (quota), `speech.coach.use`, `mission.submit`, `progress.read.own`, `class.join`, `billing.pay`, `billing.view.own`, `cert.view.own`, `portfolio.manage.own`, `data.export.own`, `data.delete.own`, `consent.manage.own`, `report.create`, `community.post` (plan/moderation limits)

**Restrictions:** no access to other learners' private data; no content editing; no staff tools; AI use limited by plan quotas; cannot approve own certificates.

**Key screens:** Today's plan · CEFR bar · skills radar (listening, speaking, reading, writing, vocabulary, grammar) · streak/XP · review queue · missions · AI shortcut · "My track" · certificates/portfolio · offline downloads · data meter · privacy center.

**User stories**
1. *As a learner, I choose a mode (Quick Start, Career, Conversation First…) and can change it anytime.* **Accept:** change takes effect next session; history preserved.
2. *As a learner on limited data, I download a pack on Wi-Fi and study offline.* **Accept:** pack opens with no connection; progress syncs later without loss.
3. *As a learner, my recurring mistakes return as short drills.* **Accept:** after 3 repeats of an error, a targeted drill is scheduled within 48 h.
4. *As a learner, I delete my data and voice recordings.* **Accept:** deletion request confirmed; recordings removed within the stated retention window; confirmation message sent.

**Workflows:** [W01](#w01--learner-onboarding-and-placement) · [W02](#w02--teacher-assignment-to-feedback-loop) · [W05](#w05--voucher-sale-and-redemption) · [W07](#w07--certificate-issuance-levels-23) · [W09](#w09--data-subject-request-export--delete).

**Data visibility:** sees own progress, errors, certificates, payments. Never sees other learners' details (leaderboards show nickname/initials only, opt-in).

**Notifications:** daily reminder (push/WhatsApp opt-in), streak-at-risk, new mission, assignment due, subscription expiry, weekly report. All opt-in/out per channel.

**KPIs:** D1/D7/D30 retention, lessons per week, CEFR sub-level gain per 3 months, speaking tasks per week, free→paid conversion.

**Risks and controls**

| Risk | Control |
|---|---|
| Account sharing | Device limits by plan; anomaly alerts |
| XP/streak farming | Server-side validation; accuracy-weighted XP |
| Over-reliance on AI | Hints before answers; "try first" prompts |
| Unsafe behavior in community | Report button; [Moderator](#role-moderator) review |

**Edge cases:** learner is also a [Parent](#role-parent) → role switcher; adult learner joins a company cohort → [HR manager](#role-company-manager) sees only progress aggregates, with a consent notice; user loses phone number → recovery via email or [Support](#role-support) identity check.

---

<a id="role-teen-learner"></a>
### R03 · Teen Learner (13–17)

| Field | Value |
|---|---|
| **ID / Group / Tier** | R03 / A / T1 (guardian-linked) |
| **Scope** | `self`, `class` |
| **Granted by** | Self-registration with guardian link, or school/[Institution](#role-institution-admin) enrolment |
| **Can combine with** | None (turns into [Adult Learner](#role-adult-learner) at 18) |

**Summary.** School-aged learners (CEM/Lycée) preparing for BEM/BAC and building speaking confidence, with safety defaults stronger than for adults.

**Linked roles**
- Works with → [Teacher](#role-teacher), [Parent](#role-parent), [Mentor](#role-mentor) *(not directly; no private contact with minors at launch)*
- Managed by → [Parent](#role-parent) (consent, limits, payments)
- Escalates to → [Parent](#role-parent), [Teacher](#role-teacher), then [Support](#role-support)

**Entry and verification:** age band selection; guardian invitation (phone/email) for consent; or class code from a verified [Teacher](#role-teacher) with school-level consent on file ⚠ (confirm legal minimum age and consent rules with counsel).

**Goals and pains:** goals — higher exam marks, speaking confidence, homework done. Pains — peer pressure, exam stress, limited phone access at home.

**Capabilities** — `lesson.play`, `review.practice`, `exam.simulator.use`, `ai.tutor.use` (teen-safe profile), `speech.coach.use`, `class.join`, `assignment.submit`, `progress.read.own`, `leaderboard.optin`, `report.create`

**Restrictions:** leaderboards **off by default**; no private messaging with non-class users; no public posting; no purchases without [Parent](#role-parent) approval; AI in teen-safe mode (topic limits, filters).

**Key screens:** exam countdown (BEM/BAC) · stream-based plan (Sciences, Maths, Gestion, Lettres, Langues…) · homework due · weekly goal · calm-mode toggle during exam weeks.

**User stories**
1. *As a teen, I practice exam-style tasks for my stream.* **Accept:** simulator mirrors official structure using original questions; timed mode available.
2. *As a teen, I hide myself from leaderboards.* **Accept:** one-tap opt-out; not visible to anyone except teacher in class view.
3. *As a teen, I see my teacher's homework in my daily plan.* **Accept:** assigned tasks appear within 1 minute of assignment.

**Workflows:** [W01](#w01--learner-onboarding-and-placement) · [W02](#w02--teacher-assignment-to-feedback-loop) · [W03](#w03--parent-consent-and-child-setup).

**Data visibility:** own data; [Parent](#role-parent) sees summaries; [Teacher](#role-teacher) sees class-scoped data.

**Notifications:** exam countdown, homework due, weekly summary; quiet hours defined by guardian (e.g., prayer, study, sleep).

**KPIs:** weekly active, exam simulator completion, score improvement, homework completion.

**Risks and controls**

| Risk | Control |
|---|---|
| Age falsification | Guardian link for paid actions; light age signals |
| Cyberbullying | No public chat; report path; moderated class spaces |
| Exam stress | Calm mode; no streak guilt; "rest day" feature |

**Edge cases:** teen without guardian phone → school-led consent via [Institution Admin](#role-institution-admin); teen turns 18 → account transitions per [Section 10](#10-role-lifecycle-combinations-and-switching).

---

<a id="role-child-learner"></a>
### R04 · Child Learner (6–12)

| Field | Value |
|---|---|
| **ID / Group / Tier** | R04 / A / T1 Restricted |
| **Scope** | `self` within `guardian_child` or `class` |
| **Granted by** | [Parent](#role-parent) or [Institution Admin](#role-institution-admin) (school licence with consent) — **never self-registered** |
| **Can combine with** | None |

**Summary.** Young learners using play-based, story-driven lessons with the mascot **Fennec**, in a closed, ad-free, scripted environment.

**Linked roles**
- Managed by → [Parent](#role-parent), [Teacher](#role-teacher) (in school use)
- Escalates to → "Ask a grown-up" gate → [Parent](#role-parent)
- Content from → [Author](#role-author) (kids' track) approved by [Reviewer](#role-reviewer) and [Linguist](#role-linguist)

**Entry and verification:** created by adult; stage selected (6–8 *Little Learners*, 9–11 *Explorers*); consent recorded ([W03](#w03--parent-consent-and-child-setup)).

**Goals and pains:** goals — fun, stickers, stories. Pains — long text, complex UI, frustration with errors.

**Capabilities** — `lesson.play.kids`, `story.play`, `game.play`, `ai.tutor.safe` (scripted mascot only), `sticker.collect`, `progress.read.own.simple`

**Restrictions (structural):** no free-text chat, no open voice chat with humans, no public profile, no leaderboards (default), no external links, no ads, no purchases, no data export/deletion (guardian only), no social sharing.

**Key screens:** big "Play" button · Fennec mascot · sticker book · today's story · "Ask a grown-up" gate · optional parent-timer overlay.

**User stories**
1. *As a child, I tap pictures and hear words.* **Accept:** every tappable item has audio; no reading required for navigation.
2. *As a child, I earn stickers for effort.* **Accept:** rewards are cosmetic; no losing stickers.
3. *As a parent's child, I cannot leave the learning area by accident.* **Accept:** exits require adult gate (simple arithmetic or parent PIN).

**Workflows:** [W03](#w03--parent-consent-and-child-setup) · [W11](#w11--safety-incident-escalation).

**Data visibility:** minimal; voice recordings not stored by default.

**Notifications:** none to the child; reminders go to the [Parent](#role-parent).

**KPIs:** session completion, story completion, return rate (parent-reported satisfaction).

**Risks and controls:** unsafe AI output → closed phrase set; accidental purchases → payments impossible; excessive screen time → [Parent](#role-parent) limits.

**Edge cases:** sibling shares a tablet → profile picker with parent PIN; child outgrows stage → suggested move to Explorers/Teen; school uses classroom projector → [one-device classroom mode](#role-teacher).

---

<a id="role-parent"></a>
### R05 · Parent / Guardian

| Field | Value |
|---|---|
| **ID / Group / Tier** | R05 / A / T2 |
| **Scope** | `guardian_child` |
| **Granted by** | Self-registration + phone verification |
| **Can combine with** | [Adult Learner](#role-adult-learner), [Teacher](#role-teacher), [Ambassador](#role-ambassador) |

**Summary.** The responsible adult who creates and supervises child/teen profiles, controls safety settings, receives reports, and pays.

**Linked roles**
- Manages → [Child Learner](#role-child-learner), [Teen Learner](#role-teen-learner)
- Works with → [Teacher](#role-teacher) (moderated messaging), [Support](#role-support)
- Escalates to → [Support](#role-support) (billing, custody), [Moderator](#role-moderator) (safety reports)
- Receives from → platform weekly reports, [Teacher](#role-teacher) progress notes

**Entry and verification:** phone OTP; consent acceptance (policy version + timestamp); optional ID check only for disputes (e.g., custody) via [Support](#role-support) + [Compliance](#role-compliance).

**Goals and pains:** goals — safe, effective learning; see progress without effort; affordable price. Pains — fear of screen time, unclear value, payment friction (no international card).

**Capabilities** — `child.create`, `child.delete`, `child.limits.set`, `child.ai.toggle`, `child.community.toggle`, `progress.read.child`, `report.read.child`, `consent.manage.child`, `billing.pay`, `billing.view.own`, `voucher.redeem`, `data.export.child`, `data.delete.child`, `report.create`

**Restrictions:** cannot edit grades or scores; cannot read private teacher–student messages beyond platform summaries (safeguarding exceptions per policy); cannot see other families' data.

**Key screens:** child switcher · weekly report (Arabic/French) · time limits and quiet hours · AI/community toggles · billing (CIB/Edahabia/BaridiMob/voucher) · consent center · "Talk to a human" help.

**User stories**
1. *As a parent, I receive a weekly progress message on WhatsApp or SMS.* **Accept:** message is in my language, under 300 characters + link; opt-out one tap.
2. *As a parent, I set daily limits and quiet hours (e.g., during Ramadan evenings).* **Accept:** limits enforced server-side on all devices.
3. *As a parent, I turn off AI chat for my 9-year-old.* **Accept:** takes effect immediately; child sees only static lessons.
4. *As a parent, I pay by voucher because I have no card.* **Accept:** code redeems in < 10 s; plan activates immediately.

**Workflows:** [W03](#w03--parent-consent-and-child-setup) · [W05](#w05--voucher-sale-and-redemption) · [W09](#w09--data-subject-request-export--delete) · [W12](#w12--refund-and-payment-dispute).

**Data visibility:** child progress summaries, time spent, strengths/weaknesses, certificates; not full AI chat logs (child profiles have none); teen details limited to age-appropriate summaries.

**Notifications:** weekly report, time-limit hit, payment due, safety notices, teacher notes.

**KPIs:** weekly report open rate, Family plan retention, consent completion rate, support tickets per 1,000 parents.

**Risks and controls**

| Risk | Control |
|---|---|
| Shared device confusion | Profile PIN; auto-lock |
| Custody dispute | Verified process via [Support](#role-support)/[Compliance](#role-compliance); freeze changes during dispute |
| Over-monitoring of teens | Transparency: teen sees what parent sees |

**Edge cases:** two guardians on one child → co-guardian invite with equal or limited rights; parent deletes account → child data deleted/transferred per rules; school-created child profile → parent can claim and take over after verification.

---

<a id="role-senior-learner"></a>
### R06 · Senior Learner (variant of Adult)

| Field | Value |
|---|---|
| **ID / Group / Tier** | R06 / A / T1 |
| **Scope** | `self` |
| **Granted by** | Adult Learner with *Senior Mode* enabled (self or family member) |
| **Can combine with** | Any adult role |

**Summary.** Adults 60+ (retirees, grandparents, travelers) with accessibility defaults: large text, slower audio, calm pace.

**Linked roles:** Works with → [Parent](#role-parent)/family helper (optional remote reminder setup, with consent) · [Mentor](#role-mentor) (friendly conversation sessions) · Escalates to → [Support](#role-support).

**Capabilities** — same as [Adult Learner](#role-adult-learner) plus `ui.senior.mode`, `reminder.delegate` (to a family member with consent).

**Restrictions:** gamification pressure reduced (no streak guilt, no leaderboards by default).

**Key screens:** simplified home (3 big buttons: Learn, Speak, Review) · slowed audio control · large-text lessons · "Call for help" link.

**User stories**
1. *As a senior, I read large text and hear slower speech.* **Accept:** font ≥ 20 px default; audio speed 0.75× default.
2. *As a senior, my child sets my reminders.* **Accept:** only with my explicit consent; I can revoke.

**KPIs:** session completion, satisfaction score, support contact rate.

**Edge cases:** hearing/vision difficulties → captions, transcripts, voice navigation; low digital literacy → guided first-run walkthrough in Arabic/French.

---

## 5. Group B — Educators

<a id="role-teacher"></a>
### R07 · Teacher (School / Center)

| Field | Value |
|---|---|
| **ID / Group / Tier** | R07 / B / T2 |
| **Scope** | `class`, `org` |
| **Granted by** | [Institution Admin](#role-institution-admin) invite, or document verification by [Support](#role-support)/[Partner Manager](#role-partner-manager) |
| **Can combine with** | [Adult Learner](#role-adult-learner), [Author](#role-author), [Parent](#role-parent), [Mentor](#role-mentor) |

**Summary.** Runs classes, assigns work, reviews speaking/writing, monitors progress, and reports to the school. Gets AI help (Teacher Co-Pilot) but keeps final authority.

**Linked roles**
- Manages → [Teen](#role-teen-learner), [Adult](#role-adult-learner), [Child](#role-child-learner) learners in their classes
- Managed by → [Institution Admin](#role-institution-admin)
- Works with → [Parent](#role-parent), [Author](#role-author) (content requests), [Inspector](#role-inspector) (observation)
- Escalates to → [Institution Admin](#role-institution-admin), [Support](#role-support), [Moderator](#role-moderator) (safety)
- Hands off to → [Reviewer](#role-reviewer) (resource suggestions)

**Entry and verification:** invite link → verify phone/email → accept teacher code of conduct → short "platform basics" test → status *Verified*. For independent verification: employment letter/teaching authorization + manual review ⚠.

**Goals and pains:** goals — give every pupil speaking time, save grading time, show progress. Pains — 35–45 pupils per class, limited devices, curriculum pressure, little time.

**Capabilities** — `class.create`, `class.manage`, `student.invite`, `assignment.create`, `assignment.grade`, `submission.review`, `progress.read.class`, `report.class.export`, `copilot.use`, `resource.draft`, `message.guardian.template`, `worksheet.print`, `classroom.onedevice`

**Restrictions:** no access outside own classes; cannot publish platform content; no payment data; cannot delete student accounts; cannot message minors privately outside class channels.

**Key screens:** class overview · assignment tracker · submission queue sorted by "needs attention" · alerts (inactive/declining) · exam-readiness heatmap · Co-Pilot lesson planner · resource library · printable worksheets · parent messaging templates.

**User stories**
1. *As a teacher, I create a class and share a join code.* **Accept:** code expires in 7 days by default; join requests require approval for minors.
2. *As a teacher, I see who struggles with "third-person -s" and assign a drill.* **Accept:** error heatmap by skill; one-click assignment to selected students.
3. *As a teacher, I review speaking submissions quickly.* **Accept:** AI pre-score shown as *suggestion*; override saves with reason; batch actions available.
4. *As a teacher with one projector and few phones, I run a lesson.* **Accept:** one-device mode generates a shared answer code and printable sheets.

**Workflows:** [W02](#w02--teacher-assignment-to-feedback-loop) · [W04](#w04--institution-onboarding) · [W03](#w03--parent-consent-and-child-setup) (school-led) · [W11](#w11--safety-incident-escalation).

**Data visibility:** class members' progress, submissions, error profiles; not payments; voice recordings only when learner/guardian consent allows.

**Notifications:** new submissions, at-risk students, deadlines, admin announcements, content updates.

**KPIs:** active classes weekly, assignment completion rate, median time-to-feedback < 3 days, teacher NPS.

**Risks and controls**

| Risk | Control |
|---|---|
| Fake teacher seeking access to minors | Verification, org-issued invites, no private messaging to minors |
| Class code leaks | Expiry, approval, revoke/regenerate |
| AI score over-trust | AI labeled "suggested"; mandatory teacher confirmation for grades |

**Edge cases:** teacher teaches in two schools → two org memberships with separate visibility; teacher leaves school → classes reassigned by [Institution Admin](#role-institution-admin), teacher keeps personal account; student transfers → class link removed, history stays with student.

---

<a id="role-tutor"></a>
### R08 · Private Tutor

| Field | Value |
|---|---|
| **ID / Group / Tier** | R08 / B / T2 |
| **Scope** | `class` (private groups), own students |
| **Granted by** | Application → ID + qualification review → demo evaluation by [Reviewer](#role-reviewer)/[Partner Manager](#role-partner-manager) |
| **Can combine with** | [Adult Learner](#role-adult-learner), [Author](#role-author), [Ambassador](#role-ambassador) |

**Summary.** Independent teachers who use the platform for homework, tracking, and (V2) discovery by learners.

**Linked roles:** Manages → own [Adult](#role-adult-learner)/[Teen](#role-teen-learner) students (teens only with [Parent](#role-parent) consent) · Works with → [Parent](#role-parent), [Mentor](#role-mentor) · Escalates to → [Support](#role-support), [Moderator](#role-moderator).

**Entry and verification:** ID check; qualification evidence (degree, certificate, experience letter); recorded demo/sample; code of conduct; badge levels *Verified → Experienced → Top Rated*.

**Capabilities** — `group.create`, `assignment.create`, `submission.review`, `progress.read.ownstudents`, `profile.public.manage` (V2), `booking.manage` (V2), `copilot.use`

**Restrictions:** no access to non-linked learners; no off-platform solicitation; no direct contact with children; fees/commission per platform policy (V2).

**Key screens:** my students · assignments · reviews · tutor profile (V2) · earnings (V2) · availability calendar (V2).

**User stories**
1. *As a tutor, I give homework between sessions.* **Accept:** assignment reaches student in plan; completion visible next session.
2. *As a tutor, I appear in a verified directory (V2).* **Accept:** only verified tutors listed; ratings only from real students.

**Workflows:** [W02](#w02--teacher-assignment-to-feedback-loop) (adapted) · [W11](#w11--safety-incident-escalation).

**KPIs:** active students per tutor, homework completion, rating, complaint rate.

**Risks and controls:** unqualified tutor → verification, rating, suspension path; contact-sharing → pattern detection (adults only); payment disputes (V2) → escrow with [Finance](#role-finance).

**Edge cases:** tutor also teaches in a school → separate roles/scopes; student leaves tutor → data link removed, student keeps own history.

---

<a id="role-mentor"></a>
### R09 · Mentor (Volunteer)

| Field | Value |
|---|---|
| **ID / Group / Tier** | R09 / B / T2 |
| **Scope** | `mentor_queue` (adults only at launch) |
| **Granted by** | Application → short test → conduct agreement; screening for any minor contact (recommended: **no minor contact**) |

**Summary.** Volunteers (professionals, diaspora, advanced learners) who give human encouragement and friendly feedback on adult learners' speaking missions.

**Linked roles:** Works with → [Adult Learner](#role-adult-learner), [Senior Learner](#role-senior-learner), [Ambassador](#role-ambassador) (clubs) · Managed by → [Moderator](#role-moderator) · Escalates to → [Moderator](#role-moderator).

**Capabilities** — `mentor.queue.read`, `mentor.feedback.write`, `room.join.mentor`

**Restrictions:** cannot grade formally, cannot see learner identity beyond nickname/level, cannot exchange contact details, cannot access minors.

**Key screens:** mentor queue · feedback templates ("What went well / one thing to try") · session calendar.

**User stories:** *As a mentor, I leave a warm, specific comment on a voice mission.* **Accept:** template guides tone; learner can rate helpfulness.

**KPIs:** helpfulness rating, response time (< 48 h), retention of mentors.

**Risks and controls:** inappropriate contact → moderated channel, reports, bans; mentor burnout → capped queue size.

**Edge cases:** mentor is also a learner → separate modes to avoid conflict of interest.

---

<a id="role-inspector"></a>
### R10 · Pedagogical Inspector (Observer)

| Field | Value |
|---|---|
| **ID / Group / Tier** | R10 / B / T2 (read-only) |
| **Scope** | `org` or partner-defined set of schools ⚠ (depends on agreements with education authorities) |
| **Granted by** | [Partner Manager](#role-partner-manager) + [Institution Admin](#role-institution-admin) consent |

**Summary.** An education-authority or institutional observer who views aggregate teaching/learning indicators for pilot programs. Read-only, aggregate-first.

**Linked roles:** Works with → [Institution Admin](#role-institution-admin), [Teacher](#role-teacher) · Managed by → [Partner Manager](#role-partner-manager) · Receives from → [Analyst](#role-analyst) (reports).

**Capabilities** — `progress.read.org.agg`, `report.org.read`, `lesson.preview`, `class.observe` (with teacher consent)

**Restrictions:** no individual learner PII, no editing, no messaging learners.

**Key screens:** pilot dashboard (usage, level distribution, assignment completion) · lesson previews · downloadable pilot report.

**User stories:** *As an inspector, I see whether the pilot improved speaking outcomes.* **Accept:** report shows cohort-level metrics with confidence notes; no names.

**KPIs:** reports accessed; recognition/partnership decisions informed.

**Risks and controls:** misuse of data for individual evaluation of teachers → agreement + aggregation thresholds (e.g., minimum group size of 10).

**Edge cases:** observer requests class visit → needs [Teacher](#role-teacher) consent and logged session.

---

## 6. Groups C–G — Organizations, Content, Operations, Community, Governance

### Group C — Organizations

<a id="role-institution-admin"></a>
#### R11 · Institution Admin (School / University / Training Center)

| Field | Value |
|---|---|
| **ID / Group / Tier** | R11 / C / T3 |
| **Scope** | `org` |
| **Granted by** | [Partner Manager](#role-partner-manager) after contract and organization verification |
| **Can combine with** | [Teacher](#role-teacher), [Adult Learner](#role-adult-learner) |

**Summary.** The organization's owner on the platform: imports people, assigns licences, brands the portal, reads reports, pays invoices.

**Linked roles**
- Manages → [Teacher](#role-teacher), learners of the org ([Child](#role-child-learner), [Teen](#role-teen-learner), [Adult](#role-adult-learner))
- Managed by → [Partner Manager](#role-partner-manager)
- Works with → [Inspector](#role-inspector), [Finance](#role-finance) (invoices), [Support](#role-support)
- Escalates to → [Partner Manager](#role-partner-manager), [Compliance](#role-compliance) (data requests)

**Entry and verification:** official letter/registration/stamp ⚠; contract signed; designated admin identity verified; 2FA recommended; multiple admins allowed (owner + deputies).

**Goals and pains:** goals — measurable learning outcomes, easy rollout, fair cost. Pains — time to import, teacher training, privacy worries, reporting to hierarchy.

**Capabilities** — `org.manage`, `org.import`, `org.brand`, `license.assign`, `role.grant.org`, `teacher.verify.confirm`, `class.read.org`, `progress.read.org` (agg + lists within policy), `report.org.export`, `billing.view.org`, `invoice.download`, `consent.collect.school` (school-led consent records)

**Restrictions:** cannot read individual voice recordings or AI chats by default; cannot see other orgs; cannot change global content; cannot grant roles above the org scope.

**Key screens:** seats used/available · cohort analytics (level distribution by grade/teacher) · teacher activity · CSV import wizard · branding (logo/colors) · contract/invoices · export center · support contact.

**User stories**
1. *As an admin, I import 400 students from a CSV.* **Accept:** validation report lists errors per row; duplicates detected; guardians receive consent requests where required.
2. *As an admin, I brand the portal.* **Accept:** logo and colors applied within minutes; accessibility contrast checked automatically.
3. *As an admin, I export a monthly report for management.* **Accept:** PDF/Excel in Arabic or French; aggregated by default.

**Workflows:** [W04](#w04--institution-onboarding) · [W03](#w03--parent-consent-and-child-setup) (school-led) · [W12](#w12--refund-and-payment-dispute).

**Data visibility:** org users' profiles (name, class, level), progress; aggregated analytics; invoices.

**Notifications:** low seats, monthly report ready, renewal reminders, teacher verification requests.

**KPIs:** seat utilization > 70%, active teachers %, renewal rate, time to first class (< 14 days).

**Risks and controls:** admin misuses personal data → role-limited views, audit log, contract clause; admin leaves → ownership transfer procedure; CSV with wrong data → staged import with preview.

**Edge cases:** institution with several campuses → sub-orgs; shared admin accounts forbidden (named admins only); school year rollover → promote classes with one action.

---

<a id="role-company-manager"></a>
#### R12 · Company Training Manager (HR)

| Field | Value |
|---|---|
| **ID / Group / Tier** | R12 / C / T3 |
| **Scope** | `org` (company) |
| **Granted by** | [Partner Manager](#role-partner-manager) |

**Summary.** Trains employees in job-specific English (call center, hospitality, energy, healthcare, tourism, logistics).

**Linked roles:** Manages → enrolled employees ([Adult Learners](#role-adult-learner)) at cohort level · Works with → [Partner Manager](#role-partner-manager), [Author](#role-author) (custom tracks), [Analyst](#role-analyst) · Escalates to → [Partner Manager](#role-partner-manager).

**Capabilities** — `cohort.create`, `track.assign`, `progress.read.org.agg`, `report.org.export`, `seat.manage`, `customtrack.request`, `billing.view.org`

**Restrictions:** cannot read employees' AI chats, voice notes, or detailed error logs unless the employee consents; cannot use data for disciplinary decisions (contractual and displayed to employees).

**Key screens:** cohort list · completion and level gain · skills gaps by department · ROI report · seat management · custom track request form.

**User stories**
1. *As HR, I enroll 40 call-center employees in "Customer Service English".* **Accept:** invites sent by SMS/email; progress visible by cohort.
2. *As an employee, I know what my employer can see.* **Accept:** a transparency notice at enrolment lists visible data.

**Workflows:** [W04](#w04--institution-onboarding) (adapted).

**KPIs:** completion rate, average CEFR gain, cost per level gained, renewal rate.

**Risks and controls:** surveillance concerns → transparency, minimum group size for reports, consent for individual views.

**Edge cases:** employee leaves company → org access ends, personal account continues; employee holds personal paid plan + corporate seat → both coexist.

---

<a id="role-sponsor"></a>
#### R13 · Sponsor / Funder

| Field | Value |
|---|---|
| **ID / Group / Tier** | R13 / C / T3 (read-only) |
| **Scope** | `partner` (sponsored program) |
| **Granted by** | [Partner Manager](#role-partner-manager) |

**Summary.** NGOs, companies, or public programs funding seats for learners who cannot pay (scholarship seats), who need transparency on impact.

**Linked roles:** Works with → [Partner Manager](#role-partner-manager), [Analyst](#role-analyst) · Receives from → [Ambassador](#role-ambassador) (field stories, with consent) · Funds → [Adult](#role-adult-learner)/[Teen](#role-teen-learner) learners (sponsored seats).

**Capabilities** — `impact.read.agg`, `report.sponsor.export`, `story.read.consented`

**Restrictions:** no personal data; no learner contact; no steering of individual outcomes.

**Key screens:** beneficiaries by wilaya/age/gender (aggregate) · learning outcomes · completion · stories with consent · spend vs. budget.

**User stories:** *As a sponsor, I see how many sponsored learners improved by one CEFR sub-level.* **Accept:** report with method notes and minimum group sizes.

**KPIs:** sponsor renewal, cost per outcome, story consent rate.

**Risks and controls:** sponsor branding in kids' areas → forbidden; sponsor influence on content → editorial independence clause.

---

### Group D — Content, AI and Assessment

<a id="role-author"></a>
#### R14 · Content Author

| Field | Value |
|---|---|
| **ID / Group / Tier** | R14 / D / T3 |
| **Scope** | `track` / assigned units |
| **Granted by** | [Reviewer](#role-reviewer) lead or [Platform Admin](#role-platform-admin) after sample test + contract (IP terms) |
| **Can combine with** | [Teacher](#role-teacher), [Tutor](#role-tutor), [Adult Learner](#role-adult-learner) |

**Summary.** Writes lessons, dialogues, exercises, tracks, and wilaya packs, with local context and correct CEFR level.

**Linked roles**
- Managed by → [Reviewer](#role-reviewer)
- Works with → [Linguist](#role-linguist), [Media Producer](#role-media-producer), [Teacher](#role-teacher) (requests), [AI Auditor](#role-ai-auditor) (error tickets)
- Hands off to → [Reviewer](#role-reviewer) (submission)

**Entry and verification:** application → sample lesson test → contract (rights assignment/licence) → 2FA → style-guide training.

**Capabilities** — `content.draft`, `content.submit`, `content.comment`, `ai.draft.request` (labeled), `lesson.analytics.own`

**Restrictions:** cannot publish or retire; cannot view personal learner data; cannot see other authors' drafts unless shared; cannot use unlicensed material.

**Key screens:** my drafts · review comments · assignments from editors · lesson analytics (completion, difficulty, complaints) · style guide · quality checklist.

**User stories**
1. *As an author, I tag my lesson with CEFR, skill, stage, local context.* **Accept:** submission blocked if required metadata missing.
2. *As an author, I see why my lesson was returned.* **Accept:** inline comments referencing checklist items.
3. *As an author, I use an AI draft and mark it.* **Accept:** AI-assisted label is stored in metadata; reviewer sees it.

**Workflows:** [W06](#w06--content-creation-to-publication).

**Data visibility:** aggregated stats for own lessons only.

**Notifications:** review comments, flagged lessons, new assignments, payment statements (if paid per lesson).

**KPIs:** approval rate on first review, defect rate, learner rating per lesson, delivery time.

**Risks and controls:** plagiarism → similarity checks; copyright issues → rights declaration; burnout/volume pressure → quality-weighted pay.

**Edge cases:** author leaves → content rights stay per contract, lessons reassigned; disputed edits → [Reviewer](#role-reviewer) lead decides.

---

<a id="role-reviewer"></a>
#### R15 · Content Reviewer / Editor

| Field | Value |
|---|---|
| **ID / Group / Tier** | R15 / D / T4 |
| **Scope** | `track` / `global` |
| **Granted by** | [Platform Admin](#role-platform-admin) |

**Summary.** The gatekeeper: confirms accuracy, level, objectives, cultural fit, and rights before anything is published.

**Linked roles:** Manages → [Author](#role-author), [Linguist](#role-linguist), [Media Producer](#role-media-producer) · Works with → [Assessment Lead](#role-assessment-lead), [AI Auditor](#role-ai-auditor) · Escalates to → [Platform Admin](#role-platform-admin).

**Capabilities** — `content.review`, `content.approve`, `content.publish`, `content.retire`, `content.rollback`, `content.assign`, `quality.report.read`

**Restrictions:** cannot approve own authored content (two-person rule); new tracks require a second senior reviewer; no access to learner PII.

**Key screens:** review queue · checklist runner · version diff · publish scheduler · defect dashboard · rollback tool.

**User stories**
1. *As a reviewer, I use a checklist.* **Accept:** approving requires all checklist items ticked or waived with reason.
2. *As a reviewer, I roll back a faulty lesson.* **Accept:** rollback completes in < 5 minutes; users see previous version.

**Workflows:** [W06](#w06--content-creation-to-publication) · [W07](#w07--certificate-issuance-levels-23).

**KPIs:** median review turnaround < 3 days, post-publish defect rate, backlog size.

**Risks and controls:** reviewer bottleneck → SLA alerts, backups; bias → rotating reviewers and cultural checks by [Linguist](#role-linguist).

---

<a id="role-linguist"></a>
#### R16 · Linguist (Algerian Context)

| Field | Value |
|---|---|
| **ID / Group / Tier** | R16 / D / T3–T4 |
| **Scope** | support-language notes, glossaries |
| **Granted by** | [Reviewer](#role-reviewer) lead |

**Summary.** Ensures Arabic, French, Tamazight, and Darija-friendly notes are natural and correct; curates the **Interference Library** (typical errors by first language).

**Linked roles:** Works with → [Author](#role-author), [Reviewer](#role-reviewer), [Media Producer](#role-media-producer), [AI Auditor](#role-ai-auditor) · Hands off to → [Reviewer](#role-reviewer).

**Capabilities** — `supportnote.edit`, `glossary.manage`, `interference.manage`, `pronunciation.guide.edit`

**Restrictions:** no publishing rights; no learner data.

**User stories:** *As a linguist, I add an interference entry for "actually/actuellement".* **Accept:** entry includes wrong/right examples and linked drills.

**KPIs:** entries approved, reduction in recurring error rate among learners.

**Edge cases:** Tamazight varieties (Kabyle, Chaoui, Mozabite, Tuareg…) → separate reviewers per variety ⚠.

---

<a id="role-media-producer"></a>
#### R17 · Audio / Media Producer

| Field | Value |
|---|---|
| **ID / Group / Tier** | R17 / D / T3–T4 |
| **Scope** | media library |
| **Granted by** | [Platform Admin](#role-platform-admin) |

**Summary.** Produces and manages audio, images, short videos, and subtitles; ensures licences and speaker consent.

**Linked roles:** Works with → [Author](#role-author), [Linguist](#role-linguist), [Reviewer](#role-reviewer) · Hands off to → [Reviewer](#role-reviewer).

**Capabilities** — `media.upload`, `media.tag`, `media.license.record`, `speaker.consent.store`, `subtitle.edit`

**Restrictions:** cannot publish lessons; cannot view user data.

**User stories:** *As a producer, I tag audio by speaker accent and speed.* **Accept:** tags searchable; accent diversity dashboard updates.

**KPIs:** audio quality score, rework rate, licence completeness (100%).

**Risks and controls:** unlicensed assets → mandatory licence field; voice-actor consent missing → upload blocked.

---

<a id="role-ai-auditor"></a>
#### R18 · AI Quality Auditor

| Field | Value |
|---|---|
| **ID / Group / Tier** | R18 / D / T4 |
| **Scope** | `global` (masked data) |
| **Granted by** | [Platform Admin](#role-platform-admin) + [Compliance Officer](#role-compliance) approval |

**Summary.** Samples and reviews AI outputs for correctness, level, safety, and tone; opens fix tickets.

**Linked roles:** Works with → [Author](#role-author), [Linguist](#role-linguist), [Reviewer](#role-reviewer), [Platform Admin](#role-platform-admin) (prompts/models), [Compliance](#role-compliance) (safety incidents) · Escalates to → [Compliance](#role-compliance) for safety incidents.

**Capabilities** — `ai.audit.sample`, `ai.flag.review`, `ai.ticket.create`, `ai.prompt.propose`, `ai.eval.run`

**Restrictions:** conversations are identity-masked; no raw export; re-identification only via logged safety exception.

**Key screens:** weekly sample (e.g., 100 interactions) · flagged queue · error taxonomy · eval scoreboard · prompt change log.

**User stories:** *As an auditor, I tag an incorrect grammar explanation.* **Accept:** tagged item auto-creates a ticket to the lesson's [Author](#role-author) and the knowledge-base owner.

**Workflows:** [W06](#w06--content-creation-to-publication) · [W11](#w11--safety-incident-escalation).

**KPIs:** AI error rate by category, safety incidents (target ≈ 0), time-to-fix.

**Risks and controls:** privacy exposure → masking, no downloads; auditor bias → double review on sample.

---

<a id="role-assessment-lead"></a>
#### R29 · Assessment Lead (and Proctor Team)

| Field | Value |
|---|---|
| **ID / Group / Tier** | R29 / D / T4 |
| **Scope** | assessment bank, certificates (levels 2–3) |
| **Granted by** | [Platform Admin](#role-platform-admin) |

**Summary.** Owns placement tests, verified-level exams, and partner exam preparation; ensures validity, security, and fairness; supervises proctors.

**Linked roles:** Works with → [Reviewer](#role-reviewer), [Linguist](#role-linguist), [Compliance](#role-compliance), [Partner Manager](#role-partner-manager) (recognition dossier), [Inspector](#role-inspector) · Manages → proctors and scorers.

**Capabilities** — `assessment.bank.manage`, `exam.schedule`, `exam.proctor`, `score.review`, `cert.approve`, `cert.issue`, `cert.revoke`

**Restrictions:** cannot be the author of items they approve; cannot alter results without logged reason.

**User stories:** *As the assessment lead, I approve a certificate after sampling speaking samples.* **Accept:** two-scorer agreement threshold met; discrepancy triggers third review.

**Workflows:** [W07](#w07--certificate-issuance-levels-23).

**KPIs:** exam reliability statistics, appeal rate, certificate verification checks.

**Risks and controls:** cheating → item banks, randomization, ID checks, proctoring; bias → item analysis for fairness across regions/genders.

---

### Group E — Operations

<a id="role-support"></a>
#### R19 · Support Agent

| Field | Value |
|---|---|
| **ID / Group / Tier** | R19 / E / T4 |
| **Scope** | tickets, limited account view |
| **Granted by** | [Platform Admin](#role-platform-admin) |

**Summary.** First line of help in Arabic, French, and English.

**Linked roles:** Helps → every user role · Escalates to → [Finance](#role-finance) (payments), [Moderator](#role-moderator) (conduct), [Compliance](#role-compliance) (privacy/custody), [Platform Admin](#role-platform-admin) (bugs) · Works with → [Institution Admin](#role-institution-admin), [Teacher](#role-teacher).

**Capabilities** — `support.ticket.handle`, `account.lookup.limited`, `otp.reset`, `cert.resend`, `credit.goodwill.small`, `macro.use`

**Restrictions:** no access to answers, voice, or AI chat; cannot change roles; cannot issue large refunds; cannot delete accounts without verification flow.

**Key screens:** ticket queue · user lookup (masked) · macros (AR/FR/EN) · status page · escalation buttons.

**User stories**
1. *As an agent, I resolve "I paid but my plan isn't active".* **Accept:** I see transaction reference and status; if unresolved in 15 min, escalate to [Finance](#role-finance) with all details attached.
2. *As an agent, I help a parent recover access.* **Accept:** identity verification checklist enforced.

**Workflows:** [W09](#w09--data-subject-request-export--delete) · [W12](#w12--refund-and-payment-dispute).

**KPIs:** first response < 24 h (target 4 h business days), CSAT > 85%, first-contact resolution.

**Risks and controls:** social engineering → verification scripts; data leakage → masked views, audit alerts.

---

<a id="role-moderator"></a>
#### R20 · Community Moderator

| Field | Value |
|---|---|
| **ID / Group / Tier** | R20 / E / T3–T4 |
| **Scope** | community spaces, rooms, reports |
| **Granted by** | [Platform Admin](#role-platform-admin) |

**Summary.** Keeps community spaces respectful and safe; handles reports and escalations.

**Linked roles:** Manages → [Mentor](#role-mentor) conduct · Works with → [Support](#role-support), [Teacher](#role-teacher) (class spaces) · Escalates to → [Compliance](#role-compliance) (high risk), [Platform Admin](#role-platform-admin).

**Capabilities** — `community.moderate`, `report.triage`, `user.mute`, `user.suspend.temp`, `room.close`, `report.escalate`

**Restrictions:** no access to private lessons; cannot permanently ban without [Platform Admin](#role-platform-admin) approval; cannot read minors' private data.

**User stories:** *As a moderator, I triage reports by severity.* **Accept:** high-severity items surface first with SLA timer.

**Workflows:** [W11](#w11--safety-incident-escalation).

**KPIs:** median resolution time, repeat-offender rate, user safety rating.

**Risks and controls:** moderator bias/overreach → appeals process, second-moderator review for bans; exposure to harmful content → wellbeing support, content blurring.

**Edge cases:** report involves a minor → immediate escalation to [Compliance](#role-compliance) (target within 1 hour).

---

<a id="role-finance"></a>
#### R21 · Finance / Billing Officer

| Field | Value |
|---|---|
| **ID / Group / Tier** | R21 / E / T4 |
| **Scope** | payments, invoices, vouchers ledger |
| **Granted by** | [Platform Admin](#role-platform-admin) |

**Summary.** Reconciles payments (CIB, Edahabia, BaridiMob, vouchers, bank transfers ⚠ availability), issues refunds and invoices, supervises reseller statements.

**Linked roles:** Works with → [Support](#role-support), [Reseller](#role-reseller), [Institution Admin](#role-institution-admin), [Company Manager](#role-company-manager), [Partner Manager](#role-partner-manager), [Compliance](#role-compliance).

**Capabilities** — `refund.issue`, `refund.approve.high`, `invoice.create`, `reconcile.run`, `voucher.generate`, `reseller.statement`, `chargeback.handle`, `billing.read.all`

**Restrictions:** no access to learning content/progress; dual approval above refund threshold; cannot edit audit logs.

**User stories:** *As finance, I reconcile monthly payments.* **Accept:** report highlights mismatches; unresolved items assigned with due dates.

**Workflows:** [W05](#w05--voucher-sale-and-redemption) · [W12](#w12--refund-and-payment-dispute).

**KPIs:** reconciliation accuracy, refund turnaround, payment failure rate, voucher fraud losses.

**Risks and controls:** internal fraud → dual approval, segregation of duties, audit logs.

---

<a id="role-partner-manager"></a>
#### R22 · Partner Manager

| Field | Value |
|---|---|
| **ID / Group / Tier** | R22 / E / T4 |
| **Scope** | partners, pilots, contracts |
| **Granted by** | [Platform Admin](#role-platform-admin) |

**Summary.** Builds and runs relationships with schools, universities, companies, NGOs, operators, and international partners.

**Linked roles:** Manages → [Institution Admin](#role-institution-admin), [Company Manager](#role-company-manager), [Sponsor](#role-sponsor), [Ambassador](#role-ambassador), [Reseller](#role-reseller), [Inspector](#role-inspector) · Works with → [Finance](#role-finance), [Assessment Lead](#role-assessment-lead), [Analyst](#role-analyst).

**Capabilities** — `partner.manage`, `org.create`, `contract.manage`, `apikey.issue`, `cobrand.configure`, `pilot.track`, `recognition.dossier.manage`

**Restrictions:** no learner PII; cannot change pricing without [Platform Admin](#role-platform-admin) approval.

**User stories:** *As a partner manager, I launch a school pilot.* **Accept:** a pilot template creates org, licences, success metrics, and a review calendar.

**Workflows:** [W04](#w04--institution-onboarding) · [W07](#w07--certificate-issuance-levels-23).

**KPIs:** pilots started, pilot→contract conversion > 30%, partner NPS, recognition milestones reached.

---

<a id="role-analyst"></a>
#### R23 · Data Analyst

| Field | Value |
|---|---|
| **ID / Group / Tier** | R23 / E / T4 |
| **Scope** | anonymized/aggregated datasets |
| **Granted by** | [Platform Admin](#role-platform-admin) + [Compliance](#role-compliance) approval |

**Summary.** Measures learning effectiveness, funnel, retention, and cost; supports experiments and reports.

**Linked roles:** Works with → [Partner Manager](#role-partner-manager), [Sponsor](#role-sponsor), [Inspector](#role-inspector), [Author](#role-author) (lesson analytics), [Assessment Lead](#role-assessment-lead).

**Capabilities** — `analytics.agg`, `experiment.run` (approved), `report.build`, `dataset.pseudonymized.read` (with approval)

**Restrictions:** no PII, no raw voice/chat; minimum cohort sizes; re-identification forbidden.

**User stories:** *As an analyst, I compare CEFR gains between modes.* **Accept:** results include sample size and confidence; no individual rows.

**KPIs:** report timeliness, experiments completed, decisions informed.

---

### Group F — Community and Growth

<a id="role-ambassador"></a>
#### R24 · Wilaya Ambassador

| Field | Value |
|---|---|
| **ID / Group / Tier** | R24 / F / T3 (volunteer) |
| **Scope** | `region` (wilaya) |
| **Granted by** | [Partner Manager](#role-partner-manager) after application + interview |
| **Can combine with** | [Teacher](#role-teacher), [Adult Learner](#role-adult-learner), [Tutor](#role-tutor) |

**Summary.** Local champion who organizes English clubs, events, and awareness in their wilaya and helps people sign up, including those with low digital access.

**Linked roles:** Managed by → [Partner Manager](#role-partner-manager) · Works with → [Reseller](#role-reseller), [Teacher](#role-teacher), [Mentor](#role-mentor), community points (youth centers, libraries) · Feeds → [Sponsor](#role-sponsor) (stories) · Escalates to → [Partner Manager](#role-partner-manager), [Moderator](#role-moderator).

**Capabilities** — `event.create`, `club.register`, `referral.code.use`, `kit.download`, `region.stats.agg`, `localcontent.suggest`

**Restrictions:** no individual learner data; no handling of money (vouchers only via [Reseller](#role-reseller)); no minor-only events without guardian/organization approval.

**Key screens:** event planner · club-in-a-box kit (flyers AR/FR, weekly plan, conversation cards) · referral stats (activated learners, aggregate) · local content suggestion form.

**User stories**
1. *As an ambassador, I run a weekly "Speak English Café" at a youth center.* **Accept:** attendance report and feedback form take < 3 minutes.
2. *As an ambassador, I suggest a content idea for my wilaya.* **Accept:** submission goes to [Author](#role-author)/[Reviewer](#role-reviewer) queue with status tracking.

**Incentives:** volunteering certificate, free Pro access, recognition; rewards tied to **activated learners**, not registrations.

**KPIs:** activated learners per event, club retention, content suggestions accepted.

**Risks and controls:** spam signups → reward on activation; misrepresentation → conduct code; unsafe events → venue and safeguarding checklist.

---

<a id="role-reseller"></a>
#### R25 · Voucher Reseller / Agent

| Field | Value |
|---|---|
| **ID / Group / Tier** | R25 / F / T3 (contracted) |
| **Scope** | own stock and sales |
| **Granted by** | [Partner Manager](#role-partner-manager) + [Finance](#role-finance) (KYC) |

**Summary.** Shops, libraries, cyber cafés, and phone-credit sellers who sell prepaid access for people without online payment.

**Linked roles:** Managed by → [Partner Manager](#role-partner-manager) · Works with → [Finance](#role-finance) (statements, payouts), [Ambassador](#role-ambassador) · Serves → [Adult](#role-adult-learner), [Parent](#role-parent), [Teen](#role-teen-learner) buyers.

**Entry and verification:** business registration/ID ⚠, bank/postal account for settlement, signed agreement, deposit or wholesale prepay.

**Capabilities** — `voucher.buy.wholesale`, `voucher.sell`, `sales.view.own`, `statement.download`

**Restrictions:** cannot see buyers' accounts; cannot refund; cannot alter voucher values; cannot resell outside the agreed territory if restricted.

**User stories:** *As a reseller, I check my stock and weekly commission.* **Accept:** dashboard shows stock, sold, redeemed, commission due.

**Workflows:** [W05](#w05--voucher-sale-and-redemption).

**KPIs:** redemption rate, stock turnover, fraud incidents, complaints.

**Risks and controls:** fake/duplicated vouchers → hashed codes, serials, expiry, velocity limits; reseller default → deposit, suspension rules.

---

### Group G — Governance

<a id="role-platform-admin"></a>
#### R26 · Platform Admin

| Field | Value |
|---|---|
| **ID / Group / Tier** | R26 / G / T5 |
| **Scope** | `global` |
| **Granted by** | [Super Admin](#role-super-admin) |

**Summary.** Runs the platform's configuration: catalog, plans, features, roles (below Super Admin), staff onboarding.

**Linked roles:** Manages → all staff roles R15–R23 · Works with → [Compliance](#role-compliance), [Super Admin](#role-super-admin) · Receives from → [Support](#role-support), [AI Auditor](#role-ai-auditor).

**Capabilities** — `role.grant.global` (not Super Admin), `flags.manage`, `config.manage`, `catalog.manage`, `plans.manage`, `staff.onboard`, `content.retire`, `audit.read`

**Restrictions:** no access to secrets/keys; cannot delete or edit audit logs; cannot grant Super Admin; sensitive config changes need a second approver.

**User stories:** *As an admin, I toggle a feature for 5% of users.* **Accept:** flag audit-logged; rollback in one click.

**KPIs:** uptime, change-failure rate, time-to-resolve incidents.

**Risks and controls:** insider misuse → least privilege, approvals, alerting on role grants.

---

<a id="role-compliance"></a>
#### R27 · Security / Compliance Officer

| Field | Value |
|---|---|
| **ID / Group / Tier** | R27 / G / T5 |
| **Scope** | `global` (privacy/safety) |
| **Granted by** | [Super Admin](#role-super-admin) |

**Summary.** Guards privacy, consent, safety, and legal obligations (⚠ Algerian personal-data law and authority requirements; child safety; cross-border transfers).

**Linked roles:** Works with → [Support](#role-support) (custody, DSR), [Moderator](#role-moderator) (safety), [AI Auditor](#role-ai-auditor), [Platform Admin](#role-platform-admin), [Analyst](#role-analyst) (dataset approvals) · Escalates to → [Super Admin](#role-super-admin), legal counsel, authorities where required.

**Capabilities** — `dsr.handle`, `consent.audit`, `audit.read`, `incident.manage`, `access.review.quarterly`, `breakglass.approve`, `dataset.approve`

**Restrictions:** break-glass use must be justified, time-limited, and logged; cannot alter logs.

**Workflows:** [W09](#w09--data-subject-request-export--delete) · [W11](#w11--safety-incident-escalation).

**KPIs:** DSR response time, incident time-to-contain, audit findings closed.

---

<a id="role-super-admin"></a>
#### R28 · Super Admin

| Field | Value |
|---|---|
| **ID / Group / Tier** | R28 / G / T6 |
| **Scope** | root |
| **Granted by** | Founders/board decision (2–3 people maximum) |

**Summary.** Holds root authority: creates/revokes admins, manages secrets, emergency controls (including AI kill-switch).

**Linked roles:** Manages → [Platform Admin](#role-platform-admin), [Compliance](#role-compliance) · Works with → legal counsel, board.

**Capabilities** — `role.grant.super`, `secrets.manage`, `ai.killswitch`, `breakglass.access`, `system.shutdown.emergency`

**Controls:** hardware-key MFA; justification required; actions mirrored to an independent log; quarterly review by board/compliance.

---

## 7. Cross-Role Workflows

Each workflow lists the roles involved (linked), the steps, the system rules, and the failure paths.

<a id="w01--learner-onboarding-and-placement"></a>
### W01 — Learner Onboarding and Placement
**Roles:** [Guest](#role-guest) → [Adult](#role-adult-learner) / [Teen](#role-teen-learner) · [Parent](#role-parent) (if minor) · [Support](#role-support) (on failure)

1. Guest opens the app, picks interface language (AR/FR/EN) and tries a demo lesson.
2. Guest taps *Save progress* → registers via phone OTP / email / Google.
3. Age band chosen. If under 18 → [W03](#w03--parent-consent-and-child-setup) starts.
4. Goal chosen (school, job, travel, exam, trade) and learning mode (Quick Start, Steady, Intensive, Exam Prep, Career, Conversation First, Audio Only, Guided with Teacher).
5. Adaptive placement test (5–8 min) → CEFR estimate with confidence range.
6. Daily goal and reminder time set; first lesson starts immediately.

**Rules:** no document upload at sign-up; placement is *not* a certificate; retake allowed after 14 days.
**Failure paths:** OTP not received → resend, switch channel (SMS ↔ WhatsApp ↔ email) → [Support](#role-support) after 3 failures.

---

<a id="w02--teacher-assignment-to-feedback-loop"></a>
### W02 — Teacher Assignment-to-Feedback Loop
**Roles:** [Teacher](#role-teacher) · [Teen](#role-teen-learner) / [Adult](#role-adult-learner) / [Child](#role-child-learner) learners · [Parent](#role-parent) (summary) · [Institution Admin](#role-institution-admin) (report) · [Tutor](#role-tutor) (adapted)

1. Teacher creates assignment (lessons + speaking mission + due date).
2. Learners see it in their daily plan; reminder by push/WhatsApp (as allowed).
3. Learners submit; AI pre-scores speaking/writing as **suggestions**.
4. Teacher reviews queue sorted by "needs attention"; confirms or overrides with reason.
5. Feedback released to learner; [Parent](#role-parent) summary updated.
6. Class report aggregated for [Institution Admin](#role-institution-admin).

**Rules:** grades are final only after teacher confirmation; late submissions per teacher policy; override reasons stored.
**Failure paths:** learner offline → submission queued and synced; AI service down → manual-only review mode.

---

<a id="w03--parent-consent-and-child-setup"></a>
### W03 — Parent Consent and Child Setup
**Roles:** [Parent](#role-parent) · [Child](#role-child-learner) / [Teen](#role-teen-learner) · [Institution Admin](#role-institution-admin) (school-led) · [Compliance](#role-compliance) (policy owner)

1. Parent registers and verifies phone.
2. Parent creates a child profile: nickname + **age band** (no exact birthdate unless legally required).
3. Plain-language consent screens (AR/FR): what data is collected, how AI is used, voice storage (**default off**), advertising (**none**).
4. Parent selects limits (time, quiet hours), AI toggle, community toggle.
5. Consent record stored: timestamp, policy version, method, parent ID.
6. Child starts in restricted mode; weekly report scheduled.

**School-led variant:** [Institution Admin](#role-institution-admin) uploads consent evidence (signed forms/e-consent) ⚠ per legal guidance; parents later receive a claim link.
**Failure paths:** parent unreachable → child cannot proceed beyond demo; dispute between guardians → [Support](#role-support) → [Compliance](#role-compliance).

---

<a id="w04--institution-onboarding"></a>
### W04 — Institution Onboarding
**Roles:** [Partner Manager](#role-partner-manager) · [Institution Admin](#role-institution-admin) · [Teacher](#role-teacher) · [Finance](#role-finance) · [Inspector](#role-inspector) (optional) · [Company Manager](#role-company-manager) (variant)

1. Partner Manager creates org + contract record, defines pilot metrics.
2. Institution Admin accepts invite, completes profile and branding.
3. CSV import of teachers → each receives a verified invite.
4. Teachers create classes; learners join by code or CSV import (consents handled per [W03](#w03--parent-consent-and-child-setup)).
5. Orientation session for teachers (live/video).
6. Monthly report; quarterly review; renewal discussion.

**Rules:** staged import with preview; duplicates flagged; sub-orgs supported.
**Failure paths:** CSV errors → row-level report; low usage after 3 weeks → automated "success plan" from Partner Manager.

---

<a id="w05--voucher-sale-and-redemption"></a>
### W05 — Voucher Sale and Redemption
**Roles:** [Reseller](#role-reseller) · [Adult](#role-adult-learner) / [Parent](#role-parent) buyer · [Finance](#role-finance) · [Support](#role-support)

1. Reseller buys a batch (e.g., 100 monthly Plus vouchers) at wholesale price.
2. [Finance](#role-finance) generates serials; secret codes stored **hashed**.
3. Reseller sells voucher (printed/scratch/digital).
4. Buyer enters code in the app.
5. System validates (unused, not expired, not locked) → activates plan.
6. Commission recorded; weekly statement; reconciliation.

**Fraud rules:** single use; expiry; velocity limits (many failed attempts → lock); geo/time anomalies; bulk-redemption alerts.
**Failure paths:** code invalid → [Support](#role-support) checks serial with Finance; reseller dispute → Finance + [Partner Manager](#role-partner-manager).

---

<a id="w06--content-creation-to-publication"></a>
### W06 — Content Creation to Publication
**Roles:** [Author](#role-author) → [Reviewer](#role-reviewer) → [Linguist](#role-linguist) → [Media Producer](#role-media-producer) → [Reviewer](#role-reviewer) (publish) · [AI Auditor](#role-ai-auditor) · [Teacher](#role-teacher) (requests/feedback)

1. Idea/request (from learners, teachers, ambassadors, data).
2. Author drafts with required metadata (CEFR, skill, age stage, track, local context, objectives, sources).
3. Peer/Reviewer checks accuracy, level, rights.
4. Linguist verifies support-language notes and interference tips.
5. Media Producer attaches audio/images with licences and consents.
6. Optional pilot with a small learner group.
7. Reviewer publishes (new tracks require a second senior reviewer).
8. Monitoring: completion, complaints, AI error flags → auto-ticket to Author.
9. Update or retire.

**Status flow:** `Draft → In Review → Returned → Approved → Published → Monitoring → Retired`.
**Rules:** author ≠ approver; AI-assisted content is labeled; all versions kept.

---

<a id="w07--certificate-issuance-levels-23"></a>
### W07 — Certificate Issuance (Levels 2–3)
**Roles:** [Adult](#role-adult-learner)/[Teen](#role-teen-learner) · [Assessment Lead](#role-assessment-lead) · proctors · [Reviewer](#role-reviewer) · [Partner Manager](#role-partner-manager) · [Support](#role-support)

1. Learner meets prerequisites and books a verified assessment.
2. Identity check + proctoring (human or automated with human review) ⚠.
3. Auto-scoring of objective parts; double-scoring of speaking/writing samples.
4. Assessment Lead approves; discrepancies → third scorer.
5. Certificate generated with unique ID + QR + public verification page.
6. Recognition status shown honestly: *completion / platform-verified / partner exam*.

**Rules:** no "officially recognized" claims without written recognition; appeals path within 14 days.
**Failure paths:** suspected cheating → result held, case opened with [Compliance](#role-compliance).

---

<a id="w08--teacher-verification"></a>
### W08 — Teacher Verification
**Roles:** [Teacher](#role-teacher) (applicant) · [Institution Admin](#role-institution-admin) · [Support](#role-support) / [Partner Manager](#role-partner-manager)

1. Admin invites teacher *or* teacher applies independently.
2. Phone/email verified; code of conduct accepted.
3. Documents reviewed (employment letter, authorization) ⚠.
4. Short platform-basics test.
5. Status → *Verified*; scope limited to assigned classes.

**Failure paths:** documents unclear → request again; suspected impersonation → block, notify [Compliance](#role-compliance).

---

<a id="w09--data-subject-request-export--delete"></a>
### W09 — Data Subject Request (Export / Delete)
**Roles:** [Adult](#role-adult-learner) / [Parent](#role-parent) (requester) · [Support](#role-support) · [Compliance](#role-compliance) · [Platform Admin](#role-platform-admin)

1. Requester submits via privacy center or ticket.
2. Identity verified (OTP + additional checks for minors' data).
3. Compliance validates scope and legal holds ⚠.
4. System exports or deletes/anonymizes data; backups handled per retention schedule.
5. Confirmation sent; request logged with deadline compliance.

**Rules:** voice recordings deleted by default retention; deletion cascades to derived datasets where feasible; invoices retained as legally required.

---

<a id="w10--role-transition"></a>
### W10 — Role Transition (Child → Teen → Adult; Learner → Teacher)
**Roles:** [Child](#role-child-learner) → [Teen](#role-teen-learner) → [Adult](#role-adult-learner) · [Parent](#role-parent) · [Teacher](#role-teacher) · [Support](#role-support)

1. Age band change triggers notification to the guardian.
2. New consent screens and privacy defaults apply.
3. At 18 → account control transfers to the user after a notice period; guardian access ends.
4. For learner→teacher/author/mentor: application → verification ([W08](#w08--teacher-verification)) → added role; data kept separate by role context.

---

<a id="w11--safety-incident-escalation"></a>
### W11 — Safety Incident Escalation
**Roles:** reporter (any) · [Moderator](#role-moderator) · [Compliance](#role-compliance) · [Support](#role-support) · [Institution Admin](#role-institution-admin) · [Parent](#role-parent) · [AI Auditor](#role-ai-auditor) · [Super Admin](#role-super-admin)

1. Report button, AI/filter flag, or staff observation.
2. Moderator triages: **Low / Medium / High**.
3. **High** (child safety, threats, exploitation risk) → [Compliance](#role-compliance) within **1 hour** (target).
4. Content frozen; accounts restricted; evidence preserved.
5. Guardian/institution notified per policy; authorities contacted if legally required ⚠.
6. Post-incident review: prompt/filter updates, training, policy changes.

**Rules:** no victim blaming; minimal data sharing; every step logged.

---

<a id="w12--refund-and-payment-dispute"></a>
### W12 — Refund and Payment Dispute
**Roles:** [Adult](#role-adult-learner) / [Parent](#role-parent) / [Institution Admin](#role-institution-admin) · [Support](#role-support) · [Finance](#role-finance)

1. User opens ticket (e.g., debited but plan inactive, double charge, accidental purchase).
2. Support classifies; small goodwill credits within limits.
3. Escalate to Finance with transaction reference and screenshots.
4. Finance verifies with payment provider ⚠; refunds or corrects.
5. Dual approval above threshold; user notified; analytics updated.

---

## 8. Matrices: Interaction, RACI, Escalation, Separation of Duties

### 8.1 Interaction matrix — who can see or contact whom

Legend: **V** = can view limited data · **M** = can message (moderated/templated) · **A** = can assign work · **X** = no access.

| ↓ Actor / Target → | Adult | Teen | Child | Parent | Teacher | Tutor | Inst. Admin |
|---|---|---|---|---|---|---|---|
| **[Adult Learner](#role-adult-learner)** | X | X | X | X | M | M | X |
| **[Teen Learner](#role-teen-learner)** | X | X | X | V (self only) | M (class) | M (with guardian consent) | X |
| **[Child Learner](#role-child-learner)** | X | X | X | X | X | X | X |
| **[Parent](#role-parent)** | X | V | V | X | M (templates) | M | X |
| **[Teacher](#role-teacher)** | V, A, M | V, A, M (class) | V, A (class) | M (templates) | X | X | M |
| **[Tutor](#role-tutor)** | V, A, M | V, A, M (consent) | X | M | X | X | X |
| **[Mentor](#role-mentor)** | M (queue) | X | X | X | X | X | X |
| **[Institution Admin](#role-institution-admin)** | V (org) | V (org) | V (org) | M | V, M | X | X |
| **[Company Manager](#role-company-manager)** | V (agg) | X | X | X | X | X | X |
| **[Support](#role-support)** | V (limited) | V (limited) | V (limited) | M | M | M | M |
| **[Moderator](#role-moderator)** | V (reports) | V (reports) | X | X | M | M | X |

### 8.2 RACI for key activities

**R** = Responsible · **A** = Accountable · **C** = Consulted · **I** = Informed

| Activity | Author | Reviewer | Linguist | Media | AI Auditor | Assess. Lead | Platform Admin | Compliance | Partner Mgr | Support | Finance |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Write a lesson | R | A | C | C | I | I | I | I | I | I | I |
| Publish a lesson | C | A/R | C | C | I | I | I | I | I | I | I |
| Update AI prompts | I | C | C | I | R | I | A | C | I | I | I |
| Issue Level 2–3 certificate | I | C | C | I | I | A/R | I | C | C | I | I |
| Recognition dossier | I | C | C | I | I | R | I | C | A | I | I |
| Launch school pilot | I | I | I | I | I | I | C | C | A/R | C | C |
| Handle child-safety incident | I | I | I | I | C | I | C | A | I | R | I |
| Process refund | I | I | I | I | I | I | I | I | I | R | A |
| Fulfil data deletion request | I | I | I | I | I | I | R | A | I | C | I |
| Grant staff role | I | I | I | I | I | I | R | C | I | I | I |


### 8.3 Escalation ladder

| Level | Who | When | Target time |
|---|---|---|---|
| L0 | Self-service help center | Common questions | Instant |
| L1 | [Support Agent](#role-support) | General issues | 4–24 h |
| L2 | [Finance](#role-finance) / [Moderator](#role-moderator) / [Teacher](#role-teacher) / [Institution Admin](#role-institution-admin) | Payment, conduct, class/org issues | 1–2 business days |
| L3 | [Platform Admin](#role-platform-admin) / [Partner Manager](#role-partner-manager) / [Reviewer](#role-reviewer) lead | Bugs, contracts, content disputes | 2–5 business days |
| L4 | [Compliance Officer](#role-compliance) | Privacy, child safety, legal | 1 h (high risk) / 3 days |
| L5 | [Super Admin](#role-super-admin) + legal counsel | Critical incidents, breaches | Immediate |

### 8.4 Separation of duties (hard rules)

| Rule | Reason |
|---|---|
| [Author](#role-author) cannot approve own content | Quality control |
| New track launch requires 2 reviewers | Reduces systemic errors |
| Refunds above threshold need 2 approvers ([Support](#role-support)/[Finance](#role-finance)) | Fraud prevention |
| [Assessment Lead](#role-assessment-lead) cannot approve items they wrote | Exam integrity |
| [AI Auditor](#role-ai-auditor) cannot change prompts alone; [Platform Admin](#role-platform-admin) approves | Prevents unreviewed changes |
| [Platform Admin](#role-platform-admin) cannot grant [Super Admin](#role-super-admin) | Prevents privilege escalation |
| [Moderator](#role-moderator) cannot permanently ban alone | Fairness and appeals |
| [Analyst](#role-analyst) cannot access PII and run exports without [Compliance](#role-compliance) | Privacy |
| [Reseller](#role-reseller) cannot generate vouchers | Anti-fraud |
| [Support](#role-support) cannot change roles | Prevents account takeover abuse |

---

## 9. Permission Catalogue

Permissions use `domain.action[.scope]`. Role links point to profiles.

### 9.1 Learning and learner data

| Code | Description | Roles |
|---|---|---|
| `demo.play` | Play demo lesson | [R01](#role-guest) and all registered roles |
| `catalog.browse` | Browse tracks/pricing | [R01](#role-guest), R02–R06 |
| `lesson.play` | Play lessons | [R02](#role-adult-learner), [R03](#role-teen-learner), [R06](#role-senior-learner) |
| `lesson.play.kids` | Play kids' lessons | [R04](#role-child-learner) |
| `lesson.download` | Offline packs | [R02](#role-adult-learner), [R03](#role-teen-learner), [R06](#role-senior-learner) (plan-based) |
| `lesson.preview` | Preview lessons without progress | [R07](#role-teacher), [R08](#role-tutor), [R10](#role-inspector), [R14](#role-author), [R15](#role-reviewer) |
| `review.practice` | Spaced review | R02, R03, R06 |
| `ai.tutor.use` | AI tutor chat | [R02](#role-adult-learner), [R03](#role-teen-learner) (teen-safe), [R06](#role-senior-learner) |
| `ai.tutor.safe` | Scripted mascot AI | [R04](#role-child-learner) |
| `speech.coach.use` | Pronunciation/speaking coach | R02, R03, R06 |
| `exam.simulator.use` | BEM/BAC/IELTS-style simulators | [R03](#role-teen-learner), [R02](#role-adult-learner) |
| `progress.read.own` | Own progress | R02, R03, R06 |
| `progress.read.child` | Child's progress | [R05](#role-parent) |
| `progress.read.class` | Class progress | [R07](#role-teacher) |
| `progress.read.ownstudents` | Tutor's students | [R08](#role-tutor) |
| `progress.read.org` | Org-level lists (within policy) | [R11](#role-institution-admin) |
| `progress.read.org.agg` | Org aggregates | [R10](#role-inspector), [R11](#role-institution-admin), [R12](#role-company-manager) |
| `analytics.agg` | Platform aggregates | [R23](#role-analyst), [R26](#role-platform-admin) |
| `impact.read.agg` | Sponsor impact view | [R13](#role-sponsor) |

### 9.2 Teaching and classes

| Code | Description | Roles |
|---|---|---|
| `class.create`, `class.manage` | Manage classes | [R07](#role-teacher) |
| `group.create` | Private groups | [R08](#role-tutor) |
| `class.join` | Join via code | R02, R03 |
| `assignment.create` | Create assignments | [R07](#role-teacher), [R08](#role-tutor) |
| `assignment.submit` | Submit work | R02, R03 |
| `assignment.grade`, `submission.review` | Review/grade | [R07](#role-teacher), [R08](#role-tutor) |
| `copilot.use` | Teacher Co-Pilot | [R07](#role-teacher), [R08](#role-tutor) |
| `mentor.queue.read`, `mentor.feedback.write` | Mentor tools | [R09](#role-mentor) |
| `class.observe` | Observe with consent | [R10](#role-inspector) |

### 9.3 Organizations and money

| Code | Description | Roles |
|---|---|---|
| `org.manage`, `org.import`, `org.brand` | Org administration | [R11](#role-institution-admin) |
| `license.assign` | Assign seats | [R11](#role-institution-admin), [R12](#role-company-manager) |
| `report.org.export` | Export reports | [R11](#role-institution-admin), [R12](#role-company-manager) |
| `billing.pay`, `billing.view.own` | Pay/view own billing | R02, [R05](#role-parent) |
| `billing.view.org` | Org invoices | [R11](#role-institution-admin), [R12](#role-company-manager) |
| `refund.issue`, `refund.approve.high` | Refunds | [R21](#role-finance) |
| `credit.goodwill.small` | Small credits | [R19](#role-support) |
| `invoice.create`, `reconcile.run` | Invoicing/reconciliation | [R21](#role-finance) |
| `voucher.generate` | Create voucher batches | [R21](#role-finance) |
| `voucher.buy.wholesale`, `voucher.sell` | Resell vouchers | [R25](#role-reseller) |
| `voucher.redeem` | Redeem code | R02, [R05](#role-parent) |
| `partner.manage`, `contract.manage`, `apikey.issue` | Partnerships | [R22](#role-partner-manager) |

### 9.4 Content, AI and assessment

| Code | Description | Roles |
|---|---|---|
| `content.draft`, `content.submit` | Write and submit | [R14](#role-author) |
| `content.review`, `content.approve`, `content.publish`, `content.retire`, `content.rollback` | Gatekeeping | [R15](#role-reviewer) (`retire` also [R26](#role-platform-admin)) |
| `supportnote.edit`, `glossary.manage`, `interference.manage` | Language notes | [R16](#role-linguist) |
| `media.upload`, `media.license.record`, `speaker.consent.store` | Media management | [R17](#role-media-producer) |
| `ai.audit.sample`, `ai.flag.review`, `ai.ticket.create`, `ai.eval.run` | AI quality | [R18](#role-ai-auditor) |
| `ai.prompt.propose` | Propose prompt changes | [R18](#role-ai-auditor) |
| `ai.prompt.approve` | Approve prompt/model changes | [R26](#role-platform-admin) |
| `ai.killswitch` | Emergency AI shutdown | [R28](#role-super-admin) (and [R26](#role-platform-admin) delegated) |
| `assessment.bank.manage`, `exam.schedule`, `exam.proctor`, `score.review` | Assessment | [R29](#role-assessment-lead) |
| `cert.approve`, `cert.issue`, `cert.revoke` | Certificates | [R29](#role-assessment-lead) |
| `cert.view.own` | View own certificates | R02, R03, R06 |
| `cert.verify.public` | Public verification page | everyone |

### 9.5 Safety, privacy, governance

| Code | Description | Roles |
|---|---|---|
| `report.create` | Report content/user | all registered roles |
| `report.triage`, `community.moderate`, `user.mute`, `user.suspend.temp`, `room.close` | Moderation | [R20](#role-moderator) |
| `account.lookup.limited`, `otp.reset`, `support.ticket.handle` | Support | [R19](#role-support) |
| `consent.manage.own` / `.child` | Manage consent | R02 / [R05](#role-parent) |
| `data.export.own` / `.child`, `data.delete.own` / `.child` | Data rights | R02 / [R05](#role-parent) |
| `dsr.handle`, `consent.audit`, `incident.manage`, `access.review.quarterly`, `dataset.approve` | Compliance | [R27](#role-compliance) |
| `audit.read` | Read audit logs | [R26](#role-platform-admin), [R27](#role-compliance) |
| `role.grant.org` | Grant roles within org | [R11](#role-institution-admin) |
| `role.grant.global` | Grant roles (below Super Admin) | [R26](#role-platform-admin) |
| `role.grant.super` | Grant top-level roles | [R28](#role-super-admin) |
| `flags.manage`, `config.manage`, `catalog.manage`, `plans.manage` | Platform config | [R26](#role-platform-admin) |
| `secrets.manage`, `system.shutdown.emergency` | Root operations | [R28](#role-super-admin) |
| `breakglass.access` | Emergency access to sensitive data | [R28](#role-super-admin) (approved by [R27](#role-compliance)) |

---

## 10. Role Lifecycle, Combinations and Switching

### 10.1 Account states

`invited → pending_verification → active → restricted → suspended → pending_deletion → deleted`

| State | Meaning | Who can move it |
|---|---|---|
| `invited` | Created by org/parent, not yet accepted | Inviter |
| `pending_verification` | Awaiting OTP/documents | System, [Support](#role-support) |
| `active` | Normal | — |
| `restricted` | Some features limited (e.g., after report) | [Moderator](#role-moderator), [Support](#role-support) |
| `suspended` | Temporary block | [Moderator](#role-moderator) (temp), [Platform Admin](#role-platform-admin) (long) |
| `pending_deletion` | Grace period | User/[Parent](#role-parent), [Compliance](#role-compliance) |
| `deleted` | Data removed/anonymized | System ([W09](#w09--data-subject-request-export--delete)) |

### 10.2 Role transitions

| From → To | Trigger | Effect |
|---|---|---|
| [Guest](#role-guest) → [Adult](#role-adult-learner) | Sign-up | Demo progress imported |
| [Child](#role-child-learner) → [Teen](#role-teen-learner) | Age band change | Consent refresh; guardian notified |
| [Teen](#role-teen-learner) → [Adult](#role-adult-learner) | 18 | Control passes to the user; guardian access ends after notice |
| [Adult](#role-adult-learner) → [Teacher](#role-teacher) | Verified application | New hat; data separated |
| [Adult](#role-adult-learner) → [Author](#role-author) | Test + contract | Studio access; no learner data |
| [Adult](#role-adult-learner) → [Mentor](#role-mentor) | Application + test | Queue access; adults only |
| [Teacher](#role-teacher) leaves school | Admin removes | Org access ends; personal account stays |
| Staff leaves company | HR/Admin offboarding | Access revoked same day; keys rotated if privileged |

### 10.3 Allowed role combinations

| Combination | Allowed? | Conditions |
|---|---|---|
| [Adult Learner](#role-adult-learner) + [Parent](#role-parent) | ✔ | Role switcher; separate dashboards |
| [Teacher](#role-teacher) + [Author](#role-author) | ✔ | Cannot review/approve own authored content |
| [Author](#role-author) + [Reviewer](#role-reviewer) | ✔ (different content) | Never same item |
| [Ambassador](#role-ambassador) + [Reseller](#role-reseller) | ⚠ | Only with conflict-of-interest disclosure and separate reporting |
| [Support](#role-support) + [Finance](#role-finance) | ✖ | Fraud-risk separation |
| [Moderator](#role-moderator) + [Mentor](#role-mentor) | ✖ | Conflict of interest |
| [Analyst](#role-analyst) + [Support](#role-support) | ✖ | PII/aggregate separation |
| [Platform Admin](#role-platform-admin) + [Compliance](#role-compliance) | ✖ | Oversight independence |
| Any staff role + [Child](#role-child-learner) | ✖ | Staff must not hold child accounts on staff identity |

### 10.4 Role switcher behavior
- Visible in the profile menu; shows active hat (e.g., "Teacher — Mr. Brahim" / "Parent").
- Each hat has its own notifications and permissions; no mixing in one screen.
- Sensitive actions re-prompt for verification (OTP/2FA) when switching into staff or admin hats.

---

## 11. Data Visibility Rules

| Data type | Learner (self) | Parent | Teacher | Inst. Admin | Support | Auditor | Analyst | Admin |
|---|---|---|---|---|---|---|---|---|
| Name, class, level | ✔ | ✔ (child) | ✔ (class) | ✔ (org) | masked | ✖ | ✖ | ✔ |
| Phone/email | ✔ | ✔ (own) | ✖ | limited | masked | ✖ | ✖ | limited |
| Progress & skill scores | ✔ | ✔ (child) | ✔ (class) | agg/list | limited | ✖ | agg | ✔ |
| Error profile (mistake memory) | ✔ | summary | ✔ (class) | agg | ✖ | masked sample | agg | ✖ |
| Voice recordings | ✔ | child (if stored) | with consent | ✖ | ✖ | masked sample (policy) | ✖ | break-glass only |
| AI conversations | ✔ | summary | flagged only | ✖ | ✖ | masked sample | ✖ | break-glass only |
| Payments | ✔ | ✔ | ✖ | org invoices | limited | ✖ | agg | ✔ (Finance) |
| Certificates | ✔ | ✔ | ✔ | ✔ | resend | ✖ | agg | ✔ |
| Audit logs | ✖ | ✖ | ✖ | org (limited) | ✖ | ✖ | ✖ | ✔ ([Compliance](#role-compliance)) |

**Aggregation thresholds:** reports to [Inspectors](#role-inspector), [Sponsors](#role-sponsor), and [HR](#role-company-manager) suppress groups smaller than a minimum size (suggested: 10).
**Masking:** staff views show partial identifiers (e.g., `+213 5** ** ** 42`, `y***@mail.com`).

---

## 12. Role-Aware Notifications and Channels

| Role | Key notifications | Channels (opt-in) | Quiet-hours rule |
|---|---|---|---|
| [Adult Learner](#role-adult-learner) | Daily reminder, streak at risk, mission, assignment due | Push, WhatsApp, SMS, email | User-defined; Ramadan mode shifts defaults |
| [Teen Learner](#role-teen-learner) | Homework due, exam countdown | Push, (WhatsApp via guardian) | Guardian-defined |
| [Child Learner](#role-child-learner) | None | — | — |
| [Parent](#role-parent) | Weekly report, time-limit hit, payment due, safety notice | WhatsApp, SMS, email, push | User-defined |
| [Teacher](#role-teacher) | New submissions, at-risk learners, deadlines | Push, email | No notifications 21:00–07:00 default |
| [Institution Admin](#role-institution-admin) | Low seats, monthly report, renewal | Email | Business hours |
| [Author](#role-author) | Review comments, flagged lessons | Email, studio inbox | — |
| [Reviewer](#role-reviewer) | New submissions, SLA breaches | Email, console | — |
| [Support](#role-support) | New tickets, SLA warnings | Console, email | Shift-based |
| [Moderator](#role-moderator) | High-severity reports | Console, SMS (high only) | On-call |
| [Compliance](#role-compliance) | Child-safety escalations, DSR deadlines | SMS/phone (high), email | 24/7 on-call for High |
| [Reseller](#role-reseller) | Low stock, weekly statement | SMS, email | — |
| [Ambassador](#role-ambassador) | New kits, event reminders | WhatsApp, email | — |

**Message rules:** every message states who sent it, why, and how to opt out; no marketing mixed into learning/safety messages; child-directed content never contains links out.

---

## 13. Abuse, Fraud and Safety Playbook

| Scenario | Roles involved | Detection | Response |
|---|---|---|---|
| Account sharing for a paid plan | [Adult](#role-adult-learner) | Device/location anomalies | Soft warning → device limit → [Support](#role-support) |
| Fake teacher joins to reach students | [Teacher](#role-teacher), [Institution Admin](#role-institution-admin) | Verification gaps; unusual class joins | Suspend scope; [Compliance](#role-compliance) review |
| Tutor tries to move students off-platform | [Tutor](#role-tutor) | Contact-sharing patterns (adult chats) | Warn → suspend; refund affected |
| Inappropriate contact with minors | [Mentor](#role-mentor), [Tutor](#role-tutor), community | Report, AI filters, no-contact design | Immediate suspension; [W11](#w11--safety-incident-escalation) |
| Voucher duplication/forgery | [Reseller](#role-reseller) | Velocity checks, mismatched serials | Lock codes; [Finance](#role-finance) audit; contract action |
| Spam sign-ups by ambassadors | [Ambassador](#role-ambassador) | Low activation rate | Reward only on activation; warning/removal |
| AI gives unsafe or wrong output | AI, [AI Auditor](#role-ai-auditor) | Filters, user flags, audits | Kill-switch if severe; prompt fix; notify [Compliance](#role-compliance) |
| Insider snooping on learner data | Any staff | Access anomaly alerts, audit logs | Revoke access; investigation; legal steps |
| Certificate forgery | Public/[Support](#role-support) | Verification page mismatches | Revoke, notify, law-enforcement if needed |
| Credential stuffing | All | Failed-login patterns | Rate limits, forced OTP, breach-password checks |
| Employer misuse of learner data | [Company Manager](#role-company-manager) | Report, audit | Access restriction; contract enforcement |
| Plagiarized lessons | [Author](#role-author) | Similarity scans | Return/reject; contract remedies |

---

## 14. Implementation Notes (RBAC/ABAC)

### 14.1 Model
- **RBAC** for coarse permissions (role → permission codes).
- **ABAC** for scope constraints (e.g., `learner.class_id ∈ teacher.classes`, `author_id ≠ reviewer_id`, `child.guardian_id = parent.id`).
- **Policy engine** evaluates `subject × action × resource × context` (context = time, device, risk score, consent flags).

### 14.2 Sample policy data

```json
{
  "roles": [
    {"id": "R07", "name": "teacher", "scope_types": ["class", "org"], "tier": "T2"},
    {"id": "R05", "name": "parent", "scope_types": ["guardian_child"], "tier": "T2"},
    {"id": "R15", "name": "reviewer", "scope_types": ["track", "global"], "tier": "T4"}
  ],
  "rules": [
    {"permission": "progress.read.class", "roles": ["R07"], "constraint": "resource.class_id in subject.class_ids"},
    {"permission": "progress.read.child", "roles": ["R05"], "constraint": "resource.guardian_ids contains subject.id"},
    {"permission": "content.approve", "roles": ["R15"], "constraint": "resource.author_id != subject.id"},
    {"permission": "refund.approve.high", "roles": ["R21"], "constraint": "approver_count >= 2"}
  ],
  "user_roles": [
    {"user": "usr_900", "role": "R07", "scope": {"type": "class", "id": "cls_3A"}, "granted_by": "usr_ia_12", "status": "verified", "granted_at": "2026-09-10"}
  ]
}
```

### 14.3 Engineering requirements
- Central authorization service; no ad-hoc checks in features.
- All grants/revocations produce audit events with actor, target, reason, timestamp.
- Time-boxed privileges for break-glass (default 60 minutes) with mandatory justification.
- Staff roles require MFA; privileged roles require hardware keys.
- Quarterly access reviews ([Compliance](#role-compliance)); auto-expire inactive staff access after 30 days.
- Policy tests: every permission has automated allow/deny tests per role.
- Shadow mode for new rules before enforcement.
- Mask-by-default for PII in logs and staff UIs.

### 14.4 UI conventions
- Role badge and scope shown in the header ("Teacher — Class 3A").
- Dangerous actions (delete, refund, publish, suspend) require confirmation + reason.
- Child UI uses a separate component set with no external navigation.
- Arabic RTL and French LTR parity for every role's dashboard.

---

## 15. Open Questions

1. **Minimum age and consent rules:** confirm the legal age for consent in Algeria and whether school-led consent suffices ⚠.
2. **Verification of teachers/institutions:** which documents are acceptable and verifiable in practice?
3. **Inspector access:** which education bodies can formally receive pilot analytics, and under what agreement?
4. **Mentor program for minors:** keep as *no-contact* at launch (recommended) or design a supervised model later?
5. **Reseller legal structure:** commission model, taxes, and settlement through post/bank ⚠.
6. **Voice data retention:** default retention period and whether partners may use anonymized samples to improve speech models (with explicit consent).
7. **Employer visibility:** exact fields [Company Managers](#role-company-manager) can see; employee consent mechanism.
8. **Tutor marketplace (V2):** commission, escrow, dispute resolution.
9. **Staff vs. volunteer moderators:** where does moderation sit legally/ethically (workload, exposure to harmful content)?
10. **Language scope of staff tooling:** is Tamazight support needed in the support console at launch?

---

**End of ERITTROLES.md**
