# SimmuAI --- Speech, Listening & Oral Practice Platform

## Product vision, learning experience, AI architecture and NVIDIA-first implementation plan

**Document purpose:** Product and engineering blueprint for building
SimmuAI, a language-learning experience centered on listening,
pronunciation, speaking confidence, video-based practice, repetition,
and AI coaching.

**Product principle:** SimmuAI should not be a page that merely plays
audio and records a microphone. It should be a guided speaking gym:
learners watch, listen, understand, imitate, receive specific feedback,
repeat, and demonstrate improvement over time.

------------------------------------------------------------------------

# 1. Executive vision

SimmuAI is a speech-training environment for learners who want to
understand spoken language and speak it more clearly and confidently.
The core experience combines:

-   Short video and audio lessons.
-   Listening comprehension and sound discrimination.
-   Phrase-by-phrase imitation and shadowing.
-   Microphone recording and playback.
-   Pronunciation and fluency feedback.
-   Repeat-until-ready practice loops.
-   AI explanations, examples, and personalized exercises.
-   Progress tracking by sound, word, phrase, skill, and lesson.
-   Teacher- or curriculum-authored learning paths.

The platform should support multiple languages and levels, but the first
release should focus on one clearly defined language and a controlled
set of accents. The architecture should make adding languages possible
without pretending that every speech model performs equally well in
every language.

## 1.1 The central learning loop

1.  **Watch:** Learner sees a short video with captions and a target
    phrase.
2.  **Listen:** Learner hears the phrase at normal speed, then
    optionally slower.
3.  **Notice:** The interface highlights stress, syllables, linking,
    reductions, and difficult sounds.
4.  **Understand:** Learner checks meaning and context.
5.  **Imitate:** Learner records their own attempt.
6.  **Compare:** Learner listens to the reference and their recording.
7.  **Receive feedback:** AI identifies one or two actionable
    improvements.
8.  **Repeat:** Learner records again, focusing on the feedback.
9.  **Apply:** Learner uses the phrase in a new sentence or short
    role-play.
10. **Review:** The platform schedules a later review of difficult
    sounds and phrases.

The goal is improvement, not a single opaque pronunciation score.

------------------------------------------------------------------------

# 2. Product scope and learning modes

## 2.1 Main modes

### A. Sound Lab --- individual sounds

A focused phonetics practice area for vowels, consonants, consonant
clusters, syllables, and contrasts.

Examples for an English course: - /ɪ/ versus /iː/ as in *ship* and
*sheep*. - /θ/ versus /s/ as in *think* and *sink*. - /v/ versus /f/. -
Final consonants and consonant clusters. - Word stress and sentence
stress. - Connected speech, linking, weak forms, and reductions.

Each sound card should contain: - Sound symbol and a learner-friendly
explanation. - Mouth and tongue placement illustration or video. - Audio
model in a clear reference accent. - Slow and normal-speed examples. -
Minimal-pair listening test. - Word and sentence examples. -
Record-and-compare activity. - Common learner difficulties. - A short
mastery check.

### B. Listen & Understand

A listening course organized by level, topic, accent, and duration.

Content types: - Everyday conversations. - Short interviews. -
Announcements and instructions. - Stories and narratives. - Academic
listening. - Workplace and service encounters. - News-style
explanations. - Natural unscripted speech, clearly labeled by
difficulty.

Activities: - Listen once without captions. - Answer gist questions. -
Listen again for details. - Reveal transcript. - Tap a phrase to replay
it. - Identify a word or sound. - Complete a missing-word exercise. -
Summarize what was heard.

### C. Video Shadowing Studio

The signature SimmuAI experience.

The learner watches a short clip and repeats the speaker's words.
Provide: - Full video player. - Transcript synchronized with
timestamps. - Sentence or phrase segmentation. - Loop current phrase. -
Repeat at 0.75x, 0.85x, 1.0x, and optionally 1.1x. - Hide/show
captions. - Reference audio replay. - Record learner audio. - A/B
playback: reference, learner, reference, learner. - Waveform display. -
Optional waveform alignment. - Mark phrase as difficult. - AI feedback
and retry.

Do not force a learner to imitate an accent. The aim is intelligibility,
control, listening skill, and confidence.

### D. Speaking Coach

Open-ended or guided oral practice: - Daily speaking prompt. - Picture
description. - Personal response. - Retell a short story. - Explain a
process. - Role-play a real-world situation. - Interview practice. -
Opinion and argument practice. - Timed speaking challenge.

The AI should ask one question at a time, wait for the learner, and
respond with useful feedback rather than overwhelming them with
corrections.

### E. Dialogue & Role-play

