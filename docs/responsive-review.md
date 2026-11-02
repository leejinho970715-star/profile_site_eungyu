# Responsive review — 2026-11-03

Scope: UX/UI (`/`) and AX/DX (`/ai-operator/`). Tested in the connected Chromium browser using viewport overrides; this is browser-based responsive verification, not a physical-device or screen-reader certification.

## Viewports and outcomes

| Width / CSS px | Height / CSS px | Pages | Result |
|---|---|---|---|
| 320, 360, 390, 430 | 844 | Both | No content element outside the layout width, no horizontal document overflow |
| 768, 1024 | 844 | Both | Cards, titles, tool badges and sections stay within the layout |
| 320 | 568 | Both | Chat panels remain inside the viewport, with scrollable questions/messages |
| 390 | 667 | Both | Chat panels keep 16px side margins and do not exceed the viewport |
| 844 | 390 | Both | Chat contents scroll within a reachable panel; AX/DX close/question buttons are at least 44px high |

Checks include expanded design notes, project filters, the AX/DX mobile menu and Escape, automation tabs, the UX/UI profile-image modal, dynamic chat content and portrait/landscape changes. Purposefully screen-reader-only labels and decorative clipped tickers are excluded from visual overflow findings.

## Fixes

- UX/UI chat: replaced viewport-width sizing with containing-block sizing, restored consistent side margins, added safe-area spacing, constrained header/options and message scrolling.
- AX/DX chat: increased close/question targets to 44px, constrained option lists on short screens, preserved room for messages and safe-area spacing.
- Scroll introduction: the pinned stage could be shorter than its text at 844×390. At viewport heights of 500px or less all four steps use normal flow, with all four exposed to assistive technology. Taller screens restore the original four-stage sticky presentation.
- Mobile cards/actions: constrained long labels and button widths, kept tool numbers aligned, used 16:9 project-cover frames without clipping artwork.
- Mobile hero typography: reduced the UX/UI eyebrow's visual footprint and made AX/DX title line spacing consistent.
- Disabled the mobile image clipping reveal so the profile/project image does not remain visually masked on the first interaction.
- Added footer space so final links can scroll clear of floating guide buttons.

## Validation

`node tests/content.cjs`, `node tests/ai-operator.cjs`, `node tests/print.cjs`, `node --check script.js`, and `git diff --check` pass. Existing desktop theme, project content and PDF assets were preserved. The independent print stylesheet/template were not changed.
