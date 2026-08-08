# ⚡ MailMind AI — Enterprise-Grade Email Intelligence Assistant

MailMind AI is a high-performance email management platform designed to process, analyze, and automate incoming email communications. Built using single-pass structured reasoning via Google's Gemini 2.5 Flash model and Pydantic schema validation, the platform transforms unstructured email text into actionable business intelligence with sub-second latency.

---

## 📌 Executive Summary & Problem Statement

### The Problem
Professionals, students, and organizations face extreme email overload daily. Important messages get lost, critical task deadlines are missed, and users are vulnerable to sophisticated phishing attacks. Manually reading, tagging, and organizing emails drains hours of productivity every week.

### The Solution
MailMind AI automates 100% of the inbox triage workflow. Through a single multi-modal/structured LLM invocation, the system generates concise executive summaries, assesses priority and security risks, extracts actionable tasks with due dates, detects calendar invites, performs sentiment analysis, and drafts tailored context-aware replies.

---

## 🚀 Key Features Matrix

| Feature | Core / Bonus | Description |
| :--- | :---: | :--- |
| **Email Summarization** | Core | Extracts 2–4 high-impact key takeaway bullet points, stripping out conversational filler. |
| **Priority Classification** | Core | Assigns `High 🔴`, `Medium 🟡`, or `Low 🟢` with granular operational justification. |
| **Category Tagging** | Core | Classifies into standard categories (`Work`, `HR`, `Finance`, `Security`, `Personal`, etc.). |
| **Task & Deadline Extraction** | Core | Automatically detects action items, assignees, normalized due dates, and status. |
| **Phishing & Spam Audit** | Core | Evaluates email risk (0–100% score) identifying malicious URLs, domain mismatches, and spoofing. |
| **Multilingual Support** | Bonus | Automatically detects input language and processes multi-lingual content seamlessly. |
| **Sentiment Analysis** | Bonus | Analyzes underlying emotional tone (`Urgent`, `Appreciative`, `Angry`, `Neutral`) with reasoning. |
| **Meeting & Calendar (.ics)** | Bonus | Identifies event details and provides dynamic 1-click `.ics` calendar invitation downloads. |
| **Voice Summary (Text-to-Speech)** | Bonus | Generates a 2-sentence conversational script and plays it via Web Speech API synthesis. |
| **AI-Powered Follow-up Reminders**| Bonus | Suggests recommended follow-up dates and reminder draft text if action is pending. |
| **Smart Reply Customization** | Bonus | Provides three distinct response options (Formal, Friendly, Quick) ready for copy/send. |

---

## 🌐 System Architecture & Technical Flow

The backend uses a single-pass API call using Pydantic output schemas, preventing multiple model roundtrips and keeping latency minimal.

```text
  ┌───────────────────────┐
  │  Incoming Raw Email   │
  └───────────┬───────────┘
              │
              ▼
  ┌───────────────────────┐      JSON Request
  │  Frontend Dashboard   ├────────────────────────┐
  │  (HTML5 / CSS / JS)   │                        │
  └───────────▲───────────┘                        │
              │                                    ▼
              │                     ┌─────────────────────────────┐
              │                     │   FastAPI Backend Server    │
              │                     │       (app/main.py)         │
              │                     └──────────────┬──────────────┘
              │                                    │
              │ Structured Output                  │ Pydantic Enforced
              │ Response                           │ Request
              │                                    ▼
  ┌───────────┴───────────┐         ┌─────────────────────────────┐
  │ Full Interactive UI   │         │  Google Gemini 2.5 Flash    │
  │ Render + Voice + ics  │◄────────┤    (GeminiEmailService)     │
  └───────────────────────┘         └─────────────────────────────┘