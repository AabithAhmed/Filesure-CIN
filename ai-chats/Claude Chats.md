# Starting the first round

**Exported with:** [AI Chat Exporter](https://aichatexporter.website)  
**Source:** Claude  
**Date:** 1/2/2027, 12:42:27 AM  
**Link:** [https://claude.ai/chat/6a6ea4bf-d6b6-3a1c-8415-148c0dababd6](https://claude.ai/chat/6a6ea4bf-d6b6-3a1c-8415-148c0dababd6)  
**Model:** claude-sonnet-5-6  
**Method:** API  

## Prompt:
ok cluade...i g0t into this forst round understand this very well and lets begin working on this

### Pasted content · 4.8 KB · 60 lines
````
[1](https://careers.filesure.in/project)
The project
[2](https://careers.filesure.in/project/send)
Send your work
CIN checker
Thank you for applying to FileSure. This is your take-home project: one task, about 3 hours.

FileSure (filesure.in) holds the official records of every Indian company and LLP: master data, directors, financials, filings and the original MCA documents. A small team builds it with the best AI tools available.

Use AI. We expect it. Claude, ChatGPT, Cursor, Copilot, anything you like. We are not testing whether you can work without AI. We are testing how well you work with it: how you prompt it, how you check it, and what you make with it.

There is one task. It takes about 3 hours. Send everything from the [Send your work](https://careers.filesure.in/project/send) tab by Saturday, 2 January at 11:59 pm India time.

The task: build a CIN checker
Every Indian company has a 21-character Corporate Identity Number (CIN), for example L17110MH1973PLC019786. Every LLP has an LLPIN, for example AAA-1234. Build a web page where someone pastes a list of CINs and LLPINs, one per line, and gets back what each one means:

Valid or not (and if not, exactly what is wrong)
Company or LLP
Listed or unlisted
State
Year of incorporation
Company type (public, private, one-person company, government company, …)
Research the CIN format yourself. Then put the page online on any free host (GitHub Pages, Vercel, Netlify, …).

How we assess the project. AI steering 35 points, system architecture 20, functionality 20, presentation 15 and design 10. We use automated checks and AI to assess submissions and rank qualified projects for interview slots. Design it as if it were going live on filesure.in tomorrow, for CAs, lawyers and business owners. We will judge:

How clear and pleasant it is to use, the first time, with no instructions
Layout, typography, spacing and colour
How it looks and works on a phone as well as on a laptop
What it shows when the input is empty, wrong, or very long
What to send
Live link to the page. It must open for anyone, without signing in.
Code repository. A public GitHub link, with all your code pushed.
Your full AI chats. Every conversation you had with AI for this task, unedited. We read them to see how you prompt. For Claude.ai or ChatGPT, share links to the chats, and also save each chat as a Markdown file (.md) in a folder named ai-chats in your repository. Use a chat-export browser extension: it saves the whole chat as Markdown in one click. We need Markdown, not PDF or screenshots. Open the file and check it shows your own messages in full. Don’t ask the AI to write out the chat for you: that is a rewrite, not the chat. We can’t always open share links, and a chat we can’t read counts as not sent. For Claude Code, Cursor or another editor, export the chat history into that same folder.
A video where you show us your project, as you would in a live interview. About 5 minutes, 10 at most. How to make it is just below.
Without the AI chats and the video, the project is not reviewed.

The video: show us your project, as you would in a live interview
Imagine we are sitting across from you and we say, “Show us what you built.” Share your screen, turn your camera on, and talk us through it. About 5 minutes is enough, 10 at most.

We’d like to hear the story of your project:

What you built. Open the page and use it, the way a customer would.
How the parts connect. Trace one example from input to result. What could go wrong and how would you check it? You can use AI throughout. You don’t need to write or explain individual lines of code.
The decisions you made. What did you choose, and why? What did you decide against?
How you steered the AI. What did you ask for, and where did you have to change its direction?
What the AI got wrong. Show us a real example.
How you fixed it. How did you notice, and what did you do?
Talk to us, don’t read to us. In an interview you wouldn’t read your answers from a page, so please don’t do it here, and don’t ask AI to write a script. A few points on paper are fine. So are pauses, small mistakes and simple English. You built this, so nobody can explain it better than you.

If you read from a script, we can’t take your project forward, because we can’t tell what you understand.

The next round: live, with your AI tools
If we shortlist you, we meet for 30 minutes on a video call. You share your screen, and we ask you to change something in your own page, live, using whatever AI tools you like, while you talk us through it.

What we look at
Does it work? We’ll paste in tricky numbers.
Is it well designed? Would a first-time visitor understand it and enjoy it?
How do you prompt? Clear asks, good context, steering the AI when it goes wrong, not just accepting its first answer.
Do you understand what you built? Can you explain it simply?
````

## Response:
<think>
Planning the take-home assignment around the Saturday deadline.
Explaining the task and the CIN format.

Checking other applicants' public repositories.
Weighing the single source and planning the reply.
</think>

Congrats on getting this round! You have until **Saturday 2 January, 11:59 pm IST**, which is enough for a 3-hour task.

## What they're really testing
AI steering is worth 35 points, the most of any part. So don't just ask for "a CIN checker" and submit what comes out. Decide things, check them, and be able to explain them. **This chat counts as part of your submission**, so save it unedited.

## The format
Take `L17110MH1973PLC019786`:

| Part | Value | Meaning |
|---|---|---|
| 1 letter | L | Listed (U = unlisted) |
| 5 digits | 17110 | Industry code |
| 2 letters | MH | State |
| 4 digits | 1973 | Year of incorporation |
| 3 letters | PLC | Company type (public) |
| 6 digits | 019786 | Registration number |

An **LLPIN** (`AAA-1234`) is 3 letters and 4 digits. It has no listing status, industry code or state code, and no year either.

## Traps they may test
- **Some states have two codes:** OR/OD, TG/TS and UR/UT.
- **Possible new codes:** one guide says CINs from February 2026 can carry DC, MR, ME, UW and WR. We should confirm this from an official source.
- **Company types:** there are more than private and public, such as NPL, SGC, GOI, FTC, GAP and GAT.
- **A correct format doesn't prove the company exists.** The page should say so.
- **Messy input:** lowercase, spaces, blank lines, duplicates, long dashes and 5,000 lines.

My search also turned up other people's public repos for this same task. Don't copy them, because you'd struggle to explain someone else's decisions in the live round.

## Plan
1. Confirm the codes and write down the sources.
2. Build the checking logic on its own and test it.
3. Build the page: summary counts, one clear result per line, works on a phone.
4. Deploy, try to break it, then record the video.

I suggest **plain HTML, CSS and JavaScript on GitHub Pages**. There's no server, the pasted list stays in the browser, and it's easy to explain.

## Your turn
Tell me in your own words:
1. Are you happy with plain JavaScript, or do you want a framework you know better?
2. If a line has a small mistake, like lowercase or a missing hyphen in an LLPIN, should the page **fix it and say so**, or **mark it invalid**?
3. Who is the main user: a CA checking 200 numbers, or a business owner checking one?

## Prompt:
since they will check all these 

* How clear and pleasant it is to use, the first time, with no instructions
* Layout, typography, spacing and colour
* How it looks and works on a phone as well as on a laptop
* What it shows when the input is empty, wrong, or very long i need a proper framework which can be used well for this environment 

the page should fix it and say so and also it shuld mention the details too

consider thisnas a open tool for anybody can use it 

the main thing is on the final round i may have to change some thing in this very project in front of the staffs so i want the codebase and th4e architecture to be flexible enough to make fasst changes withoout breaking the existing code and workflow

## Response:
<think>
Choosing the framework and architecture.
Weighing whether to build the core now.
Setting up the core logic with tests.
</think>

I'll build the checking logic first, kept separate from the screen, so you can change one part live without breaking the rest.

**Generated files:**
- `check` _(text/vnd.trolltech.linguist)_ — `/mnt/user-data/outputs/core/check.ts`
- `codes` _(text/vnd.trolltech.linguist)_ — `/mnt/user-data/outputs/core/codes.ts`
- `check.test` _(text/vnd.trolltech.linguist)_ — `/mnt/user-data/outputs/core/check.test.ts`

The checking logic is written, and its 6 tests pass. The screen isn't built yet.

**Framework: Angular.** You've already built with it, which matters most when you're changing code in front of the staff. No server or SSR is needed here.

**Architecture**

| Layer | File | Change you'd make there |
|---|---|---|
| Codes | `codes.ts` | Add a state or company type (one line) |
| Rules | `check.ts` | Change how input is fixed or checked |
| Tests | `check.test.ts` | Prove nothing else broke |
| Screen (next) | Angular components | Change layout, filters or export |

The logic doesn't depend on Angular, so a design change can't break the checking.

**Choices I made that you should confirm or overrule**
- It fixes only formatting: spaces, capitals, punctuation, dashes and a missing LLPIN hyphen.
- It **won't** turn the letter O into zero. That would be guessing, and could point a CA to the wrong company.
- An unknown state or company type code makes the number invalid.
- The year must be between 1850 and the current year.

**Still unverified:** the code lists come from my general knowledge and third-party guides, not an official MCA list. I left out DC, MR, ME, UW and WR, so those would currently show as invalid. Please look for an official MCA notice about them. It could also make a good "what the AI got wrong or wasn't sure of" moment for your video, if it turns out to matter.

**Before we build the screen**, open `check.ts` and tell me in your own words what `clean` and `PARTS` do. If anything is unclear, ask. It's your best practice for the live round.

## Prompt:
ok this is good for a base layout for the actual tool i wanna build...now i understand the flow and architecture we have to build now give me everything we have to build with a proper architecture and work flow i wanna move this into chatgpt and continue working on there

i wanna use you for the plan,guide and design and gpt to code

## Response:
<think>
Preparing a handoff document for ChatGPT.
Deciding whether to create a markdown file.
Checking the handoff file's code and imports.

Designing the visual identity for the certificate format.
</think>

I'll put the whole plan, architecture, design and workflow into one handoff file for ChatGPT.

**Generated file:**
- `HANDOFF` _(text/markdown)_ — `/mnt/user-data/outputs/HANDOFF.md`

`HANDOFF.md` has the brief, architecture, behaviour rules, design, work order and test list.

**To move over**
1. Start a new ChatGPT chat and attach `HANDOFF.md`, `check.ts`, `codes.ts` and `check.test.ts`.
2. In your own words, tell it the goal, ask it to read everything, and ask it to point out anything unclear or wrong **before** writing code.
3. Then do one step at a time, test it yourself, and commit after each step. Small commits let you undo a bad change quickly.

**Bring these back to me**
- screenshots on phone and laptop, for design review
- anything GPT suggests that changes the architecture
- code you can't explain

**Don't lose this chat.** Export it as Markdown into `ai-chats/` too, since they ask for every AI conversation about this task. Export it at the end, so later design reviews are included.

Keep a short note whenever the AI gets something wrong: what happened, how you noticed and how you fixed it. You'll need a real example for the video.

## Response:
> **Artifact: HANDOFF**

> # CIN checker: handoff plan
> 
> Planning and design were done with Claude. Coding continues in ChatGPT.
> Attach this file with `check.ts`, `codes.ts` and `check.test.ts`.
> 
> ## 1. Brief
> - FileSure take-home. Deadline: **Sat 2 Jan 2027, 11:59 pm IST**.
> - Paste CINs/LLPINs, one per line. For each: valid or not (exactly why), company or LLP, listed or unlisted, state, year, company type.
> - Open to anyone, no sign-in, clear on first use, works on phone and laptop.
> - Handles empty, wrong and very long input.
> - Small formatting mistakes are fixed, and each fix is shown.
> - Must be easy to change live in the next round.
> 
> ## 2. Stack
> - Angular (current stable version, standalone components, signals), TypeScript, plain CSS with variables.
> - No backend, no SSR, no UI library. The list never leaves the browser.
> - Tests: the Angular CLI's default runner. Hosting: GitHub Pages.
> 
> ## 3. Architecture
> ```
> src/app/
>   core/            pure TypeScript, no Angular imports
>     codes.ts       state and company type codes
>     check.ts       clean(), PARTS, check(), checkList()
>     check.test.ts
>     export.ts      results to CSV
>   ui/
>     input-panel    textarea, example, check, clear
>     summary-bar    counts that also filter
>     result-list    renders results
>     result-item    one number, its fixes, errors and details
>     format-help    how to read a CIN
>   app.component    holds state and connects the parts
> ```
> Data flow: text → `checkList()` → `Result[]` signal → filter → screen.
> 
> Rules:
> 1. UI never validates anything; only `core/` does.
> 2. A new code is one line in `codes.ts`. A new rule is one entry or function in `check.ts`.
> 3. Components get data through inputs and report actions through outputs.
> 4. Every logic change adds a test.
> 
> ## 4. Behaviour
> **Fix and report:** spaces, lowercase, surrounding punctuation, long dashes, missing LLPIN hyphen.
> **Never guess:** O vs 0, I vs 1, missing or extra characters. Show an error instead.
> **Invalid:** unknown state or type code, year before 1850 or in the future. Show all errors together.
> **Honesty:** say that a valid format does not prove the company exists.
> 
> Still to do in `core/`:
> - Move files to `src/app/core`. The current imports end in `.ts` and the tests use `node:test`; adapt both to Angular's setup.
> - LLP results: listing "Not applicable (LLP)"; state, year "Not in an LLPIN"; type "Limited liability partnership".
> - Flag duplicates (after cleaning).
> - Friendly message for a foreign company number such as F01234.
> - Handle several numbers on one line (show a clear error).
> - Verify all codes against official MCA sources. DC, MR, ME, UW, WR are unconfirmed and not included.
> 
> ## 5. Design
> **Idea:** the number explains itself. A valid CIN is shown split into its six parts, each labelled. This is the one distinctive element; keep the rest quiet.
> 
> | Token | Value | Use |
> |---|---|---|
> | page | #F7F9FC | background |
> | surface | #FFFFFF | input, results |
> | ink | #172033 | text |
> | muted | #566078 | help text |
> | blue | #1F4FD1 | main button, focus |
> | green / amber / red | #17734A / #8A5A00 / #B3261E | valid / fixed / invalid |
> 
> Type: IBM Plex Sans for text, IBM Plex Mono for the numbers only. Body 16px; spacing steps 4, 8, 16, 24, 40.
> 
> Layout (one column, max about 880px, left aligned):
> ```
> Check CINs and LLPINs
> Paste one per line. Nothing is uploaded.
> [ textarea                                   ]
> [Check numbers]  [Try an example]  [Clear]
> 12 checked | 9 valid | 2 fixed | 3 invalid
> result
> result
> How to read a CIN
> ```
> - On phones: parts wrap into a two-column grid, buttons are full width, no sideways scrolling.
> - Status uses words and colour, never colour alone.
> - Visible keyboard focus; labelled textarea.
> 
> **States**
> | Input | Screen |
> |---|---|
> | Empty | "Paste at least one number", plus the example button |
> | Wrong | Which characters, what was found, what was expected |
> | Very long (1000+) | Show counts for all, render 100 results with "Show more"; long lines wrap |
> 
> Extras, only after the above works: copy results, download CSV.
> 
> ## 6. Work order
> | Step | Build | Done when |
> |---|---|---|
> | 1 | Angular project, move `core/` | All tests pass |
> | 2 | Finish the `core/` to-dos | New tests pass |
> | 3 | Input and plain result list | Example works end to end |
> | 4 | Design, summary, filters | Good at 360px and 1440px |
> | 5 | Empty, wrong, long states | Test list below passes |
> | 6 | Deploy, README, chats | Link opens in a private window |
> | 7 | Video | Under 10 minutes, unscripted |
> 
> Aim: steps 1–3 on 30 Dec, 4–5 on 31 Dec, 6–7 on 1 Jan.
> 
> ## 7. Test list
> - `L17110MH1973PLC019786` → valid
> - `  l17110 mh1973plc019786, ` → valid, fixes shown
> - `aaa1234` → valid LLPIN, hyphen added
> - `X17110ZZ2099PLC019786` → three errors
> - `L1711OMH1973PLC019786` → invalid, not auto-corrected
> - `F01234`, empty box, blank lines, duplicates, 5,000 lines
> 
> ## 8. Working rules for ChatGPT
> - One step at a time. Before coding, say which files will change and why.
> - Keep the architecture above. Ask before adding a library.
> - After each step, say how to test it, and explain it in simple English.
> - Say when you are unsure. Do not invent codes or rules.
> 
> ## 9. Submission
> Live link, public GitHub repo, video, and **every AI chat** (this Claude chat and all ChatGPT chats) exported unedited as Markdown into `ai-chats/`. Do not ask an AI to rewrite a chat, and do not script the video.