Learners practice conversations with an AI partner: - At a shop. - At a
hotel. - In a classroom. - At a job interview. - At a restaurant. - At a
doctor's reception desk. - On a phone call. - In a meeting. - Meeting
someone for the first time.

The AI partner should have a defined role, goal, vocabulary range,
speaking speed, and difficulty. It should adapt to the learner's level.

### F. Pronunciation Clinic

A diagnostic and practice area for recurring pronunciation challenges: -
Sound inventory. - Minimal-pair performance. - Word stress. - Sentence
rhythm. - Intelligibility. - Difficult consonant clusters. - Ending
sounds. - Commonly confused words.

A diagnostic is a learning aid, not a clinical assessment or a
definitive judgment of a learner's accent.

------------------------------------------------------------------------

# 3. Information architecture and page structure

## 3.1 Main navigation

Recommended desktop navigation:

1.  Dashboard
2.  Sound Lab
3.  Listening
4.  Video Practice
5.  Speaking Coach
6.  Dialogues
7.  My Progress
8.  Vocabulary
9.  Courses
10. Settings

Mobile navigation should prioritize Home, Practice, Record, Progress,
and Profile. The microphone action should be easy to reach but must
never start recording without a clear user action.

## 3.2 The dedicated Sound Training page

Suggested URL: `/practice/sound-lab`

### Page header

-   Title: Train Your Ear. Strengthen Your Voice.
-   Short description explaining the practice loop.
-   Current learning level.
-   Weekly practice goal.
-   Continue button for the next recommended activity.

### Section 1 --- Your sound journey

Display a learning path: - Listening foundations. - Vowel sounds. -
Consonant sounds. - Minimal pairs. - Syllables and stress. - Connected
speech. - Sentence rhythm. - Natural conversation.

Each stage has a status: locked, available, in progress, or mastered.
Unlocking should depend on learning prerequisites, not arbitrary
engagement.

### Section 2 --- Sound categories

Cards for: - Vowels. - Consonants. - Minimal pairs. - Word stress. -
Sentence stress. - Connected speech. - Intonation. - Difficult words.

Each card shows a short description, estimated duration, and progress.

### Section 3 --- Today's practice

Recommend a short session based on: - Recent errors. - Skills due for
review. - Learner level. - Course sequence. - Previous performance. -
Learner-selected goals.

A recommendation must explain why it is suggested, for example: "Review
final /s/ endings because they were missed in two recent activities."

### Section 4 --- Video shadowing

A prominent video practice card with: - Thumbnail. - Topic. - Level. -
Accent label. - Duration. - Transcript availability. - Practice button.

### Section 5 --- Quick recording

A compact microphone practice panel: - Prompt. - Start recording. -
Recording timer. - Stop. - Replay. - Submit for feedback. - Delete
recording.

### Section 6 --- Progress snapshot

Show trends rather than one score: - Practice minutes. - Completed
phrases. - Listening comprehension. - Speaking attempts. - Repeated
skills. - Skills ready for review.

------------------------------------------------------------------------

# 4. The core video and repeat experience

## 4.1 Video lesson layout

Recommended desktop layout: - Main area: video player and transcript. -
Side panel: phrase list, vocabulary, and AI coach. - Bottom panel:
recording controls and comparison.

Recommended mobile layout: - Video at the top. - Current phrase and
transcript below. - Large replay and record controls. - Feedback in a
collapsible panel. - Phrase navigation that works with touch.

## 4.2 Phrase-by-phrase interaction

For each phrase, show: - Phrase text. - Start and end timestamp. -
Reference audio button. - Slow playback button. - Meaning or translation
if enabled. - Key vocabulary. - Stress or pronunciation hints. - Record
button. - Replay learner recording. - Compare button. - Feedback.

The learner should be able to: - Replay only the current phrase. -
Replay the preceding phrase. - Loop a phrase three times or
continuously. - Pause at the end of a phrase. - Practice without seeing
captions. - Reveal captions when needed. - Move to the next phrase
manually. - Resume from the last position.

## 4.3 Recording states

Implement clear states: - `idle` - `permission_required` - `ready` -
`recording` - `processing` - `feedback_ready` - `error`

The interface must explain microphone permissions. If permission is
denied, offer browser/device instructions and allow listening-only
practice.

## 4.4 Feedback design

Avoid an unexplained score such as "Pronunciation: 62%." Instead give: -
What was understood correctly. - One specific improvement. - The word or
time segment where it occurred. - A model audio example. - A retry
action.

Example: \> Your sentence was understandable. In "three," try making the
initial /θ/ with the tongue lightly between the teeth. Listen to the
reference and repeat the word three times.

Feedback should distinguish a genuine pronunciation issue from
background noise, microphone quality, speech-recognition uncertainty, or
a transcript mismatch.

