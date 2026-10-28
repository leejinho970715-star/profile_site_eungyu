# AI operator portfolio

Public route: `/ai-operator/` (directory index). Separate HTML, CSS and JavaScript; the existing UX/UI homepage and its PDF assets are not modified. The existing Vercel and GitHub Pages static hosting workflows publish this directory automatically.

## Positioning and content

AI workflow operator / creative generalist: planning, design, web development, content, marketing and operations. The user's self-described AI-assisted production experience is presented through existing linked projects. No unmeasured productivity percentages or autonomous-channel operation results are invented. Automation blueprints are labeled as proposed configurations requiring account access and human approval, not live executions. Original career PDFs are linked as background evidence and are not relabeled as new AI resumes.

## Components / design system

- Isolated `operator.css` uses a Y2K pixel-space skin: midnight starfields, acid-lime/cyan accents, silver beveled windows, squared pixel UI and visible focus rings. Headings and interface labels use locally hosted NeoDunggeunmo v1.601 (SIL OFL license in `ai-operator/FONT-LICENSE.txt`); body text remains Pretendard/system sans. Project artwork and brand icons reuse existing assets. New generated hero details are in `ai-operator/ASSETS.md`.
- Hero workflow: five native toggle buttons with `aria-pressed`, a live text description and decorative floating illustration. No AI service is called.
- Work filters: native buttons with pressed state, hidden cards and a live result count. Sixteen project cards link to existing sites or source PDFs.
- Automation blueprints: keyboard-operable tabs (arrows, Home, End), named tab panels, visible scope and approval notes.
- Mobile navigation: labeled toggle, expanded state, anchor selection and Escape close it. Desktop and mobile share the same destinations.
- Copy email: clipboard success and failure states, with a persistent visible address and mailto fallback.
- Shared constraints: minimum 44px actions, clear focus rings, reduced-motion support, 560/800/1150px responsive layouts, no fixed-height text cards. No analytics, new backend, model calls or user-data submissions.

Verification: `node tests/ai-operator.cjs`, `node --check ai-operator/operator.js`, browser interactions and responsive checks. The original UX/UI homepage retains its positioning and layout; the shared Supabase badge and removal of PDF size labels are explicit follow-up changes requested by the user.

Update 2026-10-28: 16 project cards now include all 12 personal projects, the N서울타워 team project, two business support websites and Airbnb marketing. Product/web filter returns 13 cards. Hero and biography explicitly describe the UX/UI product design background, IT-company web planning / PM experience and automation focus.
