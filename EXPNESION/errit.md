# errit.md — "I Love English" Platform Blueprint

> منصة رقمية سريعة، دقيقة وفعالة مخصصة لتعلم اللغة الإنجليزية — من الواقع الجزائري

**Document type:** Product concept, scope, deep role model, dashboards, content schema, Algeria-specific features, and MVP boundaries
**Version:** 2.0 (expanded roles + Algeria feature catalogue)
**Working name:** I Love English (tagline: *"I Love English"*)
**Primary market:** Algeria (then Maghreb / Arabic-speaking world)
**Interface languages:** Arabic (RTL, default), French, English (progressive immersion)
**Brand colors:** Green or plain blue (see Section 3)

---

## Table of Contents

1. [Vision and Summary](#1-vision-and-summary)
2. [Review of the Original Brief](#2-review-of-the-original-brief)
3. [Brand Identity](#3-brand-identity)
4. [Target Users and Personas](#4-target-users-and-personas)
5. [Learning Modes](#5-learning-modes)
6. [Age-Stage Programs](#6-age-stage-programs)
7. [Algerian Context Content](#7-algerian-context-content)
8. [Profession and Trade Tracks](#8-profession-and-trade-tracks)
9. [AI Concepts and Creative Ideas](#9-ai-concepts-and-creative-ideas)
10. [Interaction and Gamification](#10-interaction-and-gamification)
11. [User Roles and Permissions (Deep Dive)](#11-user-roles-and-permissions-deep-dive)
12. [Dashboards](#12-dashboards)
13. [Content Schema](#13-content-schema)
14. [Must Have vs. Nice to Have vs. Not Needed](#14-must-have-vs-nice-to-have-vs-not-needed)
15. [Pricing and Gradual Plans](#15-pricing-and-gradual-plans)
16. [Certification and Recognition](#16-certification-and-recognition)
17. [Partnerships](#17-partnerships)
18. [Technical Architecture](#18-technical-architecture)
19. [Non-Functional Requirements](#19-non-functional-requirements)
20. [Legal, Privacy and Safety](#20-legal-privacy-and-safety)
21. [Roadmap](#21-roadmap)
22. [KPIs and Success Metrics](#22-kpis-and-success-metrics)
23. [Risks and Mitigations](#23-risks-and-mitigations)
24. [Algeria-Specific Feature Catalogue](#24-algeria-specific-feature-catalogue)
25. [Feature Traceability and Updated Priority Matrix](#25-feature-traceability-and-updated-priority-matrix)
26. [Appendix](#26-appendix)

---

## 1. Vision and Summary

### 1.1 One-line vision
A fast, accurate, and effective digital platform where **anyone in Algeria** — child, student, worker, craftsperson, or professional — can learn English in the way that fits them, using examples taken from **real Algerian life**.

### 1.2 The problem
- English is increasingly needed (jobs, university, tech, travel, freelancing, migration) but most Algerians learn it in a school system that is exam-driven and light on speaking.
- Global apps (Duolingo, Babbel, etc.) use generic, foreign-centered examples ("Where is the train to London?") and do not address Algerian learners' specific difficulties (Arabic/French interference, Darija, Tamazight-speaking learners).
- Tradespeople and craftspeople have almost no tailored options.
- Official recognition of a level is hard to obtain through informal learning.

### 1.3 The solution
A platform with five pillars:

| Pillar | Meaning |
|---|---|
| **Personalized** | Each learner picks a mode and an age-appropriate path |
| **Local** | Examples, names, places, prices, and situations from Algeria |
| **Professional** | Vocabulary and dialogues by job/trade |
| **AI-powered** | Tutor, speaking coach, adaptive practice (with human-verified reference content) |
| **Recognized** | A path to certificates that institutions can accept |

### 1.4 Core promises (and how we deliver them)

| Promise | Delivery |
|---|---|
| **Fast** | Short lessons (3–10 min), low-bandwidth mode, quick onboarding (under 2 minutes to first lesson) |
| **Accurate** | Content reviewed by qualified teachers; AI answers grounded in verified references (not free-form guessing) |
| **Effective** | Placement test, spaced repetition, measurable progress by CEFR level |
| **Affordable** | Free tier + gradual pricing + local payment methods |

---

## 2. Review of the Original Brief

The original brief (Arabic) contained 10 points. Below is a check of each against this blueprint, with gaps and fixes.

| # | Original point | Status | Notes / what was added |
|---|---|---|---|
| 1 | Fast, accurate, effective platform for English | Covered | Turned into measurable targets (Section 22) |
| 2 | For all categories; learner chooses a learning mode | Covered | Section 5 defines 6 modes |
| 3 | Respects age stage, lessons programmed per stage | Covered | Section 6 defines 5 stages |
| 4 | Examples from the Algerian reality | Covered | Section 7 + a content rule: every lesson needs a local context tag |
| 5 | Targets professionals and tradespeople | Covered | Section 8, with an initial list of tracks |
| 6 | AI-powered, relying on other references | Covered and sharpened | "Other references" is vague. We define it as **a verified knowledge base** (RAG) built from approved dictionaries, curricula, and teacher-written material (Section 9.2) |
| 7 | Gradual with clients, suitable price | Interpreted | Understood as **tiered plans**, a free tier, and discounts for institutions (Section 15) |
| 8 | After accreditation, contact the authorities so the certificate is recognized | Needs clarification | "الاعتماد" may mean (a) commercial/training-center approval or (b) certificate recognition. Both are covered in Section 16. **Important:** recognition cannot be assumed; it must be negotiated or achieved through partner exam bodies |
| 9 | Partnerships inside and outside the country | Covered | Section 17 |
| 10 | Preferred color: green or plain blue; logo/tagline "I Love English" | Covered | Section 3 |

### 2.1 Gaps found in the original brief (now addressed)
1. **No monetization detail** → Section 15.
2. **No definition of "levels"** → we adopt CEFR (A1–C2) as the common scale.
3. **No offline/low-bandwidth consideration** → Section 19.
4. **No child-safety or data-protection plan** → Section 20.
5. **No roles beyond "learner"** → Section 11 (teacher, parent, institution, admin, etc.).
6. **No definition of what the AI should NOT do** → Section 9.6.
7. **No scope boundary** (risk of building everything at once) → Section 14.

---

## 3. Brand Identity

### 3.1 Name and tagline
- **Tagline / logo text:** *I Love English*
- Optional Arabic companion line: **«أحب الإنجليزية»**
- Optional short domain/app name idea: `iloveenglish.dz` (verify availability and trademark; the phrase is generic and may conflict with existing brands — **do a trademark and domain check before committing**).

### 3.2 Colors
The brief allows **green or plain blue**. Recommendation:

| Role | Option A (Green) | Option B (Blue) |
|---|---|---|
| Primary | `#1E8E5A` | `#1F6FEB` |
| Primary dark | `#146B42` | `#1553B0` |
| Accent | `#F2B705` (warm yellow, for rewards) | `#FF9F1C` (orange, for rewards) |
| Background | `#F7FAF8` | `#F6F9FE` |
| Text | `#1A1A1A` | `#1A1A1A` |
| Success | `#2E7D32` | `#2E7D32` |
| Error | `#D32F2F` | `#D32F2F` |

Note: Green is strongly associated with Algeria's flag and feels local and fresh. Blue feels more "tech/trust". **Suggested decision:** Green primary + blue as secondary, or run a quick A/B preference test with 20–30 target users.

### 3.3 Typography
- Arabic: a clean, readable font (e.g., Cairo or Tajawal).
- Latin: Inter or Poppins.
- Minimum body size 16px; larger for children's mode.

### 3.4 Tone of voice
Friendly, encouraging, short sentences, never humiliating a learner for mistakes. Light humor that is culturally respectful.

### 3.5 Mascot (creative idea)
A friendly character tied to Algeria — for example a **fennec fox ("Fennec")** as the learning companion. It appears in lessons, celebrates streaks, and can speak in the learner's chosen support language.

---

## 4. Target Users and Personas

### 4.1 User segments

| Segment | Examples | Main need |
|---|---|---|
| Children (6–11) | Primary school pupils | Fun, play-based basics |
| Teens (12–17) | Middle/high school, Baccalaureate (BAC) candidates | School support, exams, confidence |
| University students | Engineering, medicine, sciences, languages | Academic English, papers, IELTS/TOEFL |
| Job seekers | Graduates | CV, interviews, workplace English |
| Tradespeople / craftspeople | Mechanics, electricians, plumbers, cooks, tailors, farmers, taxi drivers | Job-specific vocabulary |
| Professionals | Doctors, pharmacists, engineers, lawyers, IT, teachers | Specialized English |
| Freelancers / entrepreneurs | Developers, designers, online sellers | Client communication |
| Adults (general) | Travelers, migrants, hobbyists | Everyday English |
| Seniors | Any | Slow pace, large text, simple UI |
| Diaspora / returnees | Algerians abroad | Heritage-to-English bridging |

### 4.2 Sample personas

**Persona 1 — Yasmine, 16, Oran (BAC candidate)**
- Goal: score higher in BAC English and gain speaking confidence.
- Device: mid-range Android, limited data.
- Needs: exam-style practice, short daily lessons, Arabic explanations.

**Persona 2 — Karim, 34, auto mechanic, Sétif**
- Goal: read English manuals and talk to foreign suppliers.
- Needs: "Auto Repair English" track, audio-first, minimal reading, voice practice.

**Persona 3 — Dr. Samira, 29, junior doctor, Constantine**
- Goal: read medical papers and prepare for a language exam.
- Needs: medical English, pronunciation, listening to accents.

**Persona 4 — Mr. Brahim, 52, primary school teacher**
- Goal: use the platform with his class.
- Needs: teacher dashboard, assignments, class reports.

**Persona 5 — Parent, 41**
- Goal: monitor a 9-year-old's progress safely.
- Needs: parent dashboard, time limits, simple progress reports in Arabic.

---

## 5. Learning Modes

On first login the learner chooses (and can change later) a **learning mode**. A mode changes lesson length, pace, content mix, and reminders.

| Mode | Description | Typical user |
|---|---|---|
| **Quick Start** | 5-minute daily micro-lessons | Busy adults |
| **Steady** | 15–20 min/day, balanced skills | General learners |
| **Intensive** | 45+ min/day, structured weekly goals | Exam deadlines, travel soon |
| **Exam Prep** | BAC / BEM / IELTS / TOEFL-style tasks | Students |
| **Career** | Job/trade-specific path | Professionals and tradespeople |
| **Conversation First** | Speaking and listening before reading/writing | Fear-of-speaking learners |
| **Audio Only (hands-free)** | Lessons by listening/speaking while working or commuting | Drivers, workers |
| **Guided with Teacher** | Class or private tutor assigns work | Students in classes |

### 5.1 Onboarding flow
1. Choose interface language (Arabic / French / English).
2. Choose age group (or "I'm a parent").
3. Choose goal (school, job, travel, general, exam, trade).
4. Choose learning mode.
5. Take a **short adaptive placement test** (5–8 minutes) → assigned CEFR level.
6. Pick a daily time goal and reminder time.
7. Start the first lesson immediately (no account wall before first lesson — "try first, register later").

---

## 6. Age-Stage Programs

Lessons are programmed per stage; the same grammar point is presented differently by stage.

| Stage | Ages | Style | Skills emphasis | Session length |
|---|---|---|---|---|
| **Little Learners** | 6–8 | Songs, animations, tapping, drawing, sticker rewards | Listening, vocabulary | 5–8 min |
| **Explorers** | 9–11 | Stories, mini-games, simple dialogues | Vocabulary, phrases, reading basics | 8–12 min |
| **Teens** | 12–17 | Trending topics, school alignment, exam skills | All four skills + test strategy | 10–20 min |
| **Adults** | 18+ | Practical, goal-oriented, real tasks | Conversation, writing, career | 10–30 min |
| **Seniors** | 60+ | Larger text, slower audio, calm pace | Everyday communication | 10–15 min |

### 6.1 Rules per stage
- **Children:** no open chat with strangers; no ads; AI tutor in a restricted "safe mode"; parental consent required.
- **Teens:** optional leaderboards (can be hidden); moderated community only.
- **Adults:** full feature set.
- **School alignment:** map lessons to the Algerian school curriculum levels (Primary, CEM/Middle, Lycée) so the platform supports, rather than conflicts with, school learning. *(Curriculum mapping must be verified against the official programs by the pedagogy team.)*

---

## 7. Algerian Context Content

> **See also:** Section 24 expands this into a full catalogue of Algeria-specific features (exams, trades, low-data access, payments, culture, community).

### 7.1 Principle
Every lesson includes a **local context tag**. Examples come from daily Algerian life instead of generic Western scenes.

### 7.2 Example context library

| Area | Example situations |
|---|---|
| Daily life | Ordering at a café in Algiers, buying bread (khobz), taking the tramway in Oran/Constantine/Algiers, shopping at a souk |
| Food | Couscous, chakhchoukha, rechta, makroud, mhadjeb — describing recipes in English |
| Places | Casbah of Algiers, Timgad, Djémila, Tassili n'Ajjer, Ghardaïa (M'zab), Santa Cruz in Oran, Tipaza |
| Transport | Taxi, bus, train (SNTF), airport conversation (Houari Boumediene) |
| Money | Dinar (DZD) prices, bargaining, bank/post office (Algérie Poste), Edahabia card |
| Culture and holidays | Ramadan, Eid, Yennayer, Independence Day (5 July), 1 November |
| Education | BAC, university registration, student dorm |
| Public services | Town hall (APC), ID card, passport application |
| Work | Local business, workshop, clinic, pharmacy, farm |
| Tourism | Explaining Algerian heritage to foreign visitors (strong practical use case) |

### 7.3 Language support layer
Learners in Algeria often think in Darija, Tamazight, Arabic, or French. The platform offers a **"support language"** setting:
- Explanations in Standard Arabic, French, or (where content exists) Darija-friendly hints.
- **Contrast tips**, e.g., common interference errors (Arabic/French influence on word order, articles, "make/do", false friends like *actually/actuellement*).
- Pronunciation guides for sounds that are difficult for Arabic/Tamazight/French speakers (e.g., /p/ vs /b/, /v/, short vowels, "th").

### 7.4 Content authenticity rules
- Use Algerian names (Amine, Lina, Mourad, Nadia, Yanis, Sara) alongside international ones.
- Prices in DZD; local geography; local situations.
- Avoid stereotypes; review for cultural sensitivity.
- Keep **international English** as the target. Local context is the *situation*, not a "local dialect of English".

---

## 8. Profession and Trade Tracks

### 8.1 Structure of a track
Each track includes:
1. **Core vocabulary** (200–500 words)
2. **Key dialogues** (customer, supplier, colleague, manager)
3. **Documents** (invoice, manual, safety sign, email, report)
4. **Safety/legal phrases** if relevant
5. **Mini assessment** and a **track badge**

### 8.2 Initial track list (launch priority)

| Priority | Tracks |
|---|---|
| **Wave 1** | Tourism and hospitality, Restaurant/cooking, Healthcare (nurse/doctor/pharmacist), IT and freelancing, Customer service/call center |
| **Wave 2** | Auto mechanic, Electrician, Plumbing/construction, Agriculture, Commerce/retail, Taxi/driver |
| **Wave 3** | Engineering (civil, mechanical, electrical), Law, Teaching, Banking/finance, Energy/oil and gas (relevant to Algeria), Tailoring/crafts/artisan export, Logistics/ports |

### 8.3 Example (Auto mechanic — sample micro-lesson)
- **Situation:** A foreign supplier calls about a part.
- **Vocabulary:** brake pad, gearbox, spark plug, warranty, lead time, shipment.
- **Dialogue goal:** ask for price, delivery time, and availability.
- **Output task:** record a 20-second voice message; AI checks pronunciation and clarity.

### 8.4 Custom track builder (creative feature)
A user types: *"I'm a pastry chef exporting to France and Canada"* → the AI proposes a custom mini-track, which a human reviewer can approve and publish for others (see 9.4 and the content workflow in Section 13).

---

## 9. AI Concepts and Creative Ideas

### 9.1 AI design philosophy
- AI **assists** the learner and teacher; it does not replace verified curriculum.
- All grammar and vocabulary explanations are **grounded in a verified reference base** (see 9.2).
- AI must be **transparent** (labeled as AI) and **safe** (age-appropriate).

### 9.2 Verified Knowledge Base (the meaning of "relying on other references")
Instead of the AI inventing answers, it retrieves from approved sources:
- Teacher-authored lessons (internal)
- Licensed or open dictionaries and grammar references
- Official curriculum documents (for school alignment)
- CEFR descriptors
- Partner-provided content (with licenses)

> The AI cites the source lesson or reference card in every grammar explanation ("See Lesson A2-U4: Present Perfect"). Respect licensing and copyright for every source.

### 9.3 AI features

| # | Feature | Description |
|---|---|---|
| 1 | **Adaptive Placement** | Short test adjusts difficulty in real time |
| 2 | **AI Tutor Chat** | Ask "why is it *an hour* not *a hour*?" and get a simple answer in your support language |
| 3 | **Speaking Coach** | Speech recognition scores pronunciation, rhythm, stress, and fluency; gives targeted tips |
| 4 | **Writing Feedback** | Highlights grammar/vocabulary issues and explains each fix; offers a rewrite in the learner's level |
| 5 | **Personalized Review** | Spaced repetition decides what to review daily |
| 6 | **Mistake Memory** | The platform tracks *your* recurring errors (e.g., missing "s" in third person) and generates targeted drills |
| 7 | **Smart Reminders** | Chooses best time/format based on behavior |
| 8 | **Content Generator (staff-only)** | Drafts exercises and dialogues for teachers to review and approve |
| 9 | **Level Prediction** | Estimates time to reach the next CEFR level |
| 10 | **Accessibility** | Text-to-speech, adjustable speed, subtitles, dyslexia-friendly mode |

### 9.4 Creative AI ideas (differentiators)

1. **Roleplay Scenarios from Algerian Life**
   Practice talking with an AI character: a taxi driver in Algiers, a hotel receptionist in Oran, a foreign client on a call, a customs officer. The learner can choose difficulty and the AI adapts its speed and vocabulary.

2. **"Ask the Fennec" Mascot Companion**
   The mascot gives hints, jokes, and encouragement. In children's mode, it only says pre-approved content.

3. **Snap and Learn (camera vocabulary)**
   Point the phone at an object (a spare part, a spice, a street sign) → get the English word, pronunciation, and an example sentence. Especially useful for trades.

4. **Voice Notes Lab**
   The learner records a voice note; AI returns a transcript, corrections, and a "better version" that the learner can compare and re-record.

5. **Real-Life Missions**
   Weekly challenges such as "Describe your neighborhood to a tourist" or "Write an English WhatsApp message to a supplier". Submitted by text/voice, scored by AI with a teacher spot-check option.

6. **Darija/French Bridge Mode**
   Learner types or says a sentence in Darija/Arabic/French → platform shows natural English alternatives and explains differences. (Must be human-reviewed for quality and labeled as a learning aid, not a certified translation.)

7. **Job Interview Simulator**
   AI plays an interviewer for a chosen job; scores clarity, vocabulary, and confidence; produces a feedback report and a CV-wording checker.

8. **Digital Portfolio**
   The learner builds a shareable profile: level, completed tracks, speaking samples, certificates. Useful for job applications.

9. **Story Mode (Children)**
   Interactive illustrated stories where the child chooses what happens next; story vocabulary is tracked.

10. **Listening Gym**
    Daily short audio (dialogues, news simplified, Algerian tourism clips) with adjustable speed and comprehension quizzes.

11. **Community Study Rooms (moderated)**
    Scheduled live speaking sessions on topics; AI moderator keeps time and gives each person feedback.

12. **Teacher Co-Pilot**
    Teachers describe a class ("20 teens, A2, weak in speaking") → AI drafts a weekly plan and exercises for review.

13. **Dialect Clarity Check**
    Rather than "fixing an accent", it measures **intelligibility** — whether a listener would understand — which is the correct goal for international communication.

### 9.5 AI quality controls
- Human review for all new lesson content before publishing.
- Feedback buttons: "Was this explanation helpful / wrong?" → goes to a review queue.
- Regular audit sample (e.g., 100 AI answers/week reviewed by teachers).
- Version logs of prompts, models, and knowledge base updates.

### 9.6 What the AI must NOT do
- Present itself as a human teacher.
- Give an **official** level assessment or certificate on its own (official results come only from the certification module with proper proctoring/partners).
- Chat freely with children outside safe, scripted contexts.
- Store voice recordings longer than necessary or use them for model training without explicit consent.
- Provide medical/legal advice (it only teaches the *English* of those fields).
- Respond with unverifiable grammar claims when it cannot find a source (it should say "I'm not sure; here is the closest lesson").

---

## 10. Interaction and Gamification

### 10.1 Learning loop
`Learn → Practice → Speak → Review → Apply (real mission) → Level up`

### 10.2 Exercise types
- Multiple choice, fill-in-the-blank, drag-and-drop, matching
- Listen-and-type (dictation)
- Speak-and-repeat, free speaking prompts
- Reorder words/sentences
- Image-to-word, audio-to-image
- Short writing tasks
- Read-and-answer (graded readers)
- Role-play dialogues
- Mini-games (word race, memory pairs)

### 10.3 Motivation system

| Element | Description | Caution |
|---|---|---|
| **XP and levels** | Points for completed activities | Don't reward mindless clicking; reward accuracy and review |
| **Streaks** | Daily learning streak with a "freeze" token | Avoid guilt-based design |
| **Badges** | Skill, track, and milestone badges | Keep a clear meaning |
| **Leagues/leaderboards** | Optional, weekly | Opt-in, hideable; off by default for children |
| **Challenges** | Friend and class challenges | Moderated |
| **Rewards** | Unlockable mascot outfits, themes, certificate templates | Cosmetic only |
| **Goals** | Daily/weekly targets chosen by the learner | Adjustable |

### 10.4 Social features (moderated)
- Class groups (teacher-managed)
- Study buddies (adults/teens, opt-in)
- Share achievements (privacy-controlled)
- No public private messaging for minors.

### 10.5 Feedback loops
- Instant answer feedback with a one-line reason.
- End-of-lesson summary: 3 things learned, 1 thing to review.
- Weekly progress card (shareable to parent/teacher).

---

## 11. User Roles and Permissions (Deep Dive)

This section defines **who can do what**, **why**, **how they are verified**, **what they see**, and **how roles interact**. It is the reference for product, design, backend (RBAC), support, and legal.

### 11.1 Role design principles

1. **Least privilege:** every role gets only what it needs. Staff roles never see learners' voice recordings or private data unless a ticket requires it.
2. **Scope, not just role:** a permission is always bound to a *scope* — own account, a class, an organization, a wilaya (region), or global. A teacher is a teacher *of specific classes*.
3. **Multiple roles per person:** one account may hold several roles (e.g., a parent who is also a learner; a teacher who is also a content author). The UI lets the person switch "hats".
4. **Verified before trusted:** teacher, tutor, institution, author, and ambassador roles require verification steps (11.6).
5. **Minors are protected by design:** child accounts are always attached to a guardian; some capabilities are structurally impossible for children (public chat, marketplace, payments).
6. **Everything sensitive is auditable:** role grants, content publication, refunds, data exports, and AI-flag overrides are logged with who/when/why.
7. **Role transitions are explicit:** child → teen → adult, learner → teacher, volunteer → moderator are defined flows, not manual database edits.

### 11.2 Role catalogue

| Group | Role | Short description |
|---|---|---|
| **A. Learners and families** | Guest | Tries a demo lesson without an account |
| | Learner (Adult) | Core adult user, 18+ |
| | Learner (Teen) | 13–17, limited social features, guardian-linked (recommended) |
| | Child Learner | 6–12, guardian-created, restricted AI and UI |
| | Parent / Guardian | Controls and monitors child/teen accounts |
| | Senior Learner (variant) | Adult profile with accessibility defaults |
| **B. Educators** | Teacher (School) | Manages classes inside an institution |
| | Private Tutor | Independent teacher with own students |
| | Teacher Trainer / Pedagogical Inspector (view role) | Observes aggregate teaching quality for a partner institution |
| | Mentor (Volunteer) | Gives feedback on speaking missions; no grading power |
| **C. Organizations** | Institution Admin | Head/IT of a school, university, training center |
| | Company Training Manager (HR) | Manages employee learning for a company |
| | Sponsor / Funder | Views impact of sponsored seats |
| **D. Content and AI** | Content Author | Writes lessons and exercises |
| | Content Reviewer / Editor | Verifies accuracy, level, culture |
| | Audio/Media Producer | Uploads and manages audio, images, video |
| | AI Quality Auditor | Reviews AI outputs and flagged conversations |
| | Linguist for Algerian Context | Verifies Arabic/French/Tamazight/Darija support notes |
| **E. Operations** | Support Agent | Helps users, limited view of accounts |
| | Community Moderator | Moderates rooms, reports, user-generated content |
| | Finance / Billing Officer | Payments, refunds, invoices |
| | Partner Manager | Manages partner organizations, contracts, co-branding |
| | Data Analyst | Reads aggregated, anonymized analytics |
| **F. Community and growth** | Wilaya Ambassador | Local promoter and community organizer |
| | Voucher Reseller / Agent | Sells prepaid access (shops, libraries, cyber cafés) |
| **G. Governance** | Platform Admin | Configuration, catalog, users, feature flags |
| | Security/Compliance Officer | Privacy requests, audits, incident handling |
| | Super Admin | Root: roles, secrets, critical settings (very few people) |

---

### 11.3 Detailed role profiles

Each profile lists: **Purpose · Who · Access and verification · Key user stories · Can · Cannot · Dashboard widgets · Key workflows · Metrics · Abuse risks**.

#### 11.3.1 Guest
- **Purpose:** remove friction; let people experience value in under two minutes.
- **Who:** anyone with the link or app.
- **Access:** no verification. Cookie/device-based temporary session.
- **User stories:**
  - As a guest, I can try one demo lesson and see my result so I understand the platform.
  - As a guest, I can see pricing and the list of tracks.
  - As a guest, I can switch language between Arabic, French, English.
- **Can:** demo lesson, mini placement preview (5 questions), browse catalog, read FAQs.
- **Cannot:** save progress permanently, use AI chat, speaking coach, or download packs.
- **Widgets:** "Try now" card, language selector, "Create account to save your progress" prompt.
- **Workflows:** Guest → demo lesson → result screen → sign-up (progress carried over).
- **Metrics:** demo-to-signup conversion.
- **Abuse risks:** scraping content, bots → rate limiting, CAPTCHA only when suspicious.

#### 11.3.2 Learner (Adult, 18+)
- **Purpose:** learn English according to mode, goal, and track.
- **Access:** sign-up via phone number (SMS/WhatsApp OTP), email, or Google. Phone-first is important in Algeria.
- **User stories:**
  - As a learner, I choose my mode (Quick Start, Career, Conversation First…) and can change it any time.
  - As a learner, I want to study offline during commutes or when data is expensive.
  - As a learner, I want my mistakes to come back to me as short drills.
  - As a learner, I want to prove my level to an employer through a verifiable certificate/portfolio.
  - As a learner, I can delete my data and voice recordings.
- **Can:** all learner features per plan; AI tutor within quota; join classes via code; buy plans; export own data; delete account.
- **Cannot:** see other learners' private data; edit content; access staff tools.
- **Widgets:** today's plan, CEFR bar, skills radar, streak, review queue, missions, AI shortcut, certificates, "Download for offline".
- **Workflows:** onboarding → placement → daily loop → mission → certificate.
- **Metrics:** D1/D7/D30 retention, lessons/week, CEFR progress.
- **Abuse risks:** account sharing → device limits per plan; streak cheating → server-side validation.

#### 11.3.3 Learner (Teen, 13–17)
- **Purpose:** school-aligned learning with safe social features.
- **Access:** sign-up with guardian link (recommended policy: guardian consent for all minors; define exact legal threshold with counsel — safest is 18).
- **User stories:**
  - As a teen, I want BAC/BEM-style practice by my stream.
  - As a teen, I want to hide myself from leaderboards.
  - As a teen, I want my teacher's homework to appear in my daily plan.
- **Can:** same as adult with: leaderboards off by default, no private messages with non-class users, AI in "teen-safe" profile, no paid purchases without guardian approval.
- **Cannot:** public posting, joining open community rooms without teacher/guardian setting, sharing contact details.
- **Widgets:** exam countdown (BEM/BAC date), subject streams, homework due, weekly goal.
- **Workflows:** guardian invitation → consent → onboarding → class join code.
- **Abuse risks:** age falsification → light age signals, parent verification for paid actions.

#### 11.3.4 Child Learner (6–12)
- **Purpose:** play-based safe learning.
- **Access:** created **only** by a Parent/Guardian or an Institution (school license with consent on file). No independent sign-up.
- **User stories:**
  - As a child, I tap big pictures and hear words, with Fennec the mascot.
  - As a child, I earn stickers, not points that pressure me.
- **Can:** lessons, stories, songs, games, scripted mascot interactions, drawing/tracing.
- **Cannot:** free-text chat, voice chat with humans, public profiles, leaderboards (default), external links, ads, payments.
- **Widgets:** big "Play" button, sticker book, today's story, "Ask a grown-up" gate to leave the learning area.
- **Workflows:** parent creates profile → picks stage (6–8 / 9–11) → time limits → child PIN-free mode on parent device.
- **Abuse risks:** exposure to unsafe AI output → closed prompt set, pre-approved phrases only.

#### 11.3.5 Parent / Guardian
- **Purpose:** supervise, support, and pay.
- **Access:** verified phone/email; consent is recorded with timestamp, policy version, and method.
- **User stories:**
  - As a parent, I receive a weekly progress message in Arabic or French by WhatsApp/SMS/email.
  - As a parent, I set daily time limits and "quiet hours" (e.g., during Ramadan evenings, prayer times, or study time).
  - As a parent, I can turn AI chat on/off per child.
  - As a parent, I can see strengths/weaknesses without reading private content.
  - As a parent, I can pay with CIB/Edahabia/BaridiMob or a voucher.
- **Can:** create/delete child profiles; set limits and filters; view reports; manage consent and billing; request data deletion for a child.
- **Cannot:** read teacher–child messages that are safeguarded for privacy (platform shows summaries, with a safety exception handled by policy); modify grades.
- **Widgets:** child switcher, weekly report, time-limit controls, AI/community toggles, billing, consent center.
- **Workflows:** create child → consent → choose stage → set limits → weekly report loop.
- **Metrics:** weekly report open rate, paid conversion in Family plan.
- **Abuse risks:** shared devices → profile PIN; custody disputes → support-led verification process.

#### 11.3.6 Teacher (School)
- **Purpose:** run classes efficiently and monitor each student's needs.
- **Access:** verification via institution admin invitation **or** document check (teaching authorization/employment proof) → status: *Pending → Verified*.
- **User stories:**
  - As a teacher, I create a class and share a join code with students.
  - As a teacher, I assign a lesson/mission with a deadline.
  - As a teacher, I see who is struggling with "third person -s" and assign a targeted drill.
  - As a teacher, I review speaking submissions quickly with AI pre-scoring as a first draft.
  - As a teacher, I generate a weekly lesson plan with Teacher Co-Pilot and edit it.
  - As a teacher, I print a class report for my school administration.
- **Can:** manage own classes; view student progress within classes; grade/override scores; message students and guardians (moderated templates); create *draft* resources; use Co-Pilot; export class reports.
- **Cannot:** see students outside their classes; change platform content directly; see payment data; delete student accounts.
- **Widgets:** class overview, assignment tracker, submission queue, alerts (inactive, declining), co-pilot, resources, exam-readiness heatmap.
- **Workflows:** create class → invite students → assign → review → report. See 11.8.2.
- **Metrics:** active classes, assignment completion rate, time-to-grade.
- **Abuse risks:** sharing class codes publicly → code expiry, approval of join requests.

#### 11.3.7 Private Tutor
- **Purpose:** independent teachers serve their own students (online lessons + platform homework).
- **Access:** verification: ID + qualification evidence + short demo review. Optional badge levels (Verified, Top Rated).
- **User stories:**
  - As a tutor, I create a private group and assign practice between our sessions.
  - As a tutor, I list my profile (subjects, price, availability) in the optional tutor directory (V2+).
- **Can:** same as Teacher within own students; publish profile; accept bookings (V2).
- **Cannot:** access students not linked to them; take payments off-platform if the platform policy forbids it (V2 marketplace).
- **Abuse risks:** unqualified tutors → verification and rating, report button, suspension process.

#### 11.3.8 Mentor (Volunteer)
- **Purpose:** give human encouragement and feedback on speaking missions (community layer).
- **Access:** application + short test + code of conduct; background check for any role touching minors (or no access to minors at all — recommended for launch).
- **Can:** comment on adult learners' voice missions in a mentor queue; join moderated speaking rooms.
- **Cannot:** contact minors, share personal contact info, grade formally.
- **Metrics:** feedback helpfulness rating, response time.

#### 11.3.9 Institution Admin (School / University / Training Center)
- **Purpose:** onboard and manage the whole organization.
- **Access:** contract-linked; verification by Partner Manager (company registration/official letter).
- **User stories:**
  - As an admin, I upload a CSV of teachers and students and assign licenses.
  - As an admin, I see level distribution per grade and per teacher (with privacy rules).
  - As an admin, I brand the portal with our logo and colors.
  - As an admin, I export a report for our management or the education authority.
- **Can:** manage org users, classes, licenses, branding, reports, invoices; assign roles within the org; sign off teacher verification.
- **Cannot:** read individual learners' voice recordings by default; change global content; see other orgs.
- **Widgets:** seats used/available, cohort analytics, teacher activity, attendance proxy (logins), exports, contract status, support contact.
- **Workflows:** contract → org creation → CSV import → teacher training session → class launch → monthly report. See 11.8.4.
- **Metrics:** seat utilization, active teachers, renewal rate.

#### 11.3.10 Company Training Manager (HR)
- **Purpose:** upskill employees in job-specific English.
- **User stories:**
  - As HR, I enroll 40 employees in "Customer Service English".
  - As HR, I see completion and level progress without seeing private chat content.
  - As HR, I get a quarterly impact report.
- **Can:** assign tracks/cohorts, see aggregated progress, manage seats, download reports, request custom tracks.
- **Cannot:** read employees' AI chats or voice notes; use data for performance firing decisions (contractually forbidden; platform shows only learning progress, with employee consent notice).
- **Metrics:** completion, level gain, ROI report.
- **Abuse risks:** surveillance concerns → transparency notice to employees, no individual error-level details unless the employee consents.

#### 11.3.11 Sponsor / Funder
- **Purpose:** see the impact of sponsored seats (NGO, company social program, ministry pilot).
- **Can:** view anonymized aggregated dashboards, beneficiary counts by wilaya/age/gender (if collected), outcomes, stories (with consent).
- **Cannot:** see any individual identifiable data.

#### 11.3.12 Content Author
- **Purpose:** create high-quality lessons, exercises, dialogues, tracks.
- **Access:** application + sample lesson test + contract (IP assignment/license) + two-factor authentication.
- **User stories:**
  - As an author, I write a lesson in the studio with blocks (text, audio, exercise).
  - As an author, I tag it with CEFR level, skill, stage, and a local context.
  - As an author, I request an AI draft and clearly mark it as AI-assisted.
  - As an author, I see reviewers' comments and fix issues.
- **Can:** create/edit drafts; submit for review; see aggregate performance of own lessons (completion, difficulty, complaints).
- **Cannot:** publish; delete published content; see learners' personal data.
- **Widgets:** my drafts, review comments, assignments from editors, lesson analytics, style guide.
- **Metrics:** approval rate, defects per lesson, learner rating.

#### 11.3.13 Content Reviewer / Editor
- **Purpose:** gatekeeper of accuracy and cultural fit.
- **Can:** review, request changes, approve, publish, retire, rollback versions.
- **Checklist:** accuracy, level, objectives, local tag, accessibility, rights cleared, support-language checked.
- **Metrics:** review turnaround time, post-publish defect rate.
- **Control:** two-person rule for new tracks (author ≠ reviewer; track launch requires a second senior reviewer).

#### 11.3.14 Linguist for Algerian Context
- **Purpose:** ensure Arabic, French, Tamazight, and Darija-friendly notes are natural and correct; flag interference patterns.
- **Can:** edit support-language notes, contrastive tips, pronunciation guides for local learners; approve glossary entries.
- **Output:** "Interference Library" entries (e.g., *"Arabic has no p/b distinction in some contexts → drill /p/–/b/"*).

#### 11.3.15 Audio/Media Producer
- **Purpose:** produce clean audio/video/images and manage the media library.
- **Can:** upload/edit media, tag speakers (accent, age, gender), manage licenses, link media to lessons.
- **Rules:** speaker consent forms stored; accent diversity targets (UK, US, plus other international accents for listening realism).

#### 11.3.16 AI Quality Auditor
- **Purpose:** keep the AI accurate, safe, and level-appropriate.
- **Can:** review sampled and flagged AI interactions (with learner identity masked), tag errors, update prompt/knowledge-base tickets, approve model/prompt version changes.
- **Cannot:** export raw conversations; view identity unless a safety incident escalates under policy.
- **Metrics:** error rate by category, safety incidents, time-to-fix.

#### 11.3.17 Support Agent
- **Purpose:** resolve user issues quickly in Arabic, French, and English.
- **Can:** view limited account info (plan, last login, device, error logs), reset passwords/OTP, resend certificates, escalate, issue small goodwill credits within limits.
- **Cannot:** view lesson answers/voice audio, change roles, process large refunds (Finance), delete accounts without verification.
- **Widgets:** ticket queue, macro replies (AR/FR/EN), user lookup, status page.
- **SLA:** first response < 24h (target < 4h on business days).
- **Special flows:** payment failed but money debited (CIB/Edahabia) → escalation to Finance with transaction reference.

#### 11.3.18 Community Moderator
- **Purpose:** keep rooms and posts safe.
- **Can:** mute/remove content, warn, suspend (time-limited), escalate to Admin, close rooms.
- **Cannot:** access private lesson data.
- **Rules:** a moderation handbook (Arabic/French) with Algerian cultural/legal sensitivities; escalation matrix; reasons recorded.

#### 11.3.19 Finance / Billing Officer
- **Can:** view transactions, issue refunds, reconcile payments (CIB, Edahabia, BaridiMob, vouchers), create invoices for institutions, handle chargebacks.
- **Controls:** dual approval for refunds above a threshold; monthly reconciliation report.
- **Cannot:** see learning content/progress.

#### 11.3.20 Partner Manager
- **Can:** create/manage partner orgs, contracts, co-branding, API keys for partners, track pilots and renewals.
- **Metrics:** pilots started, pilot-to-contract conversion, partner NPS.

#### 11.3.21 Data Analyst
- **Can:** access anonymized/aggregated datasets and dashboards; run experiments (A/B) with approval.
- **Cannot:** access PII or raw voice/chat data. Pseudonymized research datasets only with consent and legal approval.

#### 11.3.22 Wilaya Ambassador
- **Purpose:** local growth and community learning events in their wilaya (Oran, Constantine, Sétif, Tlemcen, Ouargla, Béchar, Tamanrasset, etc.).
- **Access:** application; verified by Partner Manager; code of conduct.
- **User stories:**
  - As an ambassador, I organize an English club at a youth center and register attendees with consent.
  - As an ambassador, I get a referral code and see sign-ups from my area.
  - As an ambassador, I get ready-made flyers in Arabic/French.
- **Can:** event kits, referral tracking (aggregate), event registration, request local content ideas.
- **Cannot:** see individual learner progress, handle money (only vouchers via the Reseller role).
- **Incentives:** certificates of volunteering, small rewards, free Pro access (not cash per signup to avoid spam).

#### 11.3.23 Voucher Reseller / Agent
- **Purpose:** sell prepaid access codes in places where online payment is hard (shops, libraries, cyber cafés, phone-credit shops).
- **Access:** registration with business ID + ID verification; deposit or wholesale model.
- **Can:** buy voucher stock at wholesale price; sell codes; view sales and commission; generate sales statements.
- **Cannot:** view buyers' accounts; issue refunds.
- **Controls:** unique serial + redemption code, single-use, expiry date, fraud detection (multiple failed redemptions → lock).

#### 11.3.24 Platform Admin
- **Can:** configure catalog, plans, feature flags, notifications, org tools, role assignments (below Super Admin), content retirement, system settings.
- **Cannot:** access secrets/keys, delete audit logs.

#### 11.3.25 Security / Compliance Officer
- **Can:** handle data-subject requests (export/delete), run audits, review access logs, manage incident response, maintain consent records and the data register.
- **Controls:** all actions logged; quarterly access reviews.

#### 11.3.26 Super Admin
- **Can:** create/revoke Admins, manage secrets, critical configs, emergency shutdown of AI features.
- **Controls:** 2–3 people maximum; hardware key MFA; actions require justification; break-glass procedure logged.

---

### 11.4 Expanded permission matrix (by resource)

Legend: **C**=create, **R**=read, **U**=update, **D**=delete, **A**=approve/publish, **own**=own records, **cls**=own classes, **org**=own organization, **agg**=aggregated only, **—**=none.

| Resource | Learner | Child | Parent | Teacher | Tutor | Inst. Admin | HR Mgr | Author | Reviewer | Support | Moderator | Finance | Analyst | Admin |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Own profile | CRUD | R | CRUD | CRUD | CRUD | CRUD | CRUD | CRUD | CRUD | CRUD | CRUD | CRUD | CRUD | CRUD |
| Child profile | — | R(own) | CRUD | R(cls) | R(own stu.) | R(org) | — | — | — | R(limited) | — | — | — | R |
| Lessons (published) | R | R | R(preview) | R | R | R | R | R | R | R | — | — | R | R |
| Lessons (draft) | — | — | — | C/U(own) | C/U(own) | — | — | CRU | CRUA | — | — | — | — | CRUDA |
| Learner progress | own | own | child | cls | own stu. | org (agg+list) | org (agg) | agg | agg | limited | — | — | agg | R |
| Voice recordings | own | — (not stored by default) | child (if stored) | cls (if consented) | own stu. (if consented) | — | — | — | — | — | — | — | — | break-glass |
| AI conversations | own | — | child (summary) | cls (flagged) | own stu. (flagged) | — | — | — | — | — | — | — | — | via Auditor |
| Assignments | R/submit | R/submit | R | CRUD | CRUD | R | CRU | — | — | R | — | — | — | R |
| Gradebook | own | own | child | CRU(cls) | CRU | R(org) | R(agg) | — | — | — | — | — | agg | R |
| Subscriptions | own | — | own/child | — | — | org | org | — | — | R | — | CRU | agg | CRU |
| Payments / refunds | R(own) | — | R(own) | — | — | R(org) | R(org) | — | — | R(limited) | — | CRUD | — | R |
| Certificates | R(own) | R(own) | R(child) | R(cls) | R | R(org) | R(org) | — | — | resend | — | — | — | CRU |
| Community posts/rooms | CRU(own) | — | R(child) | R/moderate (cls) | R/moderate | R(org) | — | — | — | R | CRUD | — | — | CRUD |
| Reports/flags | C | — | C | C | C | C | — | C | C | CR | CRUD | — | — | CRUD |
| Roles/permissions | — | — | — | — | — | assign within org | assign within org | — | — | — | — | — | — | CRUD (not Super Admin) |
| Audit logs | — | — | — | — | — | org (limited) | — | — | — | — | — | — | — | R |
| Feature flags/config | — | — | — | — | — | — | — | — | — | — | — | — | — | CRUD |

> Rule: *Voice recordings and AI conversations are never browsable by default.* Access exists only for the owner, plus guardian summaries, plus narrowly scoped, logged break-glass access for safety incidents.

### 11.5 Scopes and multi-tenancy

| Scope | Example | Applies to |
|---|---|---|
| **Self** | My profile and progress | all users |
| **Guardian-child** | Parent ↔ children | Parent |
| **Class** | Class 3A taught by Mr. Brahim | Teacher, Tutor |
| **Organization** | School X, Company Y | Inst. Admin, HR Manager |
| **Region** | Wilaya of Oran | Ambassador, Reseller (aggregate) |
| **Partner** | Co-branded portal | Partner Manager |
| **Global** | Whole platform | Admin roles |

Rules:
- Organizations are isolated tenants; cross-org access is never implicit.
- A learner may belong to several organizations (school + company) with separate visibility; each org sees only what it owns.
- When a learner leaves an organization, org access to their future data ends; historical aggregated records may remain anonymized.

### 11.6 Verification and trust levels

| Role | Verification steps | Trust badge |
|---|---|---|
| Learner | Phone/email OTP | — |
| Parent | OTP + consent acceptance; optional ID check for disputes | Verified guardian |
| Teacher | Institution invite or document check; test on platform use | Verified teacher |
| Tutor | ID + qualification evidence + demo review | Verified tutor |
| Institution | Official letter/registration + contract | Verified institution |
| Author | Sample lesson + contract + 2FA | Certified author |
| Reviewer | Appointment by Pedagogy Lead | Editor |
| Ambassador | Application + interview + conduct code | Ambassador |
| Reseller | Business ID + deposit/contract | Authorized reseller |
| Staff roles | Employment contract, background check as policy, 2FA/hardware key | — |

### 11.7 Account lifecycle and role transitions

```
Guest ──sign-up──► Learner(Adult/Teen) ──► (optional) Teacher/Author/Mentor via application
Parent creates ──► Child ──(turns 13)──► Teen ──(turns 18)──► Adult
```

| Transition | Trigger | What happens |
|---|---|---|
| Child → Teen | Age threshold reached | Guardian notified; new privacy/consent prompt; leaderboards stay off unless enabled by guardian |
| Teen → Adult | 18th birthday | Account control moves to the user; guardian access ends after a notice period; user must accept new terms |
| Learner → Teacher | Application approved | New role added; learner data stays separate from teaching data |
| Teacher leaves school | Admin removes | Classes reassigned; teacher keeps personal account, loses org data |
| Account suspended | Policy violation | Role powers frozen; appeal path; audit trail |
| Account deletion | User/guardian request | Data deleted or anonymized per retention policy; legal-hold exceptions documented |

Account states: `invited → pending_verification → active → restricted → suspended → pending_deletion → deleted`.

### 11.8 Key cross-role workflows

#### 11.8.1 Parent–child consent and setup
1. Parent signs up and verifies phone.
2. Parent creates child profile (first name or nickname, age band only — **no exact birth date required** unless legally needed).
3. Platform shows plain-language consent (AR/FR): data collected, AI use, voice storage (default **off**).
4. Parent chooses limits and AI/community toggles.
5. Consent record stored: timestamp, policy version, parent ID.
6. Child starts in restricted mode; weekly report scheduled.

#### 11.8.2 Teacher assignment to review loop
1. Teacher creates assignment (lessons + speaking mission, due date).
2. Students receive it in their daily plan and push/WhatsApp reminder.
3. Students submit; AI pre-scores speaking/writing.
4. Teacher sees queue sorted by "needs attention"; accepts/overrides AI scores with comments.
5. Feedback released to student; parent summary updated.
6. Class report aggregated for the school admin.

#### 11.8.3 Content publishing
1. Author drafts → submits.
2. Reviewer checks accuracy/level/rights → approve or return with comments.
3. Linguist checks support-language notes; Audio Producer attaches media.
4. Pilot test with a small group (optional for new tracks).
5. Reviewer publishes; version recorded.
6. Monitoring: complaint rate, completion, error flags → auto-ticket to author if thresholds crossed.

#### 11.8.4 Institution onboarding
1. Partner Manager creates org and contract record.
2. Institution Admin receives invite; completes profile and branding.
3. CSV import of teachers; each teacher gets a verified invite.
4. Teachers create classes; students join via codes or CSV import with guardian consent captured by the school.
5. Orientation session (video/live) for teachers.
6. Monthly report and quarterly review call.

#### 11.8.5 Voucher sale and redemption
1. Reseller purchases batch (e.g., 100 monthly Plus vouchers).
2. System generates serial + secret code, stored hashed.
3. Reseller sells the voucher; customer enters the code in the app.
4. System validates (unused, not expired), activates plan, marks redeemed.
5. Commission recorded; weekly statement.
6. Fraud checks: velocity limits, geolocation anomalies, bulk-redemption alerts.

#### 11.8.6 Safety incident escalation
1. A user/parent/teacher presses **Report**, or AI/filters flag content.
2. Moderator triages (Low / Medium / High). High = potential child-safety issue.
3. High incidents escalate to Compliance Officer within 1 hour (target).
4. Content frozen; account restricted; evidence preserved.
5. Guardian/institution notified per policy; authorities contacted if legally required.
6. Post-incident review and prompt/filter updates.

#### 11.8.7 Certificate issuance (levels 2–3 from Section 16)
1. Learner meets prerequisites → books verified assessment.
2. Identity check + proctoring session.
3. Auto-scoring + human review of speaking/writing samples (sampled or full).
4. Results approved by Assessment Lead (a Reviewer-level role).
5. Certificate generated with QR/verification code.
6. Verification portal lets employers confirm authenticity.

#### 11.8.8 Refund
1. User opens ticket → Support classifies (technical/accidental/other).
2. Within policy and amount threshold → Support issues a credit; otherwise → Finance.
3. Finance verifies the transaction with the payment provider and refunds.
4. Record linked to ticket and user; refund reason analytics.

### 11.9 Abuse and fraud scenarios by role

| Role | Risk | Control |
|---|---|---|
| Learner | Account sharing | Device limits, anomaly detection |
| Learner | Streak/XP farming | Server-side validation, accuracy-weighted XP |
| Teen/Child | Age falsification | Guardian linking, parent-paid plans |
| Teacher | Fake teacher to access students | Verification, org-issued invites |
| Tutor | Off-platform solicitation | Message monitoring for contact-sharing patterns (minors never reachable) |
| Reseller | Voucher fraud | Hashed codes, expiry, velocity checks, reconciliation |
| Ambassador | Spam sign-ups | Reward on activated learners, not registrations |
| Author | Plagiarism | Similarity checks, licensing declarations |
| Staff | Insider data access | Least privilege, masked data, audit alerts |
| Any | Credential stuffing | Rate limits, OTP, breach-password checks |

### 11.10 RBAC data model (reference)

```json
{
  "roles": [
    {"id": "role_teacher", "name": "Teacher", "scope_types": ["class", "org"]},
    {"id": "role_parent", "name": "Parent", "scope_types": ["guardian_child"]},
    {"id": "role_reviewer", "name": "Content Reviewer", "scope_types": ["global", "track"]}
  ],
  "permissions": [
    {"id": "perm_assignment_create", "resource": "assignment", "action": "create"},
    {"id": "perm_progress_read_class", "resource": "progress", "action": "read"},
    {"id": "perm_content_publish", "resource": "lesson", "action": "approve"}
  ],
  "role_permissions": [
    {"role": "role_teacher", "permission": "perm_assignment_create", "constraint": "scope.class_owner == user.id"},
    {"role": "role_teacher", "permission": "perm_progress_read_class", "constraint": "learner.class_id in user.classes"},
    {"role": "role_reviewer", "permission": "perm_content_publish", "constraint": "author_id != user.id"}
  ],
  "user_roles": [
    {"user": "usr_900", "role": "role_teacher", "scope": {"type": "class", "id": "cls_3A"}, "granted_by": "usr_inst_admin_12", "granted_at": "2026-09-10", "status": "verified"}
  ],
  "consents": [
    {"subject": "usr_child_77", "guardian": "usr_parent_41", "purpose": "learning_progress", "granted": true, "policy_version": "2026-03", "ts": "2026-09-01T10:00:00Z"}
  ]
}
```

### 11.11 Role-based notifications

| Role | Notification examples | Channels |
|---|---|---|
| Learner | Daily reminder, streak at risk, mission available | Push, WhatsApp/SMS (opt-in), email |
| Parent | Weekly report, time limit reached, payment due | WhatsApp/SMS, email |
| Teacher | New submissions, students at risk, assignments due | Push, email |
| Inst. Admin | Low seats, monthly report ready, contract renewal | Email |
| Author | Review comments, lesson flagged by learners | Email, studio inbox |
| Support | SLA breach warnings | Console |
| Reseller | Low stock, weekly statement | SMS, email |

### 11.12 Role-related KPIs

| Role | KPI |
|---|---|
| Parent | Weekly report open rate; family-plan retention |
| Teacher | % classes active weekly; assignments graded within 3 days |
| Institution | Seat utilization > 70%; renewal rate |
| Author | Publication rate; defect rate |
| Reviewer | Median review turnaround < 3 days |
| Support | First response, CSAT > 85% |
| Moderator | Median report resolution time |
| Ambassador | Activated learners per event |
| Reseller | Redemption rate; fraud incidents |

---

## 12. Dashboards

> Dashboards for additional roles (Company HR, Sponsor, Ambassador, Reseller, AI Auditor, Finance) are specified inside each role profile in Section 11.3.

### 12.1 Learner Dashboard
- **Today's plan** (continue where you left off)
- **Level and progress** (CEFR bar, skills radar: listening, speaking, reading, writing, vocabulary, grammar)
- **Streak, XP, badges**
- **Review queue** (due words and weak points)
- **Missions of the week**
- **AI tutor shortcut**
- **My track** (career/exam)
- **Certificates and portfolio**
- **Settings** (mode, language, reminders, data/privacy)

### 12.2 Child Dashboard
- Big buttons, mascot, today's story/game
- Stars and stickers
- No chat, no leaderboards by default

### 12.3 Parent Dashboard
- Child profiles and switcher
- Weekly time spent, lessons completed, strengths/weaknesses
- Screen-time limits and quiet hours
- Content filters and AI-chat on/off
- Reports (PDF/WhatsApp share), billing, consent management

### 12.4 Teacher Dashboard
- Class list and groups
- Assign lessons/missions/quizzes, set deadlines
- Gradebook with skill breakdown
- Speaking/writing submissions queue (with AI pre-scoring to speed up review)
- Alerts: inactive learners, falling performance
- Resource library, lesson plan generator (Teacher Co-Pilot)
- Parent messaging (moderated)

### 12.5 Institution Dashboard
- Seats/licenses, user import (CSV)
- Cohort analytics, level distribution, attendance
- Teacher management
- Branded portal (logo, colors) for partner organizations
- Invoices and contracts
- Exportable reports for management or authorities

### 12.6 Content Studio (Author/Reviewer)
- Lesson editor (blocks: text, audio, image, exercise, dialogue)
- Metadata: CEFR level, skill, age stage, track, local context tag
- Review workflow: Draft → Review → Revise → Approved → Published → Retired
- Comment threads, versioning, change history
- AI draft helper (clearly labeled)
- Quality checklist (see 13.6)

### 12.7 Admin Dashboard
- Users, roles, organizations
- Content catalog health (coverage by level/track/age)
- AI monitoring: usage, cost, flagged outputs, feedback ratings
- Payments, subscriptions, refunds
- Support tickets
- Feature flags, system health, audit logs

### 12.8 Support and Moderation Console
- Ticket queue, user lookup (limited data)
- Reports queue (content, users, rooms)
- Actions: warn, mute, suspend, escalate

---

## 13. Content Schema

### 13.1 Hierarchy

```
Track (Program)
 └── Course (CEFR level or profession path)
      └── Unit (theme)
           └── Lesson (3–10 min)
                └── Activity (exercise / dialogue / reading / speaking task)
                     └── Item (question, prompt, media, answer key)
```

### 13.2 Core entities

**Track**
```json
{
  "id": "trk_auto_mechanic",
  "type": "profession",
  "title": {"en": "Auto Repair English", "ar": "الإنجليزية لميكانيكي السيارات", "fr": "Anglais pour mécaniciens"},
  "age_stages": ["adult"],
  "cefr_range": ["A1", "B1"],
  "status": "published"
}
```

**Lesson**
```json
{
  "id": "lsn_a2_cafe_001",
  "unit_id": "unt_a2_daily_life_03",
  "title": {"en": "Ordering at a café in Algiers"},
  "cefr": "A2",
  "skills": ["speaking", "listening", "vocabulary"],
  "age_stage": ["teen", "adult"],
  "duration_min": 7,
  "local_context": {"city": "Algiers", "topic": "café", "currency": "DZD"},
  "objectives": ["Order food and drinks", "Ask for the price", "Use polite requests"],
  "grammar_focus": ["Can I have...?", "How much is...?"],
  "vocabulary_ids": ["voc_coffee", "voc_croissant", "voc_bill"],
  "activities": ["act_001", "act_002", "act_003"],
  "support_language_notes": {"ar": "...", "fr": "..."},
  "source_refs": ["ref_cefr_a2_speaking", "ref_teacher_author_17"],
  "review": {"status": "approved", "reviewer_id": "usr_rev_04", "date": "2026-11-20"},
  "version": 3
}
```

**Activity**
```json
{
  "id": "act_002",
  "type": "roleplay_dialogue",
  "instructions": {"en": "Order a coffee and a croissant."},
  "ai_config": {
    "character": "café waiter",
    "level": "A2",
    "max_turns": 8,
    "must_use_phrases": ["Can I have", "How much"],
    "safe_mode": true
  },
  "scoring": {"rubric": ["task_completion", "pronunciation", "grammar", "fluency"], "pass_threshold": 0.7}
}
```

**Vocabulary item**
```json
{
  "id": "voc_brake_pad",
  "word": "brake pad",
  "pos": "noun",
  "cefr": "B1",
  "definition_simple": "A part of a car that presses on the wheel to stop it.",
  "translations": {"ar": "...", "fr": "plaquette de frein"},
  "audio_uk": "media/aud_brake_pad_uk.mp3",
  "audio_us": "media/aud_brake_pad_us.mp3",
  "image": "media/img_brake_pad.webp",
  "example": "I need to replace the brake pads.",
  "tracks": ["trk_auto_mechanic"],
  "common_errors": ["brake/break confusion"]
}
```

**Learner**
```json
{
  "id": "usr_123",
  "role": "learner",
  "age_stage": "teen",
  "ui_language": "ar",
  "support_language": "ar",
  "mode": "exam_prep",
  "cefr_current": "A2",
  "cefr_goal": "B1",
  "tracks": ["trk_bac_english"],
  "streak_days": 12,
  "skill_scores": {"listening": 0.62, "speaking": 0.48, "reading": 0.71, "writing": 0.5},
  "error_profile": ["third_person_s", "article_a_an", "past_simple_irregular"],
  "consents": {"data_processing": true, "voice_storage": false, "marketing": false}
}
```

**Progress record**
```json
{
  "user_id": "usr_123",
  "lesson_id": "lsn_a2_cafe_001",
  "attempts": 2,
  "score": 0.84,
  "time_sec": 410,
  "weak_items": ["voc_bill"],
  "next_review": "2026-12-08T09:00:00Z"
}
```

**Certificate**
```json
{
  "id": "crt_0001",
  "user_id": "usr_123",
  "type": "platform_completion",
  "level": "A2",
  "issued_at": "2026-12-01",
  "verification_code": "ILE-8F3K-92QZ",
  "recognized_by": [],
  "proctored": false
}
```

**Organization**
```json
{
  "id": "org_456",
  "type": "school",
  "name": "Example School",
  "wilaya": "Oran",
  "licenses": 200,
  "branding": {"logo": "media/logo.png", "primary_color": "#1E8E5A"},
  "contract_end": "2027-06-30"
}
```

### 13.3 Other entities (list)
`Class`, `Assignment`, `Submission`, `Badge`, `Mission`, `Subscription`, `Payment`, `Coupon`, `Notification`, `Ticket`, `Report`, `Partner`, `ReferenceSource`, `PromptTemplate`, `AIInteractionLog`, `AuditLog`, `ConsentRecord`.

### 13.4 Content metadata (required on every lesson)
- CEFR level
- Skill(s)
- Age stage
- Track
- Local context tag (or explicit "international context" justification)
- Learning objectives (measurable)
- Source references
- Reviewer and review date
- Accessibility check (alt text, transcripts)

### 13.5 Content workflow
`Idea → Draft → Peer review → Language/accuracy review → Cultural review → Test with learners → Approve → Publish → Monitor feedback → Update/Retire`

### 13.6 Quality checklist
- [ ] Correct, natural English
- [ ] Level-appropriate vocabulary (checked against word lists)
- [ ] One clear objective
- [ ] Algerian context where suitable; no stereotypes
- [ ] Audio clear; transcript available
- [ ] Support-language note checked by a native speaker
- [ ] Answer key complete, with accepted variants
- [ ] Rights cleared for images/audio/text

### 13.7 Content volume targets (suggested)
| Phase | Target |
|---|---|
| MVP | A1–B1 general path, ~300 lessons; 3 professional tracks (~30 lessons each); placement test |
| V1 | A1–B2, ~800 lessons; 8 tracks; kids' stage |
| V2 | C1, exam prep, 15+ tracks |

---

## 14. Must Have vs. Nice to Have vs. Not Needed

> **Note:** Algeria-specific features have their own priorities (P0/P1/P2) in Sections 24–25; the P0 items there are part of the MVP below.

### 14.1 MUST HAVE (MVP)

| Area | Requirement |
|---|---|
| Accounts | Sign-up (email/phone/Google), parent-managed child accounts, guest demo |
| Onboarding | Mode selection, age stage, goal, placement test |
| Content | CEFR-based path A1–B1, local context lessons, 3 profession tracks |
| Lesson player | Exercises, audio, instant feedback, progress saving |
| Review | Spaced repetition and mistake review |
| Speaking | Basic pronunciation check / speak-and-repeat |
| AI tutor | Grounded Q&A in support language, with safe mode |
| Dashboards | Learner, Parent, Teacher (basic), Admin, Content Studio |
| Languages | Arabic (RTL), French, English UI |
| Payments | Free tier + paid plan, local payment options |
| Performance | Fast load, low-bandwidth mode, mobile-first |
| Safety | Child protection, consent, moderation basics |
| Data | Privacy policy, data export/delete |
| Analytics | Learning analytics and funnel tracking |
| Notifications | Reminders (push/email/SMS or WhatsApp where feasible) |
| Support | Help center, contact form |

### 14.2 SHOULD HAVE (V1)
- Roleplay AI scenarios
- Writing feedback
- Institution dashboard and CSV import
- Missions and badges
- Offline lessons (download packs)
- Certificate of completion with verification code
- More tracks and A2–B2 expansion
- Teacher assignments and gradebook
- Streaks and XP

### 14.3 NICE TO HAVE (V2+)
- Camera "Snap and Learn"
- Job Interview Simulator
- Live study rooms
- Darija/French Bridge Mode
- Public digital portfolio
- Story Mode for children
- Marketplace for tutors
- Partner co-branded portals
- Proctored exams and recognized certificates (depends on partners)
- Voice-only mode with smart speakers/car mode

### 14.4 NOT NEEDED (avoid or postpone)

| Item | Why it's not needed (now) |
|---|---|
| Building our own speech-recognition or LLM from scratch | Use existing services; too costly and slow |
| Native apps for every platform at launch | A progressive web app (PWA) + Android first is enough |
| Full social network (feed, public profiles) | Distracts from learning; moderation burden |
| Live video classrooms built in-house | Integrate existing tools if needed |
| Cryptocurrency/NFT rewards | No real value; adds complexity and risk |
| Complex virtual reality | Low device availability in the target market |
| Advanced "AI girlfriend/friend" style chat | Unsafe and off-mission |
| Ads in children's mode | Ethical and legal risk |
| Dozens of languages as "target" | Stay focused: English first |
| Generic content with no local context | Breaks the platform's core promise |
| Over-gamification (loot boxes, pressure mechanics) | Harms learning and trust |
| Official exam issuance before partner approval | Not legitimate without recognition |

---

## 15. Pricing and Gradual Plans

The brief calls for a platform that is "gradual with clients" and priced suitably. Interpreted as **tiered plans** that grow with the user, affordable for Algerian incomes.

### 15.1 Proposed plans (prices are placeholders — validate with market research)

| Plan | Who | Includes | Indicative price (DZD) |
|---|---|---|---|
| **Free** | Everyone | Limited daily lessons, placement test, basic review, limited AI (a few questions/day) | 0 |
| **Plus** | Individual learners | Unlimited lessons, speaking coach, full review, one track, offline packs | ~500–1,000 / month |
| **Pro** | Serious learners/professionals | Everything in Plus + all tracks, writing feedback, roleplay, interview simulator, certificate | ~1,500–2,500 / month |
| **Family** | Parents | Up to 4 profiles, parent dashboard | ~2,000–3,500 / month |
| **Student discount** | Students | Plus at a reduced price (proof of status) | -30% |
| **Institution** | Schools/companies/centers | Seats, teacher tools, reports, branding | Per-seat, volume discounts |
| **Partner/NGO** | Programs with social impact | Sponsored seats | Custom |

### 15.2 Principles
- A genuinely useful free tier (builds trust and word of mouth).
- Short passes (weekly/monthly) as well as annual plans for users with irregular income.
- Local payment: **CIB (SATIM)**, **Edahabia**, **BaridiMob**, possibly mobile top-up billing, plus international cards for the diaspora. *(Check current availability and integration requirements with the payment providers.)*
- Pay-in-cash vouchers/scratch cards sold in shops for those without cards.
- Transparent pricing; easy cancellation; no dark patterns.
- Corporate packages for companies that want to train staff.

### 15.3 Revenue streams
1. Individual subscriptions
2. Institutional licenses
3. Corporate training packages
4. Certificate/exam fees (via partners)
5. Sponsored tracks (companies sponsor a track, e.g., for tourism or energy) — **clearly labeled**, never in children's mode
6. Grants/partnerships (education, digital inclusion programs)

---

## 16. Certification and Recognition

### 16.1 Clarifying "accreditation" (الاعتماد)
The brief says that after obtaining accreditation, the competent authorities must be contacted so the certificate is recognized as proof of level. There are two separate things to pursue:

1. **Operating approval (platform/training provider):** whatever registration, authorization, or declaration is required in Algeria to operate an educational/training service. *Confirm requirements with a lawyer and the relevant ministry/authority.*
2. **Certificate recognition (level proof):** getting employers, schools, universities, or authorities to accept the certificate.

> **Important:** Recognition is not automatic. The platform should never advertise a certificate as "officially recognized" until written recognition exists. Use accurate wording: "Certificate of completion" or "Platform-verified level" until then.

### 16.2 Three-level certificate strategy

| Level | Certificate | Proctoring | Recognition path |
|---|---|---|---|
| 1 | **Completion certificate** | None | Self-recognized; helps motivation and CVs |
| 2 | **Verified level certificate** (CEFR-aligned) | Online proctoring + teacher review | Seek acceptance from employers, training centers, and universities through agreements |
| 3 | **Official/partner exam** | Exam center | Prepare learners for and refer them to established exams (e.g., Cambridge, IELTS, TOEFL, etc.) or to institutions that issue recognized certificates through partnership |

### 16.3 Recognition roadmap
1. Publish a transparent **assessment framework** mapped to CEFR.
2. Run a **pilot** with partner schools/universities; collect validity data (compare platform results with an established exam).
3. Prepare a **recognition dossier**: methodology, item bank security, teacher qualifications, proctoring rules, sample results, privacy compliance.
4. Contact the competent bodies (education/higher education/vocational training authorities, universities, employer federations, chambers of commerce) with the dossier.
5. Negotiate recognition scope (e.g., "accepted for internal training placement", "accepted for hiring screening").
6. Offer a **verification portal** (enter a code → confirms authenticity).

### 16.4 Certificate security
- Unique ID + QR code + online verification
- Digital signature
- Anti-cheating: randomized items, item banks, proctoring options, identity verification (for Level 2+)

---

## 17. Partnerships

### 17.1 Inside Algeria

| Partner type | Value |
|---|---|
| Schools, universities, vocational training centers (CFPA) | Distribution, validation, pilots |
| Language centers | Blended learning, co-branded courses |
| Teachers' associations | Content quality, trust |
| Companies (tourism, energy, telecom, banks, call centers) | Corporate training, sponsored tracks |
| Chambers of commerce / industry | Reach to tradespeople and exporters |
| Telecom operators | Zero-rating or discounted data, billing |
| Start-up incubators and digital-economy programs | Funding, mentorship |
| NGOs and youth organizations | Access for underserved communities |
| Media | Awareness |

### 17.2 Outside Algeria

| Partner type | Value |
|---|---|
| Exam bodies / English-language institutions | Test prep and recognition |
| Universities abroad | Pathways for students |
| EdTech companies | Content licensing, technology |
| Diaspora organizations | Users and content (cultural bridge) |
| International development/education programs | Funding and credibility |
| Content publishers | Licensed graded readers and audio |

### 17.3 Partnership models
- Content licensing
- White-label / co-branded portals
- Revenue share
- Seat licenses
- Sponsored learner programs
- Research collaborations (learning outcomes)

### 17.4 Partnership readiness kit
A short deck, product demo, pilot proposal, data-protection summary, pricing sheet, and a sample impact report.

---

## 18. Technical Architecture

### 18.1 High-level view

```
Clients (PWA / Android / Web)
        │
   API Gateway + Auth
        │
 ┌──────┼───────────────────────────────────────────┐
 │ Learning Service   │ User/Org Service │ Billing   │
 │ Content Service    │ Notification     │ Analytics │
 │ AI Orchestrator ───┼─► LLM provider(s)            │
 │   ├─ RAG (verified knowledge base / vector store) │
 │   ├─ Speech-to-text / pronunciation scoring       │
 │   ├─ Text-to-speech                               │
 │   └─ Safety filters / moderation                  │
 └───────────────────────────────────────────────────┘
        │
  Database (relational) + Object storage (media) + Cache + Search
```

### 18.2 Suggested stack (flexible)
- **Frontend:** React/Next.js or similar, PWA, RTL-first design system
- **Mobile:** PWA first; Android app (React Native / Flutter) in V1
- **Backend:** Node.js/TypeScript or Python (FastAPI) modular services
- **Database:** PostgreSQL; Redis for cache; object storage for audio/images
- **Search:** Postgres full-text or a search engine for the content library
- **AI:** Managed LLM API(s), vector store for retrieval, managed speech services; abstraction layer to swap providers
- **Analytics:** Event pipeline (privacy-respecting)
- **Infrastructure:** Cloud with CDN; consider data-residency options and latency for Algeria
- **Observability:** Logging, tracing, error tracking, cost monitoring for AI calls

### 18.3 AI architecture notes
- **Prompt templates** versioned and tested with evaluation sets (hundreds of Q&A pairs by level).
- **RAG first:** retrieve lesson/reference snippets; generate answers only from retrieved context for grammar claims.
- **Guardrails:** age-based safety profile, topic limits, profanity/PII filters, output length limits.
- **Cost control:** caching of common answers, smaller models for simple tasks, daily quotas by plan.
- **Evaluation:** regular tests for correctness, level-appropriateness, and Arabic/French explanation quality.
- **Fallback:** if AI service is down, show the static lesson help and queue the question.

### 18.4 Data flow for speaking practice
1. Learner records audio (client)
2. Audio uploaded securely (short-lived)
3. Speech service → transcript + pronunciation signals
4. AI orchestrator → feedback in support language
5. Result stored (scores); audio deleted by default unless the learner opts in

---

## 19. Non-Functional Requirements

| Category | Requirement |
|---|---|
| **Speed** | First lesson interactive in under 3 seconds on a typical 3G/4G connection; lesson payloads small (compressed audio, WebP images) |
| **Low bandwidth** | "Lite mode" (text-first, low-res images), downloadable lesson packs |
| **Offline** | Core lessons and review available offline; sync later |
| **Device support** | Low-to-mid Android phones, older browsers; responsive down to small screens |
| **RTL/Bilingual** | Full RTL Arabic support, mixed LTR English inside Arabic text, correct punctuation and numerals |
| **Accessibility** | WCAG-aligned: contrast, captions, adjustable text, screen-reader labels, dyslexia-friendly font option |
| **Reliability** | Target 99.5%+ uptime; graceful degradation for AI features |
| **Scalability** | Handle spikes (BAC season, exam periods, Ramadan evenings) |
| **Security** | Encryption in transit and at rest, secure auth, rate limiting, regular security testing |
| **Privacy** | Data minimization, consent management, retention limits |
| **Localization** | Date/time, currency (DZD), local holidays, wilaya selector |
| **Maintainability** | Modular code, automated tests, CI/CD, documentation |
| **Cost** | Monitor cost per active user; AI cost caps |

---

## 20. Legal, Privacy and Safety

> This section is a planning checklist, not legal advice. Consult a qualified Algerian lawyer.

1. **Personal data protection:** Algeria has a personal data protection law (Law 18-07 of 2018, with an associated national authority). Verify current obligations (declarations/authorizations, consent, data transfer rules, retention) before launch, especially because the platform processes minors' data and voice recordings.
2. **Children:** parental consent, minimal data, no behavioral advertising, strict AI safe mode, no public chat.
3. **Voice data:** explicit opt-in for storage; short retention; clear deletion.
4. **Cross-border processing:** if AI/speech providers are outside Algeria, document transfers and obtain consent where required.
5. **Intellectual property:** licenses for all text, audio, images, music; clear authorship terms for content authors; trademark/domain check for "I Love English".
6. **Consumer protection:** clear terms, refund policy, transparent billing.
7. **Claims:** do not advertise accreditation or recognition without proof.
8. **Moderation and safety:** report buttons, response-time targets, escalation process.
9. **Terms of use and privacy policy:** available in Arabic, French, and English.
10. **Accessibility and inclusion:** do not exclude users by device or income.

---

## 21. Roadmap

| Phase | Duration (indicative) | Goals |
|---|---|---|
| **Phase 0: Discovery** | 4–6 weeks | User interviews (learners, teachers, tradespeople), competitor review, trademark/legal check, content strategy, wireframes |
| **Phase 1: MVP** | 3–4 months | Core lesson player, placement test, A1–B1 content, 3 tracks, AI tutor (RAG), speaking basics, learner/parent/teacher/admin/content dashboards, payments, PWA |
| **Phase 2: Pilot** | 2–3 months | 3–5 partner schools/centers, 500–2,000 learners, validity data, content fixes, pricing tests |
| **Phase 3: V1 Launch** | 3 months | Android app, roleplay, writing feedback, institution dashboard, more tracks, certificates of completion, marketing |
| **Phase 4: Recognition and growth** | 6–12 months | Recognition dossier, proctored level exams, partnerships in/out of Algeria, B2/C1 content |
| **Phase 5: Expansion** | Ongoing | Camera learning, interview simulator, portfolios, regional expansion (Maghreb) |

---

## 22. KPIs and Success Metrics

| Category | Metric | Initial target (example) |
|---|---|---|
| Activation | Users who complete the first lesson | > 60% of sign-ups |
| Engagement | Weekly active learners / registered | > 30% |
| Retention | Day-30 retention | > 20% |
| Learning outcome | Average CEFR sub-level improvement after 3 months of regular use | Measurable, validated via pilot |
| Speaking | Learners completing ≥ 3 speaking tasks/week | > 40% of active users |
| Content | Lessons reviewed and approved before publishing | 100% |
| AI quality | Explanations rated helpful | > 85% |
| AI safety | Incidents per 10,000 interactions | Near zero; all reviewed |
| Revenue | Free-to-paid conversion | 3–7% |
| Institutions | Pilot-to-contract conversion | > 30% |
| Satisfaction | NPS | > 40 |
| Performance | Lesson load time (p75) | < 3 s |
| Support | First-response time | < 24 h |

---

## 23. Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| AI gives incorrect grammar/explanations | Loss of trust | RAG with verified sources, citations, review queue, feedback loop |
| Certificate not recognized | Reputation and legal risk | Honest wording, partner exams, staged recognition plan |
| Low willingness to pay | Weak revenue | Free tier, small passes, voucher sales, B2B/B2G revenue |
| Payment friction | Lost conversions | Multiple local payment options, cash vouchers |
| Poor connectivity | Low usage | Lite mode, offline packs, compressed media |
| Content production bottleneck | Slow growth | Authors' network, AI-assisted drafts with review, templates |
| Child safety incident | Severe | Safe mode, no public chat, moderation, parent controls |
| Data/privacy non-compliance | Legal | Early legal review, minimization, consent records |
| Competition from global apps | Market share | Local context, professional tracks, local partnerships and pricing |
| Scope creep | Delays | Strict MVP boundary (Section 14) |
| AI cost overrun | Margin loss | Quotas, caching, model tiering |
| Cultural/linguistic insensitivity | Backlash | Cultural review step, diverse reviewers |
| Dependency on one AI vendor | Outage/price risk | Provider abstraction layer |

---

## 24. Algeria-Specific Feature Catalogue

This section turns the brief's promise — *"a platform with examples from the Algerian reality, for all categories, including craftspeople and professionals, at a suitable price"* — into concrete, buildable features. Each feature has an ID, a user story, how it works, and a priority.

**Priority legend:** **P0** = MVP must-have · **P1** = V1 · **P2** = V2+ · Items marked ⚠ need verification with official sources, providers, or partners before commitment.

### 24.1 Feature map (overview)

| Group | Features |
|---|---|
| **A. School and exams** | BAC/BEM prep by stream, curriculum mapping, school calendar mode, teacher toolkit for Algerian classes |
| **B. Language bridge** | Arabic/French/Tamazight/Darija support layer, interference library, Algerian-accent speech tuning |
| **C. Access and cost** | Low-data mode, offline packs, operator partnerships, WhatsApp/SMS micro-lessons, vouchers, local payments, community learning points |
| **D. Work and trades** | Trade tracks, export/artisan English, tourism guide track, energy/industry track, freelance kit, call-center track, startup track |
| **E. Culture and life** | Ramadan mode, football English, heritage storytelling, regional content (wilaya packs), government-services English |
| **F. Mobility** | Study-abroad, scholarships, visa/interview, diaspora bridging |
| **G. Community and trust** | Wilaya ambassadors, youth-house clubs, women-friendly spaces, verified certificates |
| **H. Inclusion** | Accessibility, seniors, learners with limited literacy, rural audio-first |

---

### 24.2 Group A — School and exams

#### F-ALG-001 · BEM and BAC English Prep by Stream (P0)
- **User story:** As a lycée student, I want practice that looks like my official English exam, adapted to my stream, so I feel ready on exam day.
- **How it works:**
  - Streams supported (⚠ confirm current official list/coefficients): Sciences expérimentales, Mathématiques, Mathématiques-technique, Gestion et économie, Lettres et philosophie, Langues étrangères.
  - Each stream has a profile: typical exam themes, weight of English, expected level, recommended weekly plan.
  - Practice sets follow the **structure** of the official exam (reading comprehension, mastery of language, written expression) using **original** questions written by authors (never copy official exam papers without rights).
  - A **timed exam simulator** with automatic marking for objective parts and rubric-based AI feedback for written expression, with teacher review.
  - **Written-expression coach:** guides the student from outline → draft → improved version, with typical errors by level.
  - **Exam countdown** and a personalized revision calendar.
- **Output:** "Exam readiness" score per section and a gap list.
- **Metrics:** simulator completion, score improvement, teacher adoption.

#### F-ALG-002 · Curriculum Mapping (P0 for lycée/CEM, P1 for primary)
- **User story:** As a teacher, I want to see which platform lessons match my textbook unit.
- **How it works:** every lesson carries curriculum tags (level, year, unit/theme, textbook-aligned skills) ⚠ built with a pedagogical advisor from the official programs. Teachers filter "Year 2 Secondary – Unit: Ethics in Business" (example) and receive linked lessons and extra practice.
- **Note:** English entered the primary curriculum recently (⚠ verify grade and rollout); a "Primary Starter" path aligned with it is a high-value gap to fill.

#### F-ALG-003 · School Calendar Mode (P1)
- **User story:** As a student, I want the platform to adapt around exams and holidays.
- **How it works:** the app knows exam periods, mid-term breaks, and summer holidays (calendar loaded per academic year ⚠). It shifts plans: lighter before exams in non-English subjects, "summer boost" programs, "back-to-school diagnostics" in September.

#### F-ALG-004 · Teacher Toolkit for Large Classes (P1)
- **User story:** As a teacher with 35–45 pupils, I need low-effort ways to give everyone speaking practice.
- **How it works:**
  - **Group rotation planner:** splits the class into small groups and suggests speaking tasks.
  - **One-device classroom mode:** the teacher projects a lesson; pupils respond on paper or by a shared answer code (works without all students having phones).
  - **Printable worksheets** (PDF) generated from lessons — useful when connectivity is poor.
  - **Quick oral assessment:** the teacher records short samples; AI helps score in batch.

---

### 24.3 Group B — Language bridge

#### F-ALG-010 · Support-Language Switch: Arabic / French / Tamazight / Darija hints (P0 for Arabic and French, P1 for Tamazight, P2 for deeper Darija)
- **User story:** As a learner, I understand grammar explanations in the language I think in.
- **How it works:**
  - Explanations toggle between Standard Arabic and French; optional Darija-friendly "plain talk" hints (reviewed by linguists).
  - **Tamazight support (P1):** UI and key explanations with Tifinagh/Latin script options ⚠ coordinate with Tamazight language specialists for quality and variety (Kabyle, Chaoui, Mozabite, Tuareg varieties have differences).
  - Never machine-translate without human review.

#### F-ALG-011 · Interference Library (P0)
- **User story:** As a learner, I want to know why I keep making this mistake.
- **How it works:** a curated database of predictable errors for speakers of Arabic/French/Tamazight, e.g.:
  - French → English: *actually/actuellement*, *library/librairie*, *I am agree*, *I have 20 years*.
  - Arabic → English: missing *be* in present sentences, article usage, /p/–/b/ and /v/–/f/ confusion, word order in questions.
  - The AI tutor and mistake-memory system link errors to library entries with short drills.

#### F-ALG-012 · Algerian-Accent-Friendly Speech Coach (P1)
- **User story:** As a speaker with a local accent, I don't want to be "marked wrong" when I'm perfectly understandable.
- **How it works:**
  - The coach scores **intelligibility first**, accent second.
  - Test and tune speech recognition with a sample of Algerian speakers; track word-error rates by region and gender; fix biases.
  - Local names and place names (Boumerdès, Tlemcen, Ghardaïa, Tamanrasset) handled in transcripts.
  - Feedback highlights the 3 most impactful sounds to fix, not every deviation.

#### F-ALG-013 · Code-Switching Helper (P2)
- **User story:** As a learner, I mix Arabic/French words while speaking English; I want help.
- **How it works:** the speaking coach detects switched words and offers the English equivalent without penalizing the whole answer. Used as a learning moment ("You said *'tomobile'*; the word is *'car'*") — tone encouraging.

---

### 24.4 Group C — Access and cost

#### F-ALG-020 · Low-Data Mode and Data Meter (P0)
- **User story:** As a learner on a prepaid data plan, I want to know and control how much data I use.
- **How it works:**
  - "Lite mode": no video, compressed audio, lower-res images, text-first.
  - **Data meter** shows MB used today/this week.
  - Auto-download on Wi-Fi only (default), manual "Download pack" for lessons.
  - Typical lesson payload target: **< 300 KB** in Lite mode (⚠ benchmark and adjust).

#### F-ALG-021 · Offline Packs (P1, with P0 partial: review cards offline)
- **User story:** As a learner traveling or in a weak-coverage area, I can keep learning.
- **How it works:** download by unit/track; the app syncs progress when online; speaking tasks can be recorded offline and scored later.

#### F-ALG-022 · Mobile Operator Partnerships (P1) ⚠
- **User story:** As a user, I can learn without worrying about data costs.
- **How it works:** negotiate with Algerian mobile operators (e.g., Djezzy, Mobilis, Ooredoo) for **zero-rated access** to the Lite version, bundle offers, or billing through phone credit. Subject to operator agreements and regulation.

#### F-ALG-023 · WhatsApp and SMS Micro-Lessons (P1)
- **User story:** As a worker with a basic phone/limited data, I want a short English tip each day.
- **How it works:**
  - Daily **"1 word + 1 phrase + 1 audio"** by WhatsApp (via business API ⚠ terms/cost) or SMS for text-only tips.
  - Reply with an answer for instant feedback (simple keyword checks, AI-backed for WhatsApp).
  - Opt-in only; easy STOP command; no marketing mixed in.
- **Why it matters in Algeria:** WhatsApp/Facebook/Messenger are widely used; this reduces friction for people who will not install a new app.

#### F-ALG-024 · Local Payment Methods (P0 for at least one; P1 for the full set) ⚠
- **User story:** As a user without an international card, I can still subscribe.
- **How it works:**
  - **CIB (Interbank card via SATIM)** and **Edahabia (Algérie Poste)** for online payment.
  - **BaridiMob** payments/transfer flows where supported.
  - **Prepaid vouchers** sold by resellers (see F-ALG-025).
  - **Manual payment confirmation** (bank/CCP transfer with receipt upload) for institutions.
  - International cards/PayPal-like options for the diaspora where legal and available.
  - Prices shown in **DZD**; invoices in Arabic/French.
- **Integration warning:** payment integration requires merchant approvals and compliance; start the process early.

#### F-ALG-025 · Voucher Network (P1)
- **User story:** As someone without online payment, I can buy access at a shop.
- **How it works:** weekly/monthly/term vouchers (scratch code or printed code) sold via Resellers (roles defined in 11.3.23): libraries, stationery shops, phone-credit shops, cyber cafés. Redemption in-app by code. Anti-fraud rules per 11.8.5.

#### F-ALG-026 · Community Learning Points (P1)
- **User story:** As a learner without a smartphone or good internet, I can learn at a local center.
- **How it works:** partnership with youth centers/houses (Maisons de jeunes), libraries, cultural centers, universities' language labs, and cyber cafés offering **free or discounted sessions** with institution licenses; kiosk/shared-device mode (fast switch between learners with PIN; privacy wipe after session).

#### F-ALG-027 · Student Plans and Family Plans (P0)
- **User story:** As a student/parent, I get a fair price.
- **How it works:** student discount verification (student card, school certificate, or institutional email); family bundles; sibling discounts; "pay-what-you-can" scholarship seats funded by sponsors (see F-ALG-054).

---

### 24.5 Group D — Work and trades

#### F-ALG-030 · Trade English Tracks with Algerian Workshops and Markets (P0 for first 3, P1 for rest)
- **User story:** As a mechanic/electrician/plumber/cook/tailor, I learn exactly the words I use at work.
- **How it works:** each track (see Section 8) is built with **real workplace content**:
  - Tools, parts, materials, measurements (metric), safety signs.
  - Supplier/client scripts: ask price, availability, delivery, warranty; negotiate politely.
  - **Audio-first and picture-first** lessons; minimal reading.
  - A **"My Shop Glossary"** where the learner adds their own words (photo + voice) and the AI generates English terms and examples.
  - Track completion badge shown in the digital portfolio.

#### F-ALG-031 · Export and Artisan English (P1) ⚠
- **User story:** As a craftsperson or producer, I want to sell to foreign buyers.
- **How it works:** a track covering product descriptions, price quotes, shipping terms, customs phrases, and email/WhatsApp scripts, with content examples relevant to Algerian products — **dates (e.g., Deglet Nour), olive oil, Kabyle jewelry and pottery, Ghardaïa carpets, leather goods, copper craft, honey, textiles**. Includes templates: *product page*, *catalog PDF*, *email to buyer*, *negotiation roleplay*. Link to export-support bodies as an information list (⚠ verify current agencies and programs).

#### F-ALG-032 · Tourism Guide and Hospitality Track (P0)
- **User story:** As a guide/hotel/restaurant worker, I can welcome foreign visitors confidently.
- **How it works:**
  - Scripts for heritage sites (Casbah of Algiers, Timgad, Djémila, Tipaza, Tassili n'Ajjer, Ghardaïa/M'zab, Constantine bridges, Tlemcen).
  - Storytelling lessons: "explain this site in 2 minutes" with AI role-play as a tourist.
  - Safety and logistics English: desert trips, transport, tickets, emergencies.
  - **Local guide portfolio**: a shareable page with the learner's speaking samples to attract clients.
- **Notes:** content co-developed with tourism professionals; accuracy of historical facts reviewed.

#### F-ALG-033 · Energy and Industry English (P1)
- **User story:** As a technician or engineer in oil/gas, mining, or industrial plants, I need technical English.
- **How it works:** HSE (health, safety, environment) vocabulary, equipment, procedures, reports, meeting English; audio from authentic-style dialogues; safety-critical phrases flagged and drilled with extra accuracy checks.

#### F-ALG-034 · Freelance and Remote Work Starter Kit (P1)
- **User story:** As a developer/designer/translator/online seller, I want to win international clients.
- **How it works:** profile writing, proposals, interviews, project communication, invoicing English, handling disputes; interview simulator; templates for emails and platform messages. A **"first client checklist"**. Payment and legal considerations for freelancers are provided only as an **information list with a disclaimer** (⚠ rules change; verify locally).

#### F-ALG-035 · Call-Center and Customer-Service Track (P1)
- **User story:** As a future agent in an outsourcing center, I need clear phone English.
- **How it works:** phone etiquette, active listening, de-escalation, spelling names/numbers, scripts. **Call simulation** with AI callers in different accents/moods; scoring on clarity, empathy, solution speed.

#### F-ALG-036 · Entrepreneur and Startup Track (P1) ⚠
- **User story:** As a founder, I can pitch and negotiate in English.
- **How it works:** pitch deck language, investor Q&A simulation, business plan vocabulary, grant/application English; **mentor-led demo days** with partner incubators (see Section 17).

#### F-ALG-037 · Healthcare English (P0)
- **User story:** As a nurse, pharmacist, or doctor, I need to read medical English and talk to international patients/colleagues.
- **How it works:** patient history taking, medication instructions, symptoms, reading abstracts, conference English; **explicit boundary:** the platform teaches language, not medical advice.

#### F-ALG-038 · Agriculture and Food Production (P2)
- **User story:** As a farmer or agro-food producer, I want to understand equipment manuals and trade terms.
- **How it works:** crops, irrigation, machinery, certification terms, packaging, selling to exporters; visual glossaries and audio.

#### F-ALG-039 · Government and Administrative English (P2)
- **User story:** As a student or professional, I need to fill forms or send official emails in English.
- **How it works:** CV, motivation letters, formal emails, job applications, forms; **document templates** with checkers (not legal documents).

---

### 24.6 Group E — Culture and daily life

#### F-ALG-040 · Ramadan Mode (P1)
- **User story:** As a learner during Ramadan, I want a schedule that respects my energy and routine.
- **How it works:**
  - Shifts reminder times (after Iftar / before Suhoor optional).
  - Shorter lessons (5 minutes), audio-first for evening relaxing.
  - Themed content: hospitality, family, food, charity, gratitude, Eid greetings in English.
  - **Ramadan challenge** (30 micro-missions) with a badge; no guilt-based streak pressure.
- **Same concept** can be extended to other seasons: summer vacation, exam season, Mawlid, Yennayer, Independence Day, Eid.

#### F-ALG-041 · Football English: "Fennecs Fan Zone" (P1)
- **User story:** As a football fan, I enjoy learning with something I love.
- **How it works:** vocabulary and listening based on match reports, commentary phrases, interviews, transfer news (original content, no copyrighted footage/lyrics), predictions in English, fan chat prompts (moderated). The platform mascot **Fennec** ties in with the national team's nickname.
- ⚠ Do not use official logos, trademarks, or footage without licenses.

#### F-ALG-042 · Wilaya Content Packs (P1, expands over time)
- **User story:** As a learner in Béchar or Annaba, I see my own region in lessons.
- **How it works:** each wilaya pack includes: landmarks, local food, crafts, transport, local history, notable people, regional events, a short audio tour. Authors recruited locally; users can **suggest local content** (reviewed before publishing). ⚠ Check the current administrative list of wilayas when building the selector.
- **Benefit:** strong emotional connection and shareable content ("Describe your town in English").

#### F-ALG-043 · Heritage Storytelling Lab (P2)
- **User story:** As a young person, I can share my culture in English with the world.
- **How it works:** guided writing/speaking tasks: tell a family recipe, a local legend, a festival; publish to a moderated "Stories of Algeria" showcase; potential partnership with cultural institutions. Respect for cultural diversity (Arab, Amazigh, Saharan, Mediterranean heritage).

#### F-ALG-044 · Everyday Algeria Scenarios Library (P0)
- **User story:** As a learner, I practice real situations.
- **How it works:** at least 100 launch scenarios: bakery, taxi/bus/tram, tramway tickets, pharmacy, post office, bank, ATM, phone shop, market bargaining, barber/hairdresser, repair shop, wedding invitation, family visit, university registration, job interview, airport, hotel check-in. Each scenario has audio, roleplay, and cultural notes about politeness.

#### F-ALG-045 · "Explain It to a Foreigner" Missions (P1)
- **User story:** As a learner, I practice explaining my culture.
- **How it works:** missions like "Explain couscous", "Describe Eid to a friend", "Guide a tourist from the airport to your city". AI plays a curious foreigner; feedback on clarity and politeness.

---

### 24.7 Group F — Mobility and opportunities

#### F-ALG-050 · Study-Abroad and Scholarship English (P1) ⚠
- **User story:** As a student, I want to apply for scholarships/universities.
- **How it works:** statement of purpose writing coach, CV/resume, recommendation letter requests, interview simulator, test-prep (IELTS/TOEFL-style practice originals, not official materials), checklist of deadlines. Informational list of well-known scholarship programs (⚠ must be checked for current availability and Algerian eligibility).

#### F-ALG-051 · Visa and Travel English (P1)
- **User story:** As a traveler, I can handle airports, immigration, hotels, emergencies.
- **How it works:** scenario drills (passport control, embassy interview basics, hotel complaints, getting help). Not legal/visa advice; language only.

#### F-ALG-052 · Diaspora Bridge (P2)
- **User story:** As an Algerian abroad, I want English for work and school while keeping a link to my roots.
- **How it works:** diaspora plan with international payments, content for returnees, mentors from the diaspora (verified volunteers) offering career talks.

#### F-ALG-053 · Job Board Skill Signals (P2)
- **User story:** As a job seeker, my English level is visible to employers.
- **How it works:** optional public profile with verified level, track badges, speaking sample; integration with partner job boards (⚠ partnerships). Employers can verify certificates via code.

#### F-ALG-054 · Scholarship Seats and Sponsored Learning (P1)
- **User story:** As a learner who cannot pay, I can still access learning.
- **How it works:** sponsors fund seats; applicants provide short need statements; seats are allocated by transparent criteria; sponsors see anonymized impact reports. Aligned with "price is suitable" in the brief.

---

### 24.8 Group G — Community and trust

#### F-ALG-060 · Wilaya Ambassador Program (P1)
- Roles defined in 11.3.22. Toolkit: flyers (AR/FR), quiz night kit, "Speak English Cafe" guide, event registration, certificates for volunteers.

#### F-ALG-061 · English Clubs in Youth Centers and Universities (P1)
- **How it works:** a **club-in-a-box**: weekly plan, printed materials, conversation cards, a moderator guide; clubs register on the platform and report attendance; best clubs featured monthly.

#### F-ALG-062 · Women-Friendly and Family-Friendly Options (P1)
- **User story:** As a woman or a family, I want a comfortable and safe learning environment.
- **How it works:** optional **women-only study rooms** and women mentors; the ability to hide profile photos/voice from public areas; moderated spaces with clear conduct rules; flexible hours for home-based learners. No gender-stereotyped content.

#### F-ALG-063 · Verified Certificates and Public Verification Page (P1)
- See Section 16. The verification page works in Arabic/French/English and shows: name, level, date, assessment type (completion / verified / partner exam), and recognition status.

#### F-ALG-064 · Teacher Communities of Practice (P2)
- **How it works:** moderated space for Algerian English teachers to share lesson plans, discuss exam trends, and co-create content; recognition badges; pathway to become Content Authors.

---

### 24.9 Group H — Inclusion and accessibility

#### F-ALG-070 · Audio-First and Picture-First Mode (P0)
- **User story:** As someone with low literacy or a tiring workday, I can learn mainly by listening and tapping pictures.
- **How it works:** every Career-track lesson can run with minimal text; voice instructions in Arabic/French; icon-based navigation.

#### F-ALG-071 · Large-Text, High-Contrast, Dyslexia-Friendly Options (P0)
- Adjustable font sizes, dyslexia-friendly fonts, line spacing, color themes; screen-reader labels.

#### F-ALG-072 · Deaf and Hard-of-Hearing Support (P2)
- Full captions/transcripts; visual pronunciation guides; text-based speaking alternatives (writing tasks replacing speaking tasks, with equivalent credit). ⚠ Consult accessibility experts and deaf community representatives for sign-language-related content before promising it.

#### F-ALG-073 · Senior Mode (P1)
- Simple home screen, big buttons, slower audio, fewer gamified elements, reminders configurable by a family member (with consent).

#### F-ALG-074 · Rural and Remote Learning Kit (P2)
- **How it works:** weekly "audio magazine" downloadable as MP3/podcast, printable booklets, SMS tips, and community-point access for areas with unreliable networks (including southern regions).

---

### 24.10 Algerian calendar and seasonal strategy

| Period | Opportunity | Platform actions |
|---|---|---|
| **September (rentrée)** | School restart | Diagnostics, class setup tools, teacher onboarding webinars, parent campaign |
| **Autumn terms** | Steady study | Missions, club launches |
| **BEM/BAC preparation (spring–early summer)** | Highest student demand | Exam simulator, intensive modes, revision camps, extended AI quotas for Pro students |
| **Exam days** | Stress | Calm mode, short confidence-building lessons, no streak pressure |
| **Summer holidays** | Free time, tourism season | "Summer Boost" challenge, travel/tourism English, kids' story mode, ambassador events |
| **Ramadan** | Changed routines | Ramadan Mode (F-ALG-040) |
| **Eid, Yennayer, 5 July, 1 November** | Cultural moments | Themed missions, greeting phrases, storytelling |
| **Tourism season** | Guides and hospitality demand | Tourism track promotions, certificates of readiness |
| **Football events** | National excitement | Fennecs Fan Zone campaigns (⚠ licensing-safe) |

> Dates of exams and holidays vary by year; always import from official announcements (⚠) rather than hard-coding.

---

### 24.11 Data additions for Algerian features (schema extension)

```json
{
  "wilaya": {"id": "dz_31", "name": {"ar": "وهران", "fr": "Oran", "en": "Oran"}, "region": "north-west"},
  "exam_profile": {
    "exam": "BAC",
    "stream": "sciences_experimentales",
    "year": 2027,
    "target_score_english": 14,
    "exam_date_source": "official_announcement",
    "readiness": {"reading": 0.66, "language_mastery": 0.58, "written_expression": 0.44}
  },
  "interference_entry": {
    "id": "int_fr_actually_001",
    "l1": "fr",
    "pattern": "actually used to mean 'currently'",
    "english_fix": "currently / at the moment",
    "example_wrong": "Actually, I work in Oran.",
    "example_right": "Currently, I work in Oran.",
    "drill_ids": ["drl_9001", "drl_9002"]
  },
  "voucher": {
    "serial": "ILE-2026-000451",
    "code_hash": "sha256:...",
    "plan": "plus_monthly",
    "price_dzd": 700,
    "reseller_id": "rsl_17",
    "status": "unused",
    "expires_at": "2027-06-30",
    "redeemed_by": null
  },
  "reseller": {
    "id": "rsl_17",
    "business_name": "Librairie Example",
    "wilaya": "dz_09",
    "commission_pct": 15,
    "stock": 100,
    "kyc_status": "verified"
  },
  "community_point": {
    "id": "cp_44",
    "type": "youth_house",
    "wilaya": "dz_16",
    "kiosk_mode": true,
    "sessions_per_week": 12,
    "license_org_id": "org_456"
  },
  "wilaya_pack": {
    "id": "wp_dz_30",
    "wilaya": "dz_30",
    "lessons": ["lsn_wp30_001", "lsn_wp30_002"],
    "authors": ["usr_auth_88"],
    "audio_tour": "media/tour_ouargla.mp3",
    "status": "published"
  },
  "cultural_season": {"id": "ramadan_2027", "type": "ramadan", "start": "official_announcement", "mode_config": {"lesson_length_min": 5, "reminder_after_iftar": true}}
}
```

---

## 25. Feature Traceability and Updated Priority Matrix

### 25.1 Brief-to-feature traceability

| Original brief point | Core features that satisfy it |
|---|---|
| Fast, accurate, effective platform | Low-data mode, adaptive placement, spaced repetition, review workflow, RAG-grounded AI (Sections 9, 18, 19; F-ALG-020) |
| For all categories; user chooses a learning mode | 8 learning modes (Section 5); Senior mode; Audio-first mode; Kiosk mode |
| Respects age stage | Age-stage programs (Section 6); child/teen/parent roles (11.3.3–11.3.5) |
| Examples from the Algerian reality | Everyday Algeria scenarios (F-ALG-044), wilaya packs (F-ALG-042), interference library (F-ALG-011), cultural seasons (F-ALG-040) |
| Craftspeople and professionals | Trade tracks (F-ALG-030), export/artisan English (F-ALG-031), tourism, energy, call center, healthcare, freelance, startup tracks |
| AI-powered, relying on references | AI features and verified knowledge base (Section 9); AI Quality Auditor role (11.3.16) |
| Gradual with clients, suitable price | Plans (Section 15), vouchers (F-ALG-025), student/family plans (F-ALG-027), sponsored seats (F-ALG-054), institution/HR roles |
| Recognition after accreditation | Certificate strategy (Section 16), verification page (F-ALG-063), certificate workflow (11.8.7) |
| Partnerships inside and outside | Section 17; operator deals (F-ALG-022); community points (F-ALG-026); diaspora (F-ALG-052) |
| Green/blue; "I Love English" | Brand (Section 3); Fennec mascot; football campaign link |

### 25.2 Updated priority matrix for new features

| Priority | Features |
|---|---|
| **P0 (MVP)** | BEM/BAC prep (F-ALG-001), curriculum mapping for lycée/CEM (F-ALG-002), Arabic/French support layer (F-ALG-010), interference library (F-ALG-011), low-data mode (F-ALG-020), at least one local payment method (F-ALG-024), student/family plans (F-ALG-027), tourism track (F-ALG-032), healthcare track (F-ALG-037), 3 trade tracks (F-ALG-030), everyday Algeria scenarios (F-ALG-044), audio-first mode (F-ALG-070), accessibility basics (F-ALG-071) |
| **P1 (V1)** | School calendar mode, teacher toolkit, Tamazight support, accent-friendly speech coach, offline packs, operator partnerships, WhatsApp/SMS lessons, voucher network, community learning points, export/artisan English, energy/industry, freelance kit, call-center, startup track, Ramadan mode, football zone, wilaya packs, study-abroad, visa/travel, sponsored seats, ambassadors, English clubs, women-friendly spaces, verified certificate page, senior mode |
| **P2 (V2+)** | Code-switching helper, agriculture track, government/administrative English, heritage storytelling, diaspora bridge, job-board signals, teacher communities, deaf/hard-of-hearing support, rural kit |

### 25.3 What we deliberately do NOT add (to protect focus)

| Idea | Decision | Reason |
|---|---|---|
| Fully rewriting platform for Darija-only learning | Skip | Darija is a bridge, not the target; standardization and quality issues |
| Using unlicensed football footage, songs, or exam papers | Skip | Copyright risk; use original content |
| Public leaderboards for minors | Skip | Safety and pressure |
| Crypto/NFT incentives | Skip | Low value, high risk |
| Promising "official recognition" in marketing before agreements | Skip | Legal and reputational risk |
| Building a full ride-sharing/job marketplace | Skip | Out of mission; use partnerships/info lists |
| Fully automated grading of high-stakes exams (no humans) | Skip | Accuracy and fairness risk; keep human review |

### 25.4 Impact on the roadmap (adjustments to Section 21)

| Phase | Added Algerian deliverables |
|---|---|
| Phase 0 | Interviews in at least 5 wilayas (north, highlands, south); linguists' workshop; payment feasibility study; curriculum advisor engaged |
| Phase 1 (MVP) | P0 features above; first wilaya pilot pack (e.g., Oran + one other); Arabic/French quality review |
| Phase 2 (Pilot) | 3–5 schools + 1 youth center + 1 company; voucher test with 5 resellers; Ramadan/exam-season stress test if timing fits |
| Phase 3 (V1) | WhatsApp lessons, offline packs, operator talks, ambassadors in 5+ wilayas, export/artisan and freelance tracks |
| Phase 4 | Recognition dossier, verified certificates, Tamazight support expansion |
| Phase 5 | Diaspora, job-board signals, rural kit, Maghreb expansion |

---

## 26. Appendix

### 26.1 Sample lesson (A2, "At the café in Oran")

**Objective:** Order food and drinks politely and ask the price.

1. **Warm-up (30 sec):** Picture of a café in Oran. "What can you see?" (tap words)
2. **Listen (1 min):** Dialogue between Lina and a waiter. Questions: What does Lina order? How much is it?
3. **Key phrases (1 min):**
   - Can I have a coffee, please?
   - How much is it?
   - Here you are. / Thank you.
4. **Practice (2 min):** Drag words to complete the dialogue; prices in DZD.
5. **Speak (2 min):** Record: "Can I have a tea and a croissant, please? How much is it?" → AI feedback on clarity.
6. **Local tip (30 sec):** Polite forms; difference between "bill" and "check".
7. **Mission (optional):** Write a short WhatsApp message to a friend recommending your favorite café.
8. **Summary:** 3 things learned, 2 words to review tomorrow.

### 26.2 Sample AI roleplay prompt (design reference)

```
SYSTEM: You are "Waiter Samir", a friendly café waiter in Algiers.
Learner level: A2. Use short sentences and simple words.
Goal: help the learner order food/drinks and ask the price.
Rules:
- Stay in character; keep each reply under 25 words.
- If the learner makes a mistake, continue the conversation, then give
  ONE correction at the end in {support_language}.
- Never discuss topics outside the café scenario.
- Safety profile: {age_stage}. If child: use only pre-approved phrases.
- If unsure about a grammar rule, say so and link to the closest lesson.
```

### 26.3 Sample placement test blueprint
- 20–30 adaptive items
- Mix: vocabulary, grammar, short listening, short reading, one speaking sample (optional)
- Output: CEFR estimate with a confidence range + recommended starting unit
- Retake allowed after 14 days; the result is a **placement**, not a certificate

### 26.4 Sample weekly learner plan (Steady mode, A2)

| Day | Focus |
|---|---|
| Mon | New lesson + vocabulary |
| Tue | Listening Gym + review |
| Wed | New lesson + speaking task |
| Thu | Grammar drill (from mistake memory) |
| Fri | Mission (real-life task) |
| Sat | Reading + writing |
| Sun | Light review + weekly report |

### 26.5 Glossary
- **CEFR:** Common European Framework of Reference for Languages (A1–C2)
- **RAG:** Retrieval-Augmented Generation (AI answers grounded in retrieved reference text)
- **PWA:** Progressive Web App
- **Spaced repetition:** Reviewing items at increasing intervals to improve memory
- **Proctoring:** Supervised exam conditions (human or automated)
- **Support language:** The language used for explanations (Arabic/French/English)
- **Local context tag:** Metadata showing the Algerian setting of a lesson

### 26.6 Open questions to resolve next
1. Final color choice (green vs. blue) and logo design.
2. Final brand name and trademark/domain availability.
3. Exact meaning and legal path of "accreditation" in the Algerian context.
4. Which Algerian curriculum levels to map first (Primary, CEM, Lycée/BAC)?
5. First three professions for the MVP.
6. AI/speech vendors and data-residency requirements.
7. Payment providers and integration timeline.
8. Team: who are the lead pedagogue, content authors, and reviewers?
9. Funding model: bootstrapped, grant, or investor-backed?
10. Pilot partners (which schools/centers/companies to approach first).

---

**End of errit.md**