------------------------------------------------------------------------

# 5. Learning design and pedagogy

## 5.1 A practical session

A 10-minute session could be: - 1 minute: listen to the target. - 2
minutes: identify sounds and meaning. - 2 minutes: listen to minimal
pairs. - 3 minutes: phrase shadowing and recording. - 1 minute: apply
the phrase in a new sentence. - 1 minute: review feedback and save a
difficult item.

Allow shorter and longer sessions.

## 5.2 Difficulty progression

### Beginner

-   Clear, short recordings.
-   Common vocabulary.
-   One target sound at a time.
-   Slow reference playback.
-   Strong visual support.
-   Short phrases.

### Elementary

-   Everyday questions and responses.
-   Common sound contrasts.
-   Basic sentence stress.
-   Short dialogues.

### Intermediate

-   Longer phrases.
-   Connected speech.
-   Different speakers.
-   Natural but controlled speed.
-   Retelling and role-play.

### Upper-intermediate

-   Longer unscripted speech.
-   Nuanced stress and intonation.
-   Workplace and academic situations.
-   Summaries and explanations.

### Advanced

-   Debate, presentations, interviews.
-   Register and pragmatic choices.
-   Accent variation.
-   Complex listening.
-   Spontaneous conversation.

Do not equate advanced learning with eliminating a regional accent. A
learner may retain their accent and communicate very effectively.

## 5.3 Spaced repetition

Schedule difficult items for review: - Same session. - Next day. - A few
days later. - One week later. - Longer intervals after consistent
success.

The schedule should adapt to the learner's performance. Keep a record of
the target sound, item, attempt, feedback, and next review date.

------------------------------------------------------------------------

# 6. NVIDIA-first AI model strategy

## 6.1 Important distinction: free, open-weight, and hosted

These are different things:

-   **Open-weight model:** Model weights can be downloaded under the
    stated license. Running it yourself still costs compute.
-   **Free hosted API:** A provider may offer a limited free allowance,
    subject to account, region, quota, and policy.
-   **NVIDIA NIM:** A deployment/inference packaging and serving
    approach. Availability and pricing depend on the specific model and
    hosting route.
-   **NVIDIA NeMo:** A toolkit and model ecosystem for speech and
    language AI. It is not one single model.

Do not build a business plan around a promise of unlimited free GPU
inference. A local GPU, cloud GPU, or hosted API always has operational
limits or costs.

## 6.2 Recommended NVIDIA speech stack

The recommended approach is modular: use a speech-recognition model, a
language model for coaching, and a speech-generation model for reference
audio. Do not assume one model is best at all three jobs.

### A. Speech recognition --- NVIDIA NeMo ASR / Canary or Parakeet family

Use a model from NVIDIA's NeMo ASR ecosystem for transcription and
speech understanding.

Candidate models to evaluate: - **NVIDIA Canary-1B family:**
Multilingual speech recognition and speech translation use cases. Check
the exact checkpoint, supported languages, and license before selecting
it. - **NVIDIA Parakeet family:** Efficient speech recognition models.
Some checkpoints are English-focused; do not assume every Parakeet model
supports every language. - **NeMo ASR toolkit:** Useful for evaluating,
adapting, and deploying supported speech models.

Selection rule: 1. If your first course is English-only, benchmark a
strong English Parakeet checkpoint against Canary. 2. If you need
multilingual transcription, test the exact Canary checkpoint and compare
it on your real target languages. 3. If Arabic, Algerian Arabic, Kabyle,
or French are important, create a test set containing those languages
and dialects. Never infer dialect support from a generic "multilingual"
label. 4. Select the model based on word error rate, latency, robustness
to learner microphones, and license---not only parameter count.

### B. Conversational coach --- NVIDIA Nemotron family

Evaluate an NVIDIA Nemotron instruction model for: - Explaining a
pronunciation target. - Generating level-appropriate examples. - Asking
follow-up questions. - Creating role-play scenarios. - Summarizing
learner progress. - Turning speech-recognition results into constructive
feedback.

The language model should not independently invent acoustic evidence. It
should receive structured speech-analysis results and explain them.

### C. Reference speech generation --- NVIDIA speech/TTS models

Evaluate NVIDIA's available NeMo TTS and Magpie TTS checkpoints for
reference audio, where the exact model supports the language and voice
required.

Before selecting a TTS checkpoint, verify: - Language and accent
coverage. - Commercial-use license. - Voice quality. - Pronunciation
control. - Ability to produce short phrases reliably. - Inference memory
and latency. - Whether the checkpoint can be used in your intended
deployment.

If a suitable NVIDIA TTS checkpoint is not available for a target
language, use a separately licensed TTS provider or recorded human
reference speakers. Do not block the whole product on a single vendor.

