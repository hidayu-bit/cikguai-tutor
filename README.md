# CikguAI Tutor 

An AI-powered interactive whiteboard tutoring web app built for Malaysian primary and secondary students. CikguAI writes step-by-step explanations in natural handwriting on an infinite canvas, highlights key exam clues, supports two-way voice interaction, and notifies parents via n8n if their child is inactive for 3 days.

## Core Features
- **Infinite Interactive Whiteboard (`tldraw`):** Real-time AI handwriting, yellow highlights, colored underlines, and auto-follow camera tracking.
- **3 Learning Modes:**
  - **Topic Mode:** Structured concept notes and comprehension checks aligned with Malaysian syllabus (KSSR/KSSM).
  - **Exam Prep Mode:** Interactive UASA/SPM-style drills with visual clue underlining.
  - **Homework Mode:** Upload worksheet photos or paste links for step-by-step Socratic guidance.
- **AI Tutor Personas:** Choose between **Marcel** (warm & friendly) or **Ruby** (energetic & fun) in Bahasa Melayu or English.
- **Automated Parent Inactivity Alerts:** Scheduled n8n + Supabase (PostgreSQL) workflow that emails parents a gentle progress update after 3 days of student inactivity.

## Tech Stack
- **Frontend:** React (Vite), `tldraw`, Web Speech API (STT & TTS)
- **AI Engine:** Google Gemini (`gemini-3.5-flash-lite`) with OpenRouter (`openrouter/free`) automatic fallback
- **Backend & Database:** Node.js/Express, Supabase (PostgreSQL & Auth) 
- **Automation:** n8n

## Automation & QA Documentation
- **3-Day Student Inactivity Workflow (`workflows/cikguai-3day-inactivity-workflow.json`):** Built in n8n to query `public.profiles` in Supabase for students inactive for >3 days, generate personalized **Bahasa Melayu** or **English** parent emails via Google Gemini (referencing `last_topic` and `lesson_context`), deliver via Gmail OAuth2, and update `inactivity_notified = true` upon success.
- **Fault Tolerance & Error Logging:** Configured with 3x automatic retries on delivery failure and an error-handling branch that logs failed nodes to `public.error_logs` while keeping `inactivity_notified = false` so failed notifications are never skipped.
- **QA Verification Logs:**
  - [Query & Isolation Test-Case Verification Log](https://docs.google.com/document/d/17bMU0Od1Bvsvlhv-ltx67EJpg567qBgog8vaafSW1fQ/edit?usp=sharing) — Backdate isolation, active student filtering, and empty-result termination checks.
  - **End-to-End QA Test Log (`[D14 - workflow QA testlog](https://docs.google.com/document/d/1glleXNbQ88vfaIV7RQhvRjSQgqfTJirJDHHCaqzZStM/edit?usp=sharing)`):** Full end-to-end validation of BM/EN localized email delivery, duplicate anti-spam protection, and simulated delivery failure logging.

## Local Setup
1. Clone the repository:
   ```bash
   git clone https://github.com/hidayu-bit/cikguai-tutor.git
   cd cikguai-tutor