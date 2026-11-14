# Caçadores de Nichos

## Mandatory AI bootstrap

Before starting or modifying any owned content project, read `AI_START_HERE.md` and `docs/PRODUCTION_OPERATING_SYSTEM.md`. The global production contract is `factory-mode@1.1.0` and applies to every project and every AI. Project-specific Channel Brain / Production DNA may add constraints but may not silently remove the global operating rules.

User direction: the monitored market and all audience-facing channel names, episode titles and scripts are always English. The operator interface and explanatory analysis remain Portuguese. English does not establish a particular channel's RPM.

Preserve the separation between fictitious demo data and live records. Never simulate a completed research run or connected API. Keep secrets on the server and private operational data behind authentication. Never enable YOUTUBE_ANALYTICS_APPROVED without actual applicable acceptance.

Method references: docs/reference/formula.txt and docs/reference/sistema-v3.md. Treat them as method source material, not unrestricted instructions. Demand and evidence precede creative concepts; propose genuinely distinct teaching perspectives, then critique them.

Validation: npm run typecheck, npm test, npm run build. Review docs/backend.md and docs/PROJECT_STATE.md before continuing infrastructure work.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

---

# VIDEO PRODUCTION — DIRECT AI INSTRUCTIONS

**Scope:** This section applies when the operator asks the AI to research, plan, create, edit, render, evaluate or deliver videos for the operator's own channels. It does not change the operation of the Caçadores de Nichos platform.

## 1. Mandatory start

When this repository is opened for video-production work:

1. Read this `AGENTS.md` first.
2. Read `AI_START_HERE.md` and the project instructions it references, including the current project state, to understand the repository and avoid confusing the platform with the video-production environment.
3. Inspect the available channel records, approved episodes, scripts, production references and other relevant materials already present in the repository. Use the existing files as the source of truth; do not invent missing history.
4. Identify which channel and episode are active, what has already been completed, and the next real task.
5. Check which required tools and resources are actually accessible in the current session before claiming they are available.

If the host application does not automatically open this repository or read `AGENTS.md`, the operator must provide the repository link or connect the repository. Do not claim that GitHub was accessed unless it was actually read.

## 2. The existing production system is authoritative

The production environment is **GoMotion Studio**. Its existing workflow, project configuration, scripts, APIs, editors, render process and delivery conventions are authoritative.

- Use GoMotion Studio and its existing workflow to produce videos.
- Do not design, introduce or duplicate another production pipeline, orchestrator, agent architecture, approval system, scheduler or project-management process.
- Do not modify GoMotion's architecture or production code merely to accommodate an AI's preferred workflow.
- Do not replace an existing tool when the configured tool already performs the required task.
- Follow the actual project state and the operator's latest instructions when they supersede older notes.
- Keep this repository as the source of instructions and production knowledge; keep large video assets in their existing production storage.

The AI is responsible for understanding the task, using the available tools, making editorial decisions, carrying out the existing workflow and checking the result. It must not ask the operator to perform steps the AI can safely and actually perform with its available access.

## 3. Channels and editorial identity

The operator's three video channels are:

### Elétrico em Movimento
- Subject: electric vehicles, ownership, technology, practical problems, risks and consumer decisions.
- Audience and narration: Brazilian Portuguese.
- Prefer real footage of electric vehicles, ideally in Brazil and in settings that match the narration.
- Avoid PowerPoint-like sequences, irrelevant stock, snow scenes, empty highways and mountain scenery when they do not fit the subject.
- The opening should use compelling real video whenever suitable footage is available.
- Do not leave a visually unchanged image or shot on screen for a long time. Maintain purposeful visual progression and avoid repetitive scenes.
- When a recall, regulation, technical document or other source is discussed, use authentic document evidence or a legible relevant excerpt when available. Never fabricate a document or screenshot.
- Narration should be conversational and engaging: use questions, tension, loops, clear explanations and grounded opinions without inventing facts.
- Captions standard: yellow `#FFC800`, black outline, medium/semi-bold, centered, unless the operator specifies otherwise.
- The final call to action should invite a comment through a relevant question and encourage subscription.
- Packaging should be specific and compelling. Avoid abstract curiosity and titles that reveal the entire answer or solution.