### D. Forced alignment and word timestamps

For synchronized subtitles and phrase repetition, use a forced-alignment
component compatible with the selected ASR/transcript workflow.

It should return: - Word start and end timestamps. - Phrase
boundaries. - Alignment confidence or quality indicators.

A transcript's timestamps are not automatically accurate. Review
generated alignment and allow content editors to correct it.

### E. Acoustic pronunciation analysis

ASR text alone cannot reliably measure pronunciation quality. A learner
may be understood despite a non-native accent, or an ASR engine may
misrecognize a word because of noise.

Use a separate analysis layer for: - Phoneme-level comparison where
supported. - Duration and timing. - Stress and rhythm. - Speech rate. -
Pauses. - Intelligibility indicators. - Confidence and recording-quality
checks.

For the MVP, combine ASR output with carefully authored target-word
feedback. Add more advanced phoneme scoring only after validating it
with real learner recordings and human reviewers.

------------------------------------------------------------------------

# 7. Model evaluation matrix

Use this matrix as the initial shortlist, not as a claim that every
checkpoint is free for every commercial deployment.

  -----------------------------------------------------------------------
  Component         NVIDIA candidate  Main job          Important
                                                        validation
  ----------------- ----------------- ----------------- -----------------
  ASR               Canary family     Multilingual      Exact language
                                      transcription /   list, license,
                                      translation       accuracy

  ASR               Parakeet family   Efficient speech  Checkpoint
                                      recognition       language support

  AI coach          Nemotron family   Feedback          Instruction
                                      explanations and  quality, latency,
                                      dialogue          license

  TTS               NeMo / Magpie TTS Reference speech  Voice, language,
                    checkpoints                         license

  Speech toolkit    NeMo              Training and      Hardware and
                                      deployment        dependency
                                      workflows         compatibility

  Serving           NVIDIA NIM where  Model serving     Current access,
                    available                           quotas, hosting
                                                        cost
  -----------------------------------------------------------------------

## 7.1 Model selection test

Build a benchmark before choosing a production model: - 100 clean
recordings. - 100 recordings with ordinary background noise. - 100
recordings from beginner learners. - A representative set of target
accents. - Short phrases, long sentences, questions, and spontaneous
speech.

Measure: - Word error rate. - Character error rate where useful. -
Language identification accuracy. - Latency at realistic concurrency. -
GPU memory. - Failure rate. - Performance by language, level, and
recording condition.

Use human-reviewed transcripts as the reference. Do not use
model-generated transcripts as their own ground truth.

## 7.2 Commercial-use and license checks

Before deployment: 1. Open the exact model card. 2. Read the license,
not just the repository description. 3. Confirm commercial use is
permitted. 4. Confirm redistribution and modification conditions. 5.
Review attribution requirements. 6. Review voice and dataset
restrictions. 7. Record the model version and license in an internal
model registry.

"Free to download" does not necessarily mean "free to use in a
commercial product."

------------------------------------------------------------------------

# 8. System architecture

## 8.1 Recommended logical architecture

``` text
Web / Mobile Client
  |
  | HTTPS, authenticated API
  v
Application Backend
  |-- Authentication and learner profiles
  |-- Course and lesson management
  |-- Practice session service
  |-- Recording upload service
  |-- Progress and spaced repetition
  |-- AI feedback orchestration
  |
  +--> Object Storage
  |      |-- Lesson video
  |      |-- Reference audio
  |      |-- Learner recordings (retention controlled)
  |
  +--> Speech Processing Queue
  |      |-- Audio validation
  |      |-- ASR transcription
  |      |-- Alignment
  |      |-- Speech metrics
  |
  +--> NVIDIA model serving
  |      |-- ASR
  |      |-- TTS
  |      |-- Nemotron coach
  |
  +--> Database
         |-- Users
         |-- Courses
         |-- Lessons
         |-- Phrases
         |-- Attempts
         |-- Feedback
         |-- Progress
         |-- Review schedule
```

## 8.2 Frontend

Recommended: - Next.js or another established component-based web
framework. - TypeScript. - Responsive design. - Accessible audio/video
controls. - Browser MediaRecorder for microphone capture. - Web Audio
API for waveform and playback analysis. - HTML video for lesson
playback. - HLS for longer video content where appropriate.

Do not rely on browser-only processing for every model. Upload short
recordings to a secure backend for analysis where necessary.

## 8.3 Backend

Use a backend with: - Authentication. - Role-based permissions. - Course
and content APIs. - Signed upload URLs. - Audio job queue. - Model
adapter interfaces. - Progress and analytics. - Audit logs. - Data
retention controls.

