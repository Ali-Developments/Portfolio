---
classification: PUBLIC
approval_status: APPROVED
topic: studentops-ai
---

# StudentOps AI — Agentic AI-Powered Organization Management Platform

- **Portfolio Route:** `/work/studentops-ai` (includes embedded product demo video)
- **Tagline:** Intelligent operations. Connected teams. Human-controlled automation.
- **Status:** Collaborative Engineering Project · Verified Release Build
- **Core Stack:** Agentic AI, custom deterministic-first Hybrid ReAct, role-based access control, human-in-the-loop review, FastAPI, React 19, PostgreSQL

## Overview

StudentOps AI centralizes daily organizational workflows—committees, attendance, member evaluations, deliverables, executive reporting, and reminders—behind role-based access control (RBAC) and connects an AI Operations Assistant to authorized application tools.

## Architecture Distinction

- Built on a **custom deterministic-first hybrid ReAct architecture**—explicitly **not** LangGraph or LangChain.
- Routine requests use deterministic routing. AI assistance follows the user's organizational permissions.
- Actions such as external reminders require human confirmation.

## Ali Mostafa's Contribution & Team Attribution

- Contributed collaboratively to agentic workflow design, operational task organization, role-based access control, and human-in-the-loop governance.
- Collaborative six-member engineering team: Ali Mostafa, Ziad Sheashaa, Khaled Elsharkawy, Mohamed Mahmoud Salem, Rana Nader, and Salma Adel.

## Scope Boundaries

- Student organizations are the initial evaluation environment; adapting the architecture to businesses and enterprises is a future vision, not a completed commercial deployment.
- In the product demo, outbound WhatsApp dispatch deliberately stops at the human confirmation gate; live production WhatsApp delivery and public AWS deployment are not claimed.
