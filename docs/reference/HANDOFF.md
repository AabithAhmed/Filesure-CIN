# CIN checker: handoff plan

Planning and design were done with Claude. Coding continues in ChatGPT.
Attach this file with `check.ts`, `codes.ts` and `check.test.ts`.

## 1. Brief
- FileSure take-home. Deadline: **Sat 2 Jan 2027, 11:59 pm IST**.
- Paste CINs/LLPINs, one per line. For each: valid or not (exactly why), company or LLP, listed or unlisted, state, year, company type.
- Open to anyone, no sign-in, clear on first use, works on phone and laptop.
- Handles empty, wrong and very long input.
- Small formatting mistakes are fixed, and each fix is shown.
- Must be easy to change live in the next round.

## 2. Stack
- Angular (current stable version, standalone components, signals), TypeScript, plain CSS with variables.
- No backend, no SSR, no UI library. The list never leaves the browser.
- Tests: the Angular CLI's default runner. Hosting: GitHub Pages.

## 3. Architecture
```
src/app/
  core/            pure TypeScript, no Angular imports
    codes.ts       state and company type codes
    check.ts       clean(), PARTS, check(), checkList()
    check.test.ts
    export.ts      results to CSV
  ui/
    input-panel    textarea, example, check, clear
    summary-bar    counts that also filter
    result-list    renders results
    result-item    one number, its fixes, errors and details
    format-help    how to read a CIN
  app.component    holds state and connects the parts
```
Data flow: text → `checkList()` → `Result[]` signal → filter → screen.

Rules:
1. UI never validates anything; only `core/` does.
2. A new code is one line in `codes.ts`. A new rule is one entry or function in `check.ts`.
3. Components get data through inputs and report actions through outputs.
4. Every logic change adds a test.

## 4. Behaviour
**Fix and report:** spaces, lowercase, surrounding punctuation, long dashes, missing LLPIN hyphen.
**Never guess:** O vs 0, I vs 1, missing or extra characters. Show an error instead.
**Invalid:** unknown state or type code, year before 1850 or in the future. Show all errors together.
**Honesty:** say that a valid format does not prove the company exists.

Still to do in `core/`:
- Move files to `src/app/core`. The current imports end in `.ts` and the tests use `node:test`; adapt both to Angular's setup.
- LLP results: listing "Not applicable (LLP)"; state, year "Not in an LLPIN"; type "Limited liability partnership".
- Flag duplicates (after cleaning).
- Friendly message for a foreign company number such as F01234.
- Handle several numbers on one line (show a clear error).
- Verify all codes against official MCA sources. DC, MR, ME, UW, WR are unconfirmed and not included.

## 5. Design
**Idea:** the number explains itself. A valid CIN is shown split into its six parts, each labelled. This is the one distinctive element; keep the rest quiet.

| Token | Value | Use |
|---|---|---|
| page | #F7F9FC | background |
| surface | #FFFFFF | input, results |
| ink | #172033 | text |
| muted | #566078 | help text |
| blue | #1F4FD1 | main button, focus |
| green / amber / red | #17734A / #8A5A00 / #B3261E | valid / fixed / invalid |

Type: IBM Plex Sans for text, IBM Plex Mono for the numbers only. Body 16px; spacing steps 4, 8, 16, 24, 40.

Layout (one column, max about 880px, left aligned):
```
Check CINs and LLPINs
Paste one per line. Nothing is uploaded.
[ textarea                                   ]
[Check numbers]  [Try an example]  [Clear]
12 checked | 9 valid | 2 fixed | 3 invalid
result
result
How to read a CIN
```
- On phones: parts wrap into a two-column grid, buttons are full width, no sideways scrolling.
- Status uses words and colour, never colour alone.
- Visible keyboard focus; labelled textarea.

**States**
| Input | Screen |
|---|---|
| Empty | "Paste at least one number", plus the example button |
| Wrong | Which characters, what was found, what was expected |
| Very long (1000+) | Show counts for all, render 100 results with "Show more"; long lines wrap |

Extras, only after the above works: copy results, download CSV.

## 6. Work order
| Step | Build | Done when |
|---|---|---|
| 1 | Angular project, move `core/` | All tests pass |
| 2 | Finish the `core/` to-dos | New tests pass |
| 3 | Input and plain result list | Example works end to end |
| 4 | Design, summary, filters | Good at 360px and 1440px |
| 5 | Empty, wrong, long states | Test list below passes |
| 6 | Deploy, README, chats | Link opens in a private window |
| 7 | Video | Under 10 minutes, unscripted |

Aim: steps 1–3 on 30 Dec, 4–5 on 31 Dec, 6–7 on 1 Jan.

## 7. Test list
- `L17110MH1973PLC019786` → valid
- `  l17110 mh1973plc019786, ` → valid, fixes shown
- `aaa1234` → valid LLPIN, hyphen added
- `X17110ZZ2099PLC019786` → three errors
- `L1711OMH1973PLC019786` → invalid, not auto-corrected
- `F01234`, empty box, blank lines, duplicates, 5,000 lines

## 8. Working rules for ChatGPT
- One step at a time. Before coding, say which files will change and why.
- Keep the architecture above. Ask before adding a library.
- After each step, say how to test it, and explain it in simple English.
- Say when you are unsure. Do not invent codes or rules.

## 9. Submission
Live link, public GitHub repo, video, and **every AI chat** (this Claude chat and all ChatGPT chats) exported unedited as Markdown into `ai-chats/`. Do not ask an AI to rewrite a chat, and do not script the video.