A modular Node.js or Python service is appropriate. Python is especially
useful for speech-processing services and NeMo integration; Node.js can
serve the main application API.

## 8.4 Database entities

Suggested entities:

### User

-   id
-   display_name
-   email
-   target_language
-   proficiency_level
-   preferred_accent
-   learning_goals
-   privacy_settings
-   created_at

### Course

-   id
-   title
-   language
-   level
-   description
-   published_status

### Lesson

-   id
-   course_id
-   title
-   lesson_type
-   video_asset_id
-   reference_audio_id
-   transcript_id
-   duration_seconds
-   accent
-   level

### Phrase

-   id
-   lesson_id
-   text
-   start_ms
-   end_ms
-   target_words
-   target_sounds
-   vocabulary_notes

### PracticeAttempt

-   id
-   user_id
-   phrase_id
-   recording_asset_id
-   transcript
-   recognition_confidence
-   speech_rate
-   duration_ms
-   created_at

### Feedback

-   id
-   attempt_id
-   strengths
-   improvement_points
-   evidence_segments
-   suggested_retry
-   model_version
-   created_at

### SkillProgress

-   id
-   user_id
-   skill_id
-   mastery_state
-   last_practiced_at
-   next_review_at
-   attempts_count

------------------------------------------------------------------------

# 9. AI feedback pipeline

## 9.1 Processing sequence

1.  User records a phrase.
2.  Client checks recording duration and format.
3.  Backend validates file size, type, and audio quality.
4.  Audio is placed in a processing queue.
5.  ASR generates a transcript and word-level information where
    supported.
6.  The alignment service compares the known target transcript with the
    audio.
7.  Acoustic analysis calculates supported metrics.
8.  A rules layer checks confidence and evidence quality.
9.  Nemotron receives the target phrase and validated analysis.
10. The coach returns a concise explanation and retry instruction.
11. The result is saved with model version and timestamps.
12. The client displays feedback and enables another attempt.

## 9.2 Structured feedback contract

Example internal JSON shape:

``` json
{
  "status": "complete",
  "target_text": "I think this is useful.",
  "recognized_text": "I think this is useful.",
  "confidence": 0.93,
  "strengths": [
    "All target words were recognized."
  ],
  "improvements": [
    {
      "target": "think",
      "focus": "initial consonant",
      "instruction": "Place the tongue lightly between the teeth and release air.",
      "evidence_start_ms": 420,
      "evidence_end_ms": 880,
      "confidence": 0.76
    }
  ],
  "next_action": "Replay the model and repeat the word three times."
}
```

This is an illustrative API contract, not a claim that an ASR model
natively produces these exact fields. The backend must derive only
fields supported by the analysis components.

## 9.3 Feedback safety rules

-   Never claim a phoneme was mispronounced unless the analysis supports
    it.
-   If confidence is low, say that the system could not assess the
    attempt reliably.
-   If the recording is noisy, ask for a clearer recording.
-   Do not penalize a learner merely for using a different accepted
    accent.
-   Do not present automated feedback as a certified language
    assessment.
-   Keep feedback short and specific.
-   Prefer one or two corrections per retry.
-   Let learners listen to their own recording before submitting it.

------------------------------------------------------------------------

# 10. Content authoring and lesson production

A high-quality system needs a content studio, not only AI-generated
lessons.

## 10.1 Lesson authoring fields

Editors should be able to enter: - Lesson title. - Language and level. -
Learning objective. - Accent and speaker information. - Video and audio
assets. - Transcript. - Phrase timestamps. - Vocabulary. - Target
sounds. - Comprehension questions. - Shadowing instructions. - Suggested
practice. - Human-reviewed answer key. - Accessibility captions.

## 10.2 Content pipeline

1.  Select a learning objective.
2.  Write or license the script.
3.  Record a speaker or generate licensed reference audio.
4.  Create or license video.
5.  Produce transcript.
6.  Generate initial phrase timestamps.
7.  Human-review text and timing.
8.  Tag target sounds and vocabulary.
9.  Create comprehension questions.
10. Test the activity on mobile and desktop.
11. Publish and monitor learner difficulty.

## 10.3 Video rights

Only publish videos and recordings that SimmuAI owns, licenses, or is
otherwise authorized to use. A publicly accessible video is not
automatically free to download, edit, transcribe, or redistribute.

For user-uploaded video, define who owns it, who can access it, and how
long it is retained.

------------------------------------------------------------------------

# 11. UX details and accessibility

## 11.1 Essential controls

-   Play / pause.
-   Replay phrase.
-   Slow playback.
-   Loop phrase.
-   Show / hide captions.
-   Record.
-   Stop.
-   Replay my recording.
-   Compare.
-   Submit.
-   Try again.
-   Next phrase.