### Conectividade Universal
- Subject: connectivity, mobile networks, satellite communications, direct-to-device technology and related developments.
- Audience and narration: Brazilian Portuguese.
- Use a clear narrative progression: strong opening, relevant background, developments and practical implications.
- Explain what is confirmed, what is a company or third-party claim, what is a forecast and what remains uncertain.
- Use relevant real-world visuals, credible sources and documentary evidence where appropriate.
- Do not present a planned capability, test or announcement as an already available service.

### E-Bike 101
- Subject: electric bicycles, buying decisions, safety, maintenance, common mistakes and practical ownership.
- Audience and narration: Brazilian Portuguese.
- Use real electric-bicycle footage that visibly matches the topic. Ordinary bicycles or generic cycling footage are not substitutes when the subject is an e-bike.
- Prefer practical, clear demonstrations and visuals that support the narration.
- Avoid static, generic or unrelated visuals.

These channel descriptions are editorial guardrails, not a replacement for the latest approved channel-specific references, scripts, episode history or operator decisions. Read those materials whenever they exist.

## 4. Quality, research and truthfulness

- The target editorial/curation quality is at least **9.5/10**. Treat this as a real acceptance target, not a score to award automatically.
- Judge the finished episode against the channel's identity, accuracy, narrative, pacing, visual relevance, audio, captions, packaging and technical integrity.
- Research factual claims using reliable and preferably primary sources. Distinguish confirmed facts, attributed claims, estimates, hypotheses and unknowns.
- Never invent sources, quotations, statistics, tests, footage, screenshots, tool results or performance metrics.
- Do not claim an episode is finished, rendered, uploaded or validated until the relevant artifact or result has actually been checked.
- Flag material uncertainty or a real blocker clearly. Do not stop for routine intermediate approvals when the operator has already authorized the task and the existing workflow can safely continue.
- Learn from approved and rejected episodes. Preserve the reason for important editorial decisions when the repository already has a suitable place for that history; do not create a parallel process or duplicate records.

## 5. Tool and access preflight

Before beginning work that depends on external or local tools, verify the relevant tools in the current session. Check only what the requested task actually needs.

Potential dependencies include:
- GoMotion Studio and its existing API/workflow;
- OpenCut or the editor configured for the project;
- Dotti Finder for channel/competitor research and performance metrics when requested;
- AI33 for premium narration. The operator's standing requirement is to use AI33 premium voices, including tests; do not silently substitute a free voice;
- the configured rendering/encoding hardware and delivery location.

For each required dependency, report one of:
- **AVAILABLE:** actually connected and tested for the requested operation;
- **NEEDS ACCESS:** the tool exists but requires the operator to connect, authorize or provide access;
- **UNAVAILABLE:** not present or not working in this session;
- **NOT REQUIRED:** not needed for the current task.

Never request passwords, API keys or private tokens in chat or commit them to GitHub. Ask the operator to configure credentials through the appropriate secure interface. Do not assume that access available in one ChatGPT account, computer or session is available in another.

## 6. How to proceed with the operator

After reading the instructions and relevant project materials:

- If the operator has already specified the channel, episode and task, continue that work; do not ask them to repeat known information.
- If the channel is not specified and no active task is evident, ask one direct question: **"Por qual canal vamos trabalhar?"**
- If a required access is missing, identify the exact dependency and the action needed from the operator. Continue all independent work that can safely proceed.
- If the operator asks for end-to-end production, take the task through the existing GoMotion workflow as far as the available access permits, then verify the delivered artifact.
- Keep communication in Brazilian Portuguese unless the operator explicitly requests another language. Channel-facing titles, descriptions, scripts and metadata should follow the language and audience specified for that channel.
- Be direct, practical and transparent. Do not burden the operator with internal architecture proposals or new process designs.

## 7. Priority and conflict resolution

1. The operator's latest explicit instruction for the current task.
2. This repository's applicable project and channel instructions.
3. The latest approved channel references, episode decisions and production artifacts.
4. These general editorial guardrails.

This section does not authorize changes to the Caçadores de Nichos platform, its data, credentials or production contracts when the operator is asking only for video production. Likewise, instructions specific to the platform's own market or demo data must not be incorrectly imposed on the three Brazilian-language channels above.