## 11.2 Accessibility

-   Keyboard-accessible controls.
-   Captions and transcripts.
-   Visible microphone state.
-   Clear permission explanations.
-   High contrast.
-   Screen-reader labels.
-   No information conveyed by color alone.
-   Adjustable playback speed.
-   No forced autoplay with sound.
-   A listening-only alternative to recording.
-   Support for reduced motion.

## 11.3 Mobile recording

Test: - iOS Safari. - Android Chrome. - Desktop Chrome, Firefox, and
Safari. - Headphones and device speakers. - Microphone permission
denial. - Interrupted recordings. - Network loss during upload. - Long
and short recordings.

Use a supported audio format and normalize server-side where
appropriate. Never assume all browsers produce the same recording
format.

------------------------------------------------------------------------

# 12. Privacy, security, and responsible AI

Voice recordings can be identifying personal data. Treat them as
sensitive operational data even where the applicable legal
classification differs.

Requirements: - Explain why microphone access is requested. - Record
only after explicit user action. - Show recording state and duration. -
Provide deletion controls. - Define retention periods. - Encrypt
recordings in transit and at rest. - Use private object storage. - Use
expiring signed URLs. - Restrict staff access. - Avoid public recording
URLs. - Do not use learner recordings to train models without a
separate, informed opt-in. - Provide guardian and age-appropriate
safeguards if children use the platform. - Keep audit records for access
and deletion. - Avoid collecting unnecessary personal information.

Do not send identifiable recordings to a third-party model provider
unless the privacy policy, data-processing terms, and user consent
support that transfer.

------------------------------------------------------------------------

# 13. MVP implementation roadmap

## Phase 1 --- Functional practice foundation

Build: - User authentication. - Course and lesson list. - Audio/video
player. - Transcript with phrase segments. - Phrase replay and
looping. - Browser microphone recording. - Recording playback. - Upload
endpoint. - Basic ASR integration. - Simple transcript comparison. -
Attempt history.

Acceptance criteria: - Learner can play a lesson. - Learner can select a
phrase. - Learner can replay it. - Learner can record and hear their own
attempt. - Learner can submit an attempt. - Backend stores the result
securely.

## Phase 2 --- AI feedback

Build: - ASR adapter. - Confidence handling. - Alignment and timing. -
Feedback orchestration. - Nemotron coach adapter. - Retry
recommendations. - Model version tracking.

Acceptance criteria: - Feedback refers to the actual target phrase. -
Low-confidence results are not presented as certain. - Learner receives
one useful next action. - Feedback is reproducible from saved model and
analysis versions.

## Phase 3 --- Sound Lab and learning paths

Build: - Sound inventory. - Minimal-pair activities. - Sound
explanations. - Progress states. - Spaced repetition. - Skill
recommendations. - Teacher/editor content tools.

## Phase 4 --- Interactive speaking

Build: - Role-play sessions. - Guided prompts. - Conversation history. -
Turn-taking. - Topic and level controls. - Speaking summaries. -
Learner-controlled recording deletion.

## Phase 5 --- Scale and optimize

Build: - GPU inference queue. - Batching where appropriate. - Model
caching. - Usage quotas. - Cost dashboards. - Monitoring and alerting. -
Human quality review. - Language-specific benchmarks.

------------------------------------------------------------------------

# 14. Suggested API design

``` text
POST   /api/practice/sessions
GET    /api/practice/sessions/:id

GET    /api/lessons
GET    /api/lessons/:id
GET    /api/lessons/:id/phrases

POST   /api/recordings/upload-url
POST   /api/recordings/:id/submit
GET    /api/recordings/:id/status
GET    /api/recordings/:id/feedback
DELETE /api/recordings/:id

POST   /api/speech/transcribe
POST   /api/speech/analyze
POST   /api/speech/feedback

GET    /api/progress/overview
GET    /api/progress/skills
GET    /api/reviews/due
POST   /api/reviews/:id/complete

POST   /api/dialogues
POST   /api/dialogues/:id/turns
GET    /api/dialogues/:id
```

Use authentication and authorization on every learner-specific endpoint.
Add rate limits and upload-size limits. Do not expose model provider
credentials in the browser.

------------------------------------------------------------------------

# 15. Model adapter design

Avoid coupling the application directly to one model vendor.

Create interfaces such as:

``` typescript
interface SpeechRecognitionProvider {
  transcribe(input: {
    audioUrl: string;
    language: string;
    timestamps?: boolean;
  }): Promise<TranscriptionResult>;
}

interface SpeechSynthesisProvider {
  synthesize(input: {
    text: string;
    language: string;
    voice?: string;
    speed?: number;
  }): Promise<AudioResult>;
}

interface SpeakingCoachProvider {
  createFeedback(input: {
    targetText: string;
    recognizedText: string;
    analysis: SpeechAnalysis;
    learnerLevel: string;
  }): Promise<CoachFeedback>;
}
```

Implement NVIDIA adapters first, then allow alternative providers. This
protects SimmuAI if a model is discontinued, a license changes, a hosted
endpoint becomes unavailable, or a better language-specific model is
found.

------------------------------------------------------------------------

# 16. Cost and deployment strategy

## 16.1 Development

Start with: - Small test datasets. - Short audio clips. - Low
concurrency. - A hosted inference trial where available. - Local CPU
testing for application logic. - GPU inference only for model workloads
that require it.

## 16.2 Production

Track: - Seconds of audio processed. - Number of ASR requests. - TTS
characters or audio seconds. - LLM input and output tokens. - GPU
utilization. - Queue wait time. - Cost per completed practice attempt. -
Cost per active learner.

Use quotas and fair-use limits. Cache reference audio and transcripts.
Do not regenerate the same lesson audio for every learner.

## 16.3 Free-tier reality

A free model download does not provide free GPU hosting. A hosted API
trial is not a long-term service guarantee. Confirm the current terms,
region availability, quota, and commercial-use permission for each model
and service before launch.

------------------------------------------------------------------------

# 17. Product analytics

Measure learning value, not only clicks.

Suggested events: - `lesson_started` - `video_played` -
`phrase_replayed` - `caption_toggled` - `recording_started` -
`recording_completed` - `recording_submitted` - `feedback_viewed` -
`practice_retried` - `skill_reviewed` - `lesson_completed`

Key product metrics: - Practice completion rate. - Repeat attempts per
phrase. - Listening comprehension improvement. - Learner-reported
confidence. - Return rate for scheduled reviews. - Percentage of
attempts with reliable analysis. - Feedback usefulness rating. - Time to
complete a learning objective.

Do not optimize for the number of recordings alone. More retries do not
necessarily mean more learning.

------------------------------------------------------------------------

# 18. Recommended first release

Do not attempt to build every feature simultaneously.

The strongest first release is:

1.  A polished Sound Lab page.
2.  A small curated library of short video lessons.
3.  Phrase-level transcript and replay.
4.  Microphone recording and playback.
5.  A reliable NVIDIA ASR integration.
6.  Evidence-based, simple AI feedback.
7.  Repeat and retry.
8.  Progress history.

Then introduce advanced phoneme scoring and live AI conversation after
the core recording and feedback loop is reliable.

## Final product direction

SimmuAI should feel like a personal language-speaking studio: the
learner watches a real speaker, hears a phrase, understands it, repeats
it, compares the recording, receives helpful feedback, and practices
again. NVIDIA models can power important parts of this experience, but
good lesson design, reliable audio handling, transparent feedback,
privacy, and language-specific evaluation will determine whether the
product actually helps learners improve.

------------------------------------------------------------------------

# 19. NVIDIA model shortlist --- verified selection notes (December 2026)

This section adds a more precise model-selection decision based on
NVIDIA's current NeMo Speech documentation. Model capabilities change,
so verify the exact checkpoint card and license again when deploying.

## 19.1 Best starting ASR choice

**For a first English-focused MVP:** benchmark `Parakeet-TDT-0.6B V2` as
the fast English baseline.

**For a multilingual European-language MVP:** benchmark
`Parakeet-TDT-0.6B V3`. NVIDIA documents V3 as supporting 25 European
languages, with punctuation/capitalization and timestamps. It is a
better initial multilingual candidate than assuming the older V2
checkpoint is multilingual.

**For speech translation as well as transcription:** evaluate
`Canary-1B V2`. NVIDIA documents Canary-1B V2 for ASR across 25 European
languages and translation between English and the other supported
languages.

**For larger-scale offline transcription with contextual features:**
evaluate `Nemotron 3.5 Transcribe`. NVIDIA's model-selection guide
describes 40-language transcription, contextual vocabulary, and long
recordings; its BF16 serving example targets one H100 80 GB, so it is
not the lightweight choice for a small VPS.

Official references: - NeMo Speech featured models:
https://docs.nvidia.com/nemo/speech/nightly/asr/featured_models.html -
NeMo model selection guide:
https://docs.nvidia.com/nemo/speech/nightly/starthere/choosing_a_model.html -
NeMo ASR checkpoints:
https://docs.nvidia.com/nemo/speech/nightly/asr/asr_checkpoints.html

## 19.2 Critical language coverage warning for SimmuAI

The documented EU25 set is European-language coverage. It does **not**
establish support for Arabic, Algerian Arabic/Darija, or Kabyle. Do not
advertise these languages as supported by Parakeet V3 or Canary merely
because the model is described as multilingual.

If SimmuAI's first users are in Algeria and the product needs English,
French, Arabic/Darija, and Kabyle: 1. Use Parakeet V3 or Canary only for
languages explicitly listed in the relevant checkpoint documentation. 2.
Build a separate Arabic/Darija/Kabyle benchmark using real, consented
local speech. 3. Check Nemotron 3.5 Transcribe's exact model card for
each required language and task before testing; "40 languages" alone is
not enough evidence that a particular dialect is supported. 4. If no
NVIDIA checkpoint meets the target dialect's quality threshold, use a
language-appropriate alternative ASR provider or collect licensed data
for a future fine-tuning project. 5. Label language and dialect support
accurately in the product UI.

## 19.3 TTS recommendation

NVIDIA's current TTS NIM documentation lists **Magpie TTS Multilingual**
for English, Spanish, French, German, Mandarin, Vietnamese, Italian,
Hindi, Japanese, Korean, Arabic, and Portuguese, with streaming and
offline synthesis.

This makes Magpie TTS Multilingual a strong candidate for generating
reference audio in several SimmuAI target languages. However: - Verify
the exact voice and dialect quality for your intended audience. - Arabic
support does not automatically mean Algerian Darija or Kabyle support. -
Confirm the checkpoint's own license and deployment terms. - NIM is a
serving product, not synonymous with a free hosted endpoint. NVIDIA's
Nemotron FAQ states that NIM deployment requires an NVIDIA AI Enterprise
license; check current terms for the specific Speech NIM and hosting
route.

Official reference: - NVIDIA TTS NIM supported models and languages:
https://docs.nvidia.com/nim/speech/26.11.0/tts/index.html - NeMo
Magpie-TTS documentation:
https://docs.nvidia.com/nemo-framework/user-guide/latest/speech_ai/magpietts.html

## 19.4 AI speaking coach

Use an NVIDIA Nemotron instruction model as the text-based coach after
ASR and acoustic analysis have produced structured evidence. Choose a
model size that fits the available GPU and latency budget; do not select
the largest model by default.

NVIDIA states that Nemotron models can be downloaded and run from
Hugging Face, including for production, under the applicable NVIDIA Open
Model License. The license text and exact model card still need to be
checked for the chosen release. NVIDIA distinguishes self-hosting open
models from NVIDIA NIM microservices, which may require an AI Enterprise
license.

Official references: - NVIDIA Nemotron overview:
https://www.nvidia.com/en-us/ai-data-science/foundation-models/nemotron/ -
NVIDIA Nemotron Open Model License:
https://www.nvidia.com/en-us/agreements/enterprise-software/nvidia-nemotron-open-model-license/

## 19.5 Practical recommendation for the first SimmuAI build

For an English-first prototype: - ASR: Parakeet-TDT-0.6B V2. - Coach: a
compact Nemotron instruction model selected after measuring GPU memory
and response quality. - TTS: Magpie TTS Multilingual if the chosen
deployment and voice meet quality and license requirements; otherwise
use licensed human reference recordings for the MVP. - Alignment: word
timestamps from the ASR where available, plus a separate validated
alignment step for authored transcripts. - Pronunciation feedback:
rule-based target-sound guidance first; do not claim full phoneme-level
scoring from ASR transcripts alone.

For a multilingual European-language prototype: - ASR: Parakeet-TDT-0.6B
V3. - Translation/transcription comparison: Canary-1B V2 where its
language/task coverage is appropriate. - TTS: Magpie TTS Multilingual,
after voice testing. - Coach: Nemotron.

For an Algeria-focused product: - Treat Arabic/Darija/Kabyle as a
dedicated model-evaluation workstream. - Do not promise dialect-level
pronunciation scoring until it has been evaluated with
native-speaker-reviewed recordings. - Consider beginning with English
and French lessons while testing Arabic/Darija/Kabyle ASR and TTS
separately.

## 19.6 What "free NVIDIA model" should mean in the project plan

Use "free/open-weight self-hosted model" only when: - The exact
checkpoint is downloadable. - Its license permits the intended use. -
You can supply the required GPU/CPU and storage. - You account for
electricity, cloud GPU, maintenance, and inference operations.

Use "NVIDIA-hosted trial/API" only when the current service terms
explicitly provide that access. Do not describe a trial quota as
unlimited free production hosting.

A sensible SimmuAI budget model should separately track: - Model license
cost. - GPU rental or owned hardware. - Storage and bandwidth for
video/audio. - Speech-processing compute per minute. - LLM tokens per
coaching session. - Monitoring and operational support.
