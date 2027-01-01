# Analyse Build Plan

**Exported with:** [AI Chat Exporter](https://aichatexporter.website)  
**Source:** ChatGPT  
**Date:** 1/2/2027, 12:42:10 AM  
**Link:** [https://chatgpt.com/c/6b352880-a724-83ec-86f4-00115d2db2b6](https://chatgpt.com/c/6b352880-a724-83ec-86f4-00115d2db2b6)  
**Model:** gpt-6-2-thinking-wm  
**Method:** API  

## Prompt:
i wanna build this toll
before starting this work i want you to analyze the given file the architecture , the plan, workflow and check for any errors or any room for improvement 

then gather the necessary data to for resources to use on thiis tool

[Attached: HANDOFF.md, check.ts, codes.ts, check.test.ts]

## Response:
<think>
**Searched 15 websites**

**Consolidating review findings**
I’m preparing the handoff around confirmed format issues, historical CIN-code handling, uncertain foreign-company patterns, and deterministic testing concerns. I’ll separate verified corrections from assumptions that still need authoritative confirmation.

**Verifying registration formats**
I’m narrowing the review to authoritative MCA records. LLPIN patterns appear more specific than the current check, while CIN industry codes are historical; I’ll avoid enforcing newer classifications and flag uncertain foreign-company formats.

**Verified registration formats**

**Auditing identifier validation**
I’m checking the cleaning order, LLPIN and CIN formats, and the state-code list against authoritative references. I’m also flagging whether industry-code validation checks only shape or actual assigned codes.

**Audited identifier validation**

Worked for 34s
</think>

I've reviewed all four uploaded files: `HANDOFF.md`, `check.ts`, `codes.ts`, and `check.test.ts`.

My recommendation is to **keep the proposed architecture, but fix and verify the core validation rules before building the UI.** The project has a good foundation. However, there are some important correctness, maintainability, and testing issues that should be addressed before implementation.

I'll separate this review into:

1. Architecture and design assessment.
2. Code-level errors and potential bugs.
3. Improvements to the workflow and validation engine.
4. Official data sources and technical resources.
5. Recommended implementation plan and priorities.

# 1. Project overview

The project is a browser-based CIN/LLPIN checker for the FileSure take-home assignment.

Its main purpose is to let users paste multiple Indian company identification numbers and receive:

- Valid or invalid status.
- Exact reasons for invalidity.
- Company or LLP classification.
- Listed or unlisted status.
- State, incorporation year and company type, where applicable.
- Formatting corrections, with every correction disclosed.
- Duplicate detection.
- Exportable results.

The proposed technology stack is:

| Layer | Technology |
|---|---|
| Framework | Angular |
| Language | TypeScript |
| UI architecture | Standalone components |
| State | Angular signals |
| Styling | Plain CSS |
| Testing | Angular CLI test runner |
| Hosting | GitHub Pages |
| Backend | None |

**Architecture verdict:** Good choice for this assignment.

Keeping validation independent of Angular is particularly valuable. It makes the logic easier to test, maintain, and potentially reuse in another application.

# 2. Architecture review

The proposed architecture is sensible:

<CodeBlock language="text" editable>
src/app/
├── core/
│   ├── codes.ts
│   ├── check.ts
│   ├── check.test.ts
│   └── export.ts
│
├── ui/
│   ├── input-panel/
│   ├── summary-bar/
│   ├── result-list/
│   ├── result-item/
│   └── format-help/
│
└── app.component.ts
</CodeBlock>

### Data flow

<CodeBlock language="mermaid" editable>
flowchart TD
    A["User pastes CINs / LLPINs"] --> B["Input component"]
    B --> C["App component"]
    C --> D["Core validation engine"]
    D --> E["Result objects"]
    E --> F["Angular signals"]
    F --> G["Summary and filters"]
    F --> H["Result list"]
    H --> I["Individual result"]
    I --> J["Corrections, errors and details"]
    E --> K["CSV export"]
</CodeBlock>

This separation is correct.

### What I would retain

- Pure TypeScript validation functions.
- A single source of truth for code mappings.
- Components receiving data through inputs.
- Components communicating actions through outputs.
- Tests for every new validation rule.
- No backend or unnecessary external dependencies.
- A clear distinction between format validity and actual company existence.

### What I would improve

**A. Separate parsing from validation.**

Currently, `check()` performs cleaning, classification, length checks and validation.

For easier maintenance, I would eventually separate these responsibilities:

- `clean.ts`: safe formatting corrections.
- `parse.ts`: identify CIN, LLPIN or unknown format.
- `validate-cin.ts`: validate CIN sections.
- `validate-llpin.ts`: validate LLPIN structure.
- `check.ts`: coordinate the process.
- `codes.ts`: authoritative code mappings.

This is a maintainability improvement, not a requirement to create unnecessary files immediately.

**B. Introduce a structured validation result.**

Instead of relying exclusively on strings inside `errors`, consider structured error objects containing:

- Error code.
- Field name.
- Character position.
- Actual value.
- Expected value.
- Human-readable message.

This makes future UI changes much easier without changing validation logic.

# 3. Code-level review

I found several issues worth resolving before moving the code into Angular.

## A. `check.ts`

| Area | Finding | Priority |
|---|---|---|
| CIN length | Correctly checks 21 characters | Good |
| CIN sections | Correct positional structure | Good |
| Listing status | Checks L/U correctly | Good |
| Industry code | Checks five digits, not whether the code is recognized | Medium |
| State code | Depends on an unverified mapping | High |
| Year | Checks 1850 through current year | Medium |
| Company type | Depends on an unverified mapping | High |
| LLPIN | Recognizes a basic three-letter/four-digit structure | Medium |
| Error reporting | Reports multiple CIN section errors together | Good |
| Duplicate detection | Not implemented | High |
| Multiple numbers per line | Not implemented | Medium |

### Important issue 1: Format validity versus registration validity

Your code currently checks whether a number has a plausible structure.

For example:

`L17110MH1973PLC019786`

A structurally valid CIN does not necessarily mean that the company exists or is currently registered in an active status.

The handoff correctly recognizes this distinction.

I recommend making the result terminology explicit:

- Format valid.
- Format invalid.
- Registration not verified.

Do not show a company as officially verified unless the MCA registry has actually been consulted.

### Important issue 2: Industry codes

Currently:

```ts
read: (s: string) => (/^\d{5}$/.test(s) ? s : undefined)
```

This accepts any five-digit number.

That means an arbitrary five-digit value could pass the industry-code check.

**Improvement:** Build a verified NIC code dataset and distinguish between:

1. Five-digit numeric format.
2. Recognized NIC code.
3. Unrecognized or unsupported NIC code.

We need to establish which NIC classification and historical versions apply before enforcing the second check. The CIN structure itself uses a five-digit industry identifier. <Cite refs={["turn113010search52","turn113010search3"]}/>

### Important issue 3: Year validation

Current logic:

```ts
+s >= 1850 && +s <= year
```

This is reasonable as a sanity check, but it is not an official registry verification rule.

I would keep it as a documented application-level rule, rather than presenting 1850 as an MCA requirement.

Also, use a single injected or explicitly supplied reference year for a complete batch. This makes tests deterministic and avoids different results if a batch runs across a calendar-year boundary.

### Important issue 4: LLPIN classification

The current logic:

```ts
if (/^[A-Z]{3}-\d{4}$/.test(value))
```

Recognizes the expected shape, but the LLP result does not include the explicit details required by the assignment.

The handoff already identifies this unfinished requirement.

The LLP result should consistently contain:

- Kind: LLP.
- Listing status: Not applicable.
- State: Not encoded in LLPIN.
- Year: Not encoded in LLPIN.
- Type: Limited liability partnership.

One additional distinction: do not assume that an LLPIN format check confirms that the LLP is registered.

## B. `codes.ts`

This file deserves particular attention because incorrect reference data can make an otherwise correct validation engine produce incorrect answers.

### Issues I identified

1. Both `OD` and `OR` map to Odisha.
2. Both `TG` and `TS` map to Telangana.
3. Both `UT` and `UR` map to Uttarakhand.
4. Both `DN` and `DD` are present as historical territorial codes.
5. `PN` and `TZ` are special registrar-related entries whose use in CINs needs official confirmation.
6. The company-type descriptions should be checked against actual MCA CIN conventions.
7. There is no version or source information for the mappings.

Some aliases may be historically legitimate. They should not automatically be removed, but neither should they automatically be accepted for all CINs.

### My recommendation

Give every mapping a documented provenance:

```ts
export interface ReferenceCode {
  label: string;
  source: string;
  status: 'verified' | 'historical' | 'unconfirmed';
}
```

This is a suggested design, not a claim that all codes have already been verified.

Also, keep historical and current codes distinguishable. That will make it much easier to explain why a particular code was accepted.

## C. `clean()` — formatting corrections

Your safety principle is excellent:

> Fix formatting, never guess which letter or digit was intended.

However, I would add tests for:

- Multiple punctuation marks.
- Leading and trailing Unicode spaces.
- Tabs.
- Long dashes.
- Hyphens in unexpected positions.
- Repeated hyphens.
- Unicode letters and numbers.
- Empty strings.
- Extremely long input.

One important improvement: make sure the application can explain every correction individually and preserve the original input.

## D. `checkList()`

Current implementation:

```ts
export const checkList = (text: string) =>
  text.split(/\r?\n/).filter(line => line.trim()).map(line => check(line));
```

This is clean and simple, but it does not yet handle:

- Duplicate values after cleaning.
- Multiple identifiers on one line.
- Line numbers.
- Very large batches efficiently.
- An explicit input limit or resource policy.

I recommend including `lineNumber` in each result and adding duplicate information separately from validity.

For example, two identical valid CINs should not become invalid merely because they are duplicated.

## E. `check.test.ts`

The tests are a good starting point, but six tests are not enough for the complete assignment.

There is also an important migration issue:

- The current tests use `node:test`.
- The handoff specifies Angular CLI's default test runner.

These must be reconciled during Step 1. We should not assume the existing tests will run unchanged in the new Angular project.

The test for the invalid CIN is useful because it checks that multiple errors are reported together. However, we should add separate assertions for each error category, not just the total number of errors.

---

# 4. Official data and resources research

I checked MCA-related documentation and government data sources.

The most useful discovery is that we have an official source for understanding the CIN structure and another source for investigating actual registered-company records.

## Resource 1: CIN structure

<row align=start gap={3}>
  <AsyncImage query="Ministry of Corporate Affairs India official emblem logo" aspectRatio="1:1" maxWidth="76px"/>
  <box flex="1" gap={1}>
    **<Entity value="Ministry of Corporate Affairs" category="organization" disambig="Government of India ministry responsible for corporate affairs"/>**

    <badge color="success">Official government source</badge>
    <text color="secondary" size="xs">CIN metadata and structure</text>
    <Link ref="turn113010search52" title="MCA Corporate Data Management metadata PDF"/>
  </box>
</row>

The metadata documents the six CIN components:

| Position | Length | Meaning |
|---|---:|---|
| 1 | 1 | Listing status |
| 2–6 | 5 | NIC industry code |
| 7–8 | 2 | State code |
| 9–12 | 4 | Incorporation year |
| 13–15 | 3 | Company type |
| 16–21 | 6 | Registration number |

This confirms the core positional architecture in your `PARTS` array. <Cite refs={["turn113010search52","turn113010search57"]}/>

## Resource 2: Actual company master data

<row align=start gap={3}>
  <AsyncImage query="Open Government Data Platform India data.gov.in logo" aspectRatio="1:1" maxWidth="76px"/>
  <box flex="1" gap={1}>
    **<Entity value="Open Government Data Platform India" category="software" disambig="Government open-data portal"/>**

    <badge color="success">Government data</badge>
    <text color="secondary" size="xs">Company Master Data / ROC-wise records</text>
    <Link ref="turn113010search0" title="ROC-wise Company Master Data"/>
  </box>
</row>

This is particularly valuable for checking real CIN records and their associated Registrar of Companies information.

The dataset description includes CIN, company name, ROC code, category and subcategory. Its listed update date is 13 October 2026, although its accompanying note says the underlying data runs only up to 3 November 2023. That discrepancy means we must check the actual downloadable dataset's coverage before using it as current reference data. <Cite refs={["turn113010search0","turn113010search7"]}/>

**My recommendation:** Use this dataset to validate your reference mappings and build test fixtures, not to claim that every CIN is currently registered.

## Resource 3: National Industrial Classification

<row align=start gap={3}>
  <AsyncImage query="Ministry of Statistics and Programme Implementation Government of India logo" aspectRatio="1:1" maxWidth="76px"/>
  <box flex="1" gap={1}>
    **<Entity value="Ministry of Statistics and Programme Implementation" category="organization" disambig="Government of India statistics ministry"/>**

    <badge color="success">Official government source</badge>
    <Link ref="turn293993search0" title="NIC-2008 code finder"/>
    <Link ref="turn293993search3" title="NIC-2025 code finder"/>
  </box>
</row>

This research revealed an important complication.

India released NIC-2025 on 18 November 2025. It changes the subclass structure from five digits under NIC-2008 to six digits under NIC-2025. <Cite refs={["turn293993search43","turn293993search46"]}/>

However, your CIN architecture uses a five-digit industry field.

**What this means for FileSure:**

Do not replace the CIN industry field with NIC-2025 codes.

Do not assume every CIN's five-digit industry code can be validated against the latest NIC dataset.

Instead:

1. Preserve the five-digit CIN format.
2. Investigate historical NIC classifications used in CIN allocation.
3. Use verified MCA company records as evidence of recognized CIN values.
4. Treat unrecognized industry values cautiously rather than declaring them definitively invalid.

This is one of the most important findings from the research.

## Resource 4: MCA company and LLP master details

<row align=start gap={3}>
  <AsyncImage query="Ministry of Corporate Affairs India MCA official website logo" aspectRatio="1:1" maxWidth="76px"/>
  <box flex="1" gap={1}>
    **MCA Corporate Data Management Portal**

    <badge color="success">Official government source</badge>
    <Link ref="turn113010search1" title="Company and LLP Master Details"/>
    <Link ref="turn113010search2" title="MCA Master Data Services"/>
  </box>
</row>

This is useful for checking:

- Whether a company record exists.
- Whether an LLP record exists.
- Company classification.
- Registration information.
- State and ROC information.

The MCA help documentation also describes searching company and LLP master details using CIN and LLPIN. <Cite refs={["turn113010search54","turn113010search1"]}/>

**Important architectural decision:** Your assignment explicitly requires a browser-only application with no backend. Therefore, I would not introduce live MCA API integration into the initial implementation.

Use MCA as a research and verification resource. Keep the tool's claims limited to structural validation.

## Resource 5: LLPIN documentation

The MCA's official LLP Form 11 instruction kit identifies LLPIN as a required, approved LLP identification number. Its filing documentation also provides actual LLPIN examples. <Cite refs={["turn293993search47","turn293993search11"]}/>

Useful references:

- <Link ref="turn293993search47" title="MCA LLP Form 11 instruction kit"/>
- <Link ref="turn293993search5" title="MCA revised LLP Form 11 FAQs"/>
- <Link ref="turn293993search9" title="MCA LLP Form 3 FAQs"/>

The example `AAA-1111` supports the basic pattern used in your code. However, I would still avoid claiming that every syntactically matching value is an approved LLPIN.

## Resource 6: Foreign company identification

The MCA distinguishes between:

- CIN: Indian company.
- FCRN: Foreign company registration number.
- LLPIN: Indian LLP.
- FLLPIN: Foreign LLP.

This terminology is confirmed in MCA documentation. <Cite refs={["turn293993search6","turn113010search2"]}/>

For the `F01234` example in your handoff, a friendly foreign-registration-number message is sensible.

However, we should not implement a complete FCRN validation rule until its actual format has been established from authoritative documentation.

---

# 5. Data collection plan

Here is how I would organize the reference data used by the tool.

| Dataset | Source | Intended use |
|---|---|---|
| State codes | MCA records and official documentation | CIN state interpretation |
| Company type codes | MCA documentation and verified CIN samples | Company classification |
| Industry codes | MoSPI NIC archives and MCA records | Industry recognition |
| LLPIN patterns | MCA LLP forms and records | LLPIN structural checks |
| Real CIN examples | MCA / Government open data | Regression tests |
| Foreign number identifiers | MCA documentation | Friendly classification |
| Historical codes | Historical MCA records | Backward compatibility |

### Data we should not invent

The following mappings need more investigation before they become authoritative:

- DC
- MR
- ME
- UW
- WR
- PN
- TZ

The first five are explicitly identified as unconfirmed in your handoff. The last two are present in your code but also need verification.

I would create a separate research file:

```text
src/app/core/data/
├── states.ts
├── company-types.ts
├── nic-codes.ts
└── reference-sources.ts
```

Each dataset should have:

- Code.
- Description.
- Source.
- Verification status.
- Historical/current classification, where established.

This will make updating the tool much easier.

---

# 6. Improvements I recommend

These are the improvements I would prioritize without unnecessarily expanding the scope.

| Improvement | Why it matters | Priority |
|---|---|---|
| Correct and verify code mappings | Prevent false results | Critical |
| Separate format and registry validity | Avoid misleading users | Critical |
| Improve LLP result details | Required assignment behaviour | High |
| Duplicate detection | Required assignment behaviour | High |
| Structured errors | Better explanations and future UI | High |
| Deterministic testing | Reliable automated tests | High |
| Input resource limits | Protect performance | High |
| Handle multiple IDs per line | Clearer user feedback | Medium |
| Foreign number detection | Better user experience | Medium |
| CSV export | Useful additional functionality | Low |
| Copy results | Useful additional functionality | Low |

## One additional improvement: performance

Your assignment explicitly mentions 5,000 lines.

I recommend:

- Process all entries in the validation engine.
- Keep the result data available.
- Initially render only 100 entries.
- Add a Show more control.
- Avoid recreating all result objects when changing filters.
- Use Angular tracking by a stable result ID or line number.

This is preferable to limiting the actual validation to 100 entries.

# 7. Revised architecture

I would retain your existing architecture but make its responsibilities more explicit.

<CodeBlock language="text" editable>
src/app/
│
├── core/
│   ├── check.ts
│   ├── clean.ts
│   ├── parse.ts
│   ├── validate-cin.ts
│   ├── validate-llpin.ts
│   ├── types.ts
│   ├── export.ts
│   │
│   ├── data/
│   │   ├── states.ts
│   │   ├── company-types.ts
│   │   ├── nic-codes.ts
│   │   └── reference-sources.ts
│   │
│   └── tests/
│       ├── clean.test.ts
│       ├── cin.test.ts
│       ├── llpin.test.ts
│       ├── codes.test.ts
│       └── list.test.ts
│
├── ui/
│   ├── input-panel/
│   ├── summary-bar/
│   ├── result-list/
│   ├── result-item/
│   └── format-help/
│
├── app.component.ts
│
└── app.config.ts
</CodeBlock>

This is the target architecture, not a requirement to create all these files in the first step.

One thing I would avoid: introducing NgRx, a database, a backend, a component library, or an external validation service. None is necessary for this assignment.

# 8. A critical finding about historical state codes

There is one nuance worth emphasizing before we finalize `codes.ts`.

MCA publications use different state abbreviations in different contexts and periods.

For example:

- `CG` appears in MCA state abbreviation tables for Chhattisgarh.
- `CT` appears in an actual Chhattisgarh company's CIN: `U45203CT1978SGC001853`.
- `OD` and `TS` appear in MCA publications.
- Older references also contain `OR` and `TG`.

Sources: <Cite refs={["turn901354search18","turn901354search22","turn901354search19","turn901354search21"]}/>

This demonstrates why simply replacing older codes with newer abbreviations could break historical CIN recognition.

**My recommendation:** Treat state codes as a historical reference dataset, not just a list of today's state abbreviations.

We should verify each code against actual MCA CIN records and preserve confirmed historical codes.

---

# 9. Revised development workflow

I would slightly adjust the original seven-step workflow.

<list connector="solid" marker="number" gap={3}>
  <list-item>
    **Foundation and project setup**

    Create the Angular project, configure TypeScript, move the existing core files and get the tests running.

    <badge color="success">First priority</badge>
  </list-item>
  <list-item>
    **Complete the validation engine**

    Fix reference data, improve cleaning, implement LLPIN details, duplicate detection and multi-number-per-line handling.

    Establish the distinction between format validation and registry verification.
  </list-item>
  <list-item>
    **Build the basic interface**

    Input panel, example button, validation button and result list.

    Get the complete workflow working before spending time on visual polish.
  </list-item>
  <list-item>
    **Build the final design**

    Summary counts, filters, labelled CIN sections, responsive layout and accessible status indicators.
  </list-item>
  <list-item>
    **Test edge cases**

    Empty input, malformed input, 5,000 lines, duplicates, Unicode formatting and mobile responsiveness.
  </list-item>
  <list-item>
    **Deployment and documentation**

    GitHub Pages, README, deployment verification and private-window testing.
  </list-item>
  <list-item>
    **Submission preparation**

    Unscripted demonstration video and the required unedited AI conversation exports.
  </list-item>
</list>

The original deadline is 2 January 2027 at 11:59 pm IST. The handoff's target is to finish deployment and video preparation by 1 January.

I would preserve that deadline and avoid adding features that don't directly support the assignment.

# 10. Final assessment

<box border radius="lg" gap={3} padding={3}>
  **Project readiness assessment**

  <row justify="between">
    Architecture

    <badge color="success">Good</badge>
  </row>
  <row justify="between">
    Technology selection

    <badge color="success">Good</badge>
  </row>
  <row justify="between">
    Existing validation logic

    <badge color="warning">Needs work</badge>
  </row>
  <row justify="between">
    Reference datasets

    <badge color="warning">Needs verification</badge>
  </row>
  <row justify="between">
    Test coverage

    <badge color="warning">Incomplete</badge>
  </row>
  <row justify="between">
    UI implementation

    <badge color="secondary">Not started</badge>
  </row>
  <row justify="between">
    Deployment

    <badge color="secondary">Not started</badge>
  </row>
  <divider color="subtle"/>
  **Overall:** Good foundation, but the core validation and reference data need attention before the interface is built.
</box>

## 11. Resources to keep available

Here is the consolidated reference library for development.

| Resource | Link |
|---|---|
| MCA CIN metadata | <Link ref="turn113010search52" title="CIN structure"/> |
| MCA master data | <Link ref="turn113010search1" title="Company / LLP records"/> |
| Government company dataset | <Link ref="turn113010search0" title="ROC-wise data"/> |
| NIC-2008 | <Link ref="turn293993search0" title="NIC reference"/> |
| NIC-2025 | <Link ref="turn293993search3" title="Latest classification"/> |
| MCA LLP documentation | <Link ref="turn293993search47" title="LLP Form 11"/> |
| MCA company incorporation | <Link ref="turn113010search3" title="SPICe+ documentation"/> |
| MCA CIN examples and state abbreviations | <Link ref="turn901354search19" title="MCA publication"/> |

---

# 12. What I suggest we do next

I recommend that we start with **Step 1: Project foundation and core validation preparation**.

Before writing any code, let's agree on the implementation boundaries:

- Preserve Angular, standalone components and signals.
- Preserve pure TypeScript core logic.
- No backend.
- No external UI library.
- No unnecessary dependencies.
- Verify codes rather than inventing them.
- Every logic change gets tests.
- One development step at a time.

**Files expected to change in the first implementation step:**

| File | Reason |
|---|---|
| `check.ts` | Prepare for Angular-compatible core validation |
| `check.test.ts` | Adapt existing tests to the chosen Angular test runner |
| `codes.ts` | Only if a verified correction is established |
| `package.json` | Angular project and test configuration |

I have not modified any of your files yet.

**One decision before we begin:** Do you want to keep the original architecture almost exactly as written, making only necessary corrections, or adopt the slightly more modular architecture I proposed above?

My recommendation is the modular version, while keeping the implementation small enough to meet the deadline.

## Prompt:
ok lets go with the modular version but make sure that it is flexible enough to amke change in the future

## Response:
<think>
Worked for a couple of seconds
</think>

Perfect. We'll go with the **modular architecture**, but with one important design principle:

> Build FileSure so that adding, changing or replacing validation rules, reference datasets, and UI features in the future does not require rewriting the entire application.

We want flexibility without unnecessary complexity. This is especially important because the assignment may evolve during the next round.

# 1. Final architecture for FileSure

This is the architecture I recommend we follow.

<CodeBlock language="text" editable>
filesure/
│
├── src/
│   ├── app/
│   │   │
│   │   ├── core/
│   │   │   ├── models/
│   │   │   │   ├── result.model.ts
│   │   │   │   ├── validation-error.model.ts
│   │   │   │   └── reference-data.model.ts
│   │   │   │
│   │   │   ├── cleaning/
│   │   │   │   └── clean.ts
│   │   │   │
│   │   │   ├── parsing/
│   │   │   │   └── parse.ts
│   │   │   │
│   │   │   ├── validators/
│   │   │   │   ├── validate-cin.ts
│   │   │   │   ├── validate-llpin.ts
│   │   │   │   └── validate-foreign.ts
│   │   │   │
│   │   │   ├── data/
│   │   │   │   ├── states.ts
│   │   │   │   ├── company-types.ts
│   │   │   │   ├── nic-codes.ts
│   │   │   │   └── reference-sources.ts
│   │   │   │
│   │   │   ├── services/
│   │   │   │   └── validation.service.ts
│   │   │   │
│   │   │   ├── check.ts
│   │   │   └── export.ts
│   │   │
│   │   ├── ui/
│   │   │   ├── input-panel/
│   │   │   ├── summary-bar/
│   │   │   ├── result-list/
│   │   │   ├── result-item/
│   │   │   └── format-help/
│   │   │
│   │   ├── app.component.ts
│   │   ├── app.config.ts
│   │   └── app.routes.ts
│   │
│   ├── styles.css
│   └── index.html
│
├── public/
│
├── angular.json
├── package.json
├── tsconfig.json
└── README.md
</CodeBlock>

# 2. How we make it future-proof

There are five architectural decisions I want us to follow.

### A. Independent validators

Each identifier type gets its own validator.

For example:

```ts
validateCIN(value)
validateLLPIN(value)
validateForeignNumber(value)
```

If MCA changes a rule for LLPINs, we won't need to modify CIN validation.

### B. Centralized reference data

No hardcoded state or company-type descriptions inside validators.

Instead:

```ts
STATES['TN']
COMPANY_TYPES['PLC']
```

We can later introduce historical versions and new verified codes without rewriting validation functions.

### C. Structured errors

Instead of storing only error messages, use a reusable structure:

```ts
interface ValidationError {
  code: string;
  field: string;
  message: string;
  actual?: string;
  expected?: string;
  position?: number;
}
```

The UI will display these errors, but the core engine will decide what they mean.

This also allows us to introduce new error messages without rebuilding the UI.

### D. Configurable validation

Eventually, we can support options such as:

```ts
interface ValidationOptions {
  referenceYear: number;
  checkIndustryCode: boolean;
  detectDuplicates: boolean;
}
```

The defaults will be centralized, and tests can override them.

We won't introduce configuration for every tiny operation. Only settings that are likely to change.

### E. Separate reference data from validation logic

This is particularly important.

Imagine MCA introduces a new company-type code.

We should be able to update the reference dataset and its tests without restructuring the application.

---

# 3. Our development rules

These are the rules I'll follow throughout implementation.

1. No unnecessary dependencies.
2. No duplicated validation logic.
3. No direct validation inside UI components.
4. No unverified government codes.
5. Every new validation rule gets tests.
6. Every component has a clear responsibility.
7. Keep functions small and reusable.
8. Preserve backwards compatibility where practical.
9. Don't introduce abstractions without a real use case.
10. Explain every file modification before making it.

# 4. Implementation roadmap

<box border radius="lg" padding={3} gap={3}>
  <title size="lg">FileSure development</title>
  <list connector="solid" marker="number" gap={3}>
    <list-item>
      **Project foundation**

      Angular setup, modular folders, TypeScript configuration and test runner.
      <badge color="success">Next step</badge>
    </list-item>
    <list-item>
      **Core engine**

      Models, cleaning, parsing, CIN validation, LLPIN validation and reference datasets.
    </list-item>
    <list-item>
      **Batch processing**

      Duplicates, line numbers, malformed lines and large input handling.
    </list-item>
    <list-item>
      **UI development**

      Input, results, summary, filters and responsive design.
    </list-item>
    <list-item>
      **Testing and optimization**

      Edge cases, accessibility and performance.
    </list-item>
    <list-item>
      **Deployment**

      GitHub Pages, documentation and submission.
    </list-item>
  </list>
</box>

# 5. Let's start with the foundation

Before changing anything, I need to establish the current project state.

{@body const [status,setStatus] = DIL.useState("not-created")}
{@body const [details,setDetails] = DIL.useState("")}
<box border radius="lg" padding={3} gap={3}>
  **Have you already created the Angular project?**
  <radio-group direction="col" value={status} onChange={setStatus}>
    <radio value="not-created">No, we need to create it from scratch.</radio>
    <radio value="created">Yes, I already have an Angular project.</radio>
    <radio value="existing">I have an existing project with some code.</radio>
  </radio-group>
  <label>Additional details (optional)</label>
  <textarea value={details} onChange={setDetails} placeholder="Project location, Angular version, GitHub repository, etc." rows={2}/>
  <button block onClick={()=>GenUI.issueNewTurn("Project status: "+status+". Additional details: "+details+". Let's begin the foundation step.")}>Continue with project setup</button>
</box>

We'll build this carefully, one step at a time. I want the final result to be a maintainable tool, not just something that passes the take-home demonstration.

## Prompt:
Project status: not-created. Additional details: . Let's begin the foundation step.

## Response:
<think>
**Searched 5 websites**

**Verifying Angular setup**
I’m checking the current Angular release and official setup guidance before outlining the foundation step. I’ll keep this focused on creating the project, selecting compatible defaults, and avoiding premature implementation details.

Worked for 6s
</think>

Great. Since we're starting from scratch, we'll build FileSure from the ground up.

We'll use **Angular + TypeScript + standalone components + signals**, with a modular core that stays independent of Angular.

We'll work in small steps. First, we'll create the project and verify that the development environment works. We won't start implementing validation logic yet.

## Step 1 — Prepare the development environment

We'll use:

- Node.js (LTS)
- npm
- Angular CLI
- TypeScript
- VS Code (recommended)

**Files we expect Angular to generate:**

```text
filesure/
├── src/
│   ├── app/
│   ├── assets/
│   ├── index.html
│   ├── main.ts
│   └── styles.css
├── angular.json
├── package.json
├── tsconfig.json
└── README.md
```

We'll keep Angular's standard project configuration rather than introducing custom tooling prematurely.

## 1.1 Check Node.js and npm

Open **VS Code → Terminal → New Terminal**.

Run:

```powershell
node --version
npm --version
```

The current Angular documentation requires Node.js 22.22.3 or newer for Angular 22. <Cite refs={["turn478291search0","turn478291search3"]}/>

If Node isn't installed or is outdated, install a compatible version from:

<Link url="https://nodejs.org/en/download" title="Download Node.js"/>

## 1.2 Install Angular CLI

Run:

```powershell
npm install -g @angular/cli
```

Verify:

```powershell
ng version
```

## 1.3 Create FileSure

Run:

```powershell
ng new filesure --routing --style=css --standalone --strict --ssr=false --test-runner=vitest --file-name-style-guide=2016 --ai-config=none
```

I've deliberately selected:

| Setting | Choice | Reason |
|---|---|---|
| Routing | Enabled | Future expansion |
| Styling | CSS | No styling framework |
| Standalone | Yes | Modern Angular architecture |
| Strict mode | Yes | Catch errors early |
| SSR | Disabled | Browser-only application |
| Test runner | Vitest | Modern Angular testing |
| File naming | 2016 | Keeps `app.component.ts` convention |
| AI configuration | None | Avoid unnecessary generated files |

Angular CLI officially supports these project configuration options. <Cite refs={["turn478291search2","turn478291search10"]}/>

## 1.4 Start the application

After creation:

```powershell
cd filesure
npm start
```

Open:

<Link url="http://localhost:4200/" title="http://localhost:4200/"/>

You should see the default Angular starter application.

## 1.5 Verify the project

Run:

```powershell
ng test --watch=false
```

And:

```powershell
ng build
```

Both should complete successfully.

---

## What comes after this step?

Once the project is created, we'll establish our modular core structure.

<CodeBlock language="text">
src/app/core/
│
├── models/
├── cleaning/
├── parsing/
├── validators/
├── data/
├── services/
├── tests/
│
├── check.ts
└── export.ts
</CodeBlock>

We will create these directories only when needed, rather than filling the project with empty files.

<box border radius="lg" padding={3} gap={2}>
  **Your task now**

  <badge color="success">Step 1 — Project creation</badge>
  1. Check Node.js and npm versions.
  2. Install Angular CLI.
  3. Create the `filesure` project.
  4. Run the application.
  5. Run the tests and production build.

  **Send me these three things when finished:**

  - Output of `ng version`.
  - Whether the application opens at localhost:4200.
  - Whether `ng build` succeeds.
</box>

**Important:** Don't modify any generated files yet. We'll establish the architecture together before writing application code.

## Prompt:
i ran the test and the peoduction build letta move on to the next step

## Response:
<think>
Worked for 6s
</think>

Excellent. Since both the tests and production build are passing, we can move to **Step 2: Establish the modular core architecture**.

Now we'll start turning the default Angular project into FileSure.

Our first objective is to establish a stable foundation for the validation engine. We'll create the shared data models before implementing any validation rules.

This is important because CIN, LLPIN and future identifier types should all produce results in a consistent format.

# Step 2 — Core architecture foundation

## 2.1 Files we'll create

Inside `src/app/`, create this structure:

<CodeBlock language="text" editable>
core/
├── models/
│   ├── result.model.ts
│   ├── validation-error.model.ts
│   ├── validation-options.model.ts
│   └── reference-data.model.ts
│
├── cleaning/
├── parsing/
├── validators/
├── data/
├── services/
└── tests/
</CodeBlock>

For now, only the four model files will contain code. The remaining folders will be populated as we implement their responsibilities.

## 2.2 Define the validation error model

**File:** `src/app/core/models/validation-error.model.ts`

This defines how the application communicates errors to the UI.

```typescript
export interface ValidationError {
  /** Unique identifier for the type of error. */
  code: string;

  /** Field that caused the error. */
  field: string;

  /** Human-readable explanation. */
  message: string;

  /** Actual value found in the input. */
  actual?: string;

  /** Expected value or format. */
  expected?: string;

  /** One-based character position, when applicable. */
  position?: number;
}
```

Why this matters: the UI can display a friendly message, while the application can still identify the exact error programmatically.

For example, `UNKNOWN_STATE_CODE` can be used to identify an unsupported state code regardless of how we later change its displayed message.

## 2.3 Define the result model

**File:** `src/app/core/models/result.model.ts`

This is the central structure shared by all validators.

```typescript
import type { ValidationError } from './validation-error.model';

export type IdentifierKind =
  | 'company'
  | 'llp'
  | 'foreign'
  | 'unknown';

export interface ValidationResult {
  /** Original input, preserved exactly. */
  input: string;

  /** Value after safe formatting corrections. */
  value: string;

  /** Identified registration-number category. */
  kind: IdentifierKind;

  /** Whether the identifier passes the implemented format rules. */
  valid: boolean;

  /** Every formatting correction applied. */
  fixes: string[];

  /** Structured validation errors. */
  errors: ValidationError[];

  /** Information extracted from the identifier. */
  details: Record<string, string>;

  /** Original one-based input line number. */
  lineNumber?: number;

  /** Line number of the first matching cleaned identifier. */
  duplicateOfLine?: number;

  /** Registry verification is not performed by this application. */
  registryStatus: 'not-checked';
}
```

Notice that `valid` means format-valid, not officially registered.

The `registryStatus` field makes that distinction explicit and prevents the UI from accidentally suggesting that MCA registration has been confirmed.

## 2.4 Define validation options

**File:** `src/app/core/models/validation-options.model.ts`

We want validation behaviour to be configurable without editing the validators themselves.

```typescript
export interface ValidationOptions {
  /** Year used for incorporation-year sanity checks. */
  referenceYear: number;

  /** Whether recognized industry codes should be checked. */
  checkIndustryCode: boolean;

  /** Whether duplicate identifiers should be detected. */
  detectDuplicates: boolean;
}

export const DEFAULT_VALIDATION_OPTIONS: ValidationOptions = {
  referenceYear: new Date().getFullYear(),
  checkIndustryCode: false,
  detectDuplicates: true,
};
```

One deliberate decision: industry-code recognition is initially disabled because we haven't established a complete, authoritative historical CIN industry-code dataset.

We must not reject identifiers based on incomplete reference data.

## 2.5 Define the reference-data model

**File:** `src/app/core/models/reference-data.model.ts`

This will help us maintain government codes and their provenance.

```typescript
export type ReferenceStatus =
  | 'verified'
  | 'historical'
  | 'unconfirmed';

export interface ReferenceCode {
  code: string;
  label: string;
  source: string;
  status: ReferenceStatus;
}

export interface ReferenceDataset {
  name: string;
  version: string;
  lastReviewed?: string;
  source: string;
  codes: readonly ReferenceCode[];
}
```

This structure will support future updates without embedding descriptions or historical assumptions inside validation functions.

---

# 3. What the architecture now supports

Our models now establish a common contract:

<CodeBlock language="mermaid" editable>
flowchart TD
    A["User input"] --> B["Identifier parser"]
    B --> C["CIN / LLPIN / Foreign validator"]
    C --> D["ValidationResult"]
    D --> E["UI components"]
    D --> F["CSV export"]
    G["ValidationOptions"] --> C
    H["Reference datasets"] --> C
</CodeBlock>

This means we can introduce another identifier type in the future without changing the basic result structure.

# 4. Verify the changes

After creating the four files, open your terminal at the project root.

Run:

```powershell
ng build
```

Then:

```powershell
ng test --watch=false
```

We aren't expecting new behavioural tests yet. We're checking that the new TypeScript interfaces and imports compile correctly.

## Completion checklist

{@body const tasks = ["Created the core folder structure","Created validation-error.model.ts","Created result.model.ts","Created validation-options.model.ts","Created reference-data.model.ts","Production build passes","Tests still pass"]}
{@body const [done,setDone] = DIL.useState([])}
<box border radius="lg" padding={3} gap={3}>
  <row align="center" justify="between">
    **Step 2 progress**
    <title size="xl" color="default" tabularNums>{done.length}/{tasks.length}</title>
  </row>
  <box background="surface-tertiary" radius="full" height="7px" clip>
    <box background="#16A34A" height="7px" radius="full" width={`${done.length/tasks.length*100}%`}/>
  </box>
  {#each tasks as task,i}
    <checkbox key={i} checked={done.includes(i)} onChange={v=>setDone(old=>v?[...old,i]:old.filter(x=>x!==i))}>{task}</checkbox>
  {/each}
  <button block disabled={done.length!==tasks.length} onClick={()=>GenUI.issueNewTurn("Step 2 completed. All model files are created and both tests and production build pass. Let's move to the next step.")}>Continue to next step</button>
</box>

**What comes next:** Step 3 will be the cleaning and parsing engine. We'll implement safe formatting corrections, identifier classification and input handling, with dedicated tests.

Don't start the validators yet. Let's get these shared contracts right first.

## Prompt:
ok lets work using antigravity since everything has been layed out and designed

## Response:
<think>
**Searched 2 websites**

**Preparing Antigravity setup**
I’m treating the project as partially scaffolded, so I’ll have Antigravity inspect the current workspace first, preserve existing work, define project rules, and identify the next foundation tasks without duplicating models.

Worked for 7s
</think>

Absolutely. Let's switch to **Google Antigravity as our primary development environment**.

I'll handle the architecture, technical decisions, code reviews, debugging strategy and implementation instructions. Antigravity will work directly inside your local FileSure project, creating and modifying files.

This is actually a good fit for our project because Antigravity supports workspace-aware coding agents, implementation plans and code-diff reviews. <Cite refs={["turn235152search0","turn235152search3"]}/>

One important change to our workflow:

**We won't ask Antigravity to build the entire application in one prompt.** We'll give it controlled tasks, review the changes, run tests and then move forward.

# 1. Our development workflow

<CodeBlock language="mermaid" editable>
flowchart TD
    A["Discuss next step with ChatGPT"] --> B["Prepare precise Antigravity prompt"]
    B --> C["Antigravity analyzes workspace"]
    C --> D["Reviews implementation plan"]
    D --> E["Approves and implements changes"]
    E --> F["Review changed files and diffs"]
    F --> G["Run tests and production build"]
    G --> H{"Everything passes?"}
    H -->|Yes| I["Report results to ChatGPT"]
    H -->|No| J["Debug and fix"]
    J --> G
    I --> A
</CodeBlock>

# 2. First, configure Antigravity

Open Antigravity and add your existing `filesure` project folder as a workspace.

If you're using the standalone IDE, create a project and select the local folder. If you're using the VS Code extension, open the `filesure` folder and open the Antigravity agent panel. <Cite refs={["turn235152search0","turn235152search3"]}/>

I recommend using **Request Review** permissions initially, so you can inspect sensitive operations before approving them. <Cite refs={["turn235152search9"]}/>

## 3. Give Antigravity permanent project instructions

I recommend creating a workspace rule so the agent follows our architecture throughout development.

In Antigravity:

1. Open **Customizations → Rules**.
2. Select **Workspace Rule**.
3. Name it `filesure-development`.
4. Add the following instructions.

<WritingBlock id="63821" variant="standard"># FileSure Development Rules

## Project
FileSure is a browser-only Indian CIN and LLPIN format checker built with Angular and TypeScript.

## Architecture
- Use Angular standalone components.
- Use Angular signals for application state.
- Keep core validation logic independent of Angular.
- Follow modular architecture: models, cleaning, parsing, validators, data, services and tests.
- Keep UI components separate from business logic.
- Use plain CSS with reusable CSS variables.
- No backend, SSR or UI component libraries.

## Code Quality
- Use strict TypeScript.
- Avoid `any` unless absolutely necessary.
- Prefer small, reusable, single-responsibility functions.
- Avoid duplicated logic.
- Use structured validation errors.
- Preserve original user input.
- Never silently guess or replace letters and numbers.
- Never invent official MCA codes or validation rules.

## Flexibility
- Keep reference data separate from validation logic.
- Make validation options configurable where appropriate.
- Support historical reference codes where verified.
- Make it easy to introduce new identifier types and validation rules.
- Avoid unnecessary abstractions and dependencies.

## Testing
- Every validation rule must have tests.
- Test valid, invalid, malformed and boundary cases.
- Run tests after every meaningful logic change.
- Run the production build before completing a task.
- Never claim tests passed without executing them.

## Development Workflow
- Work on one defined task at a time.
- Inspect existing files before modifying them.
- Present an implementation plan before substantial changes.
- Explain which files will change and why.
- Do not overwrite existing working code without justification.
- Preserve existing functionality unless explicitly approved.
- Report changed files, test results and remaining issues.

## Accuracy
- Distinguish format validity from actual MCA registration.
- Never claim registry verification without checking an authoritative registry.
- Mark unverified reference codes clearly.
- Prefer official government sources for reference data.

## Scope
Build only what the FileSure assignment requires first. Avoid unnecessary features, dependencies and architectural complexity.</WritingBlock>

Antigravity supports workspace-specific rules, so these instructions can guide subsequent tasks. <Cite refs={["turn235152search5"]}/>

## 4. Our first Antigravity task

Before asking it to write code, let's have it inspect the actual project and prepare an implementation plan.

Paste this into Antigravity:

<WritingBlock id="63822" variant="standard">We are beginning development of FileSure.

The Angular project has already been created from scratch. The initial `ng test --watch=false` and `ng build` commands completed successfully.

I want you to prepare the foundation of our modular architecture.

### Your first task: Workspace inspection and planning

1. Inspect the entire existing project structure.
2. Identify the Angular version and current testing framework.
3. Inspect package.json, angular.json and TypeScript configuration.
4. Check whether any FileSure core model files or validation files already exist.
5. Locate the original check.ts, codes.ts, check.test.ts and HANDOFF.md files if they are present.
6. Identify any conflicts between the existing project and our planned architecture.

### Target architecture

src/app/core/
- models/
- cleaning/
- parsing/
- validators/
- data/
- services/
- tests/
- check.ts
- export.ts

src/app/ui/
- input-panel/
- summary-bar/
- result-list/
- result-item/
- format-help/

### Important requirements

- Keep core TypeScript independent of Angular.
- Use Angular standalone components and signals.
- Use strict TypeScript.
- Use the existing Angular testing framework.
- Do not add dependencies.
- Do not implement validation rules yet.
- Do not invent or modify official MCA reference data.
- Do not delete or overwrite existing files unnecessarily.

### Deliverable

Prepare an implementation plan for the foundation stage.

List:
1. Existing project structure.
2. Files that need to be created.
3. Existing files that need modification.
4. Any architectural conflicts.
5. Commands to verify the changes.

Do not modify any files yet. Wait for my approval of the plan.</WritingBlock>

## 5. Our working agreement

<box border radius="lg" padding={3} gap={2}>
  <title size="lg">FileSure development protocol</title>
  <row align="center" gap={2}>
    <badge color="success">ChatGPT</badge>
    Architecture, planning, technical review and debugging.
  </row>
  <row align="center" gap={2}>
    <badge color="success">Antigravity</badge>
    Workspace inspection, coding, testing and implementation.
  </row>
  <row align="center" gap={2}>
    <badge color="success">You</badge>
    Approving changes, running the workflow and controlling the project.
  </row>
</box>

**One important thing:** Antigravity cannot automatically see the four files you uploaded in this ChatGPT conversation. If they aren't already in your local project, copy them into `docs/reference/` so the coding agent can inspect the original implementation and handoff.

### What I need from you next

Run the first prompt in Antigravity and bring its implementation plan back here.

I'll review the plan before we approve any changes. That way, we retain architectural control while letting Antigravity handle the actual development.

## Prompt:
this is the plan

[Attached: Implementatiion plan 1.txt]

## Response:
<think>
**Reviewing implementation plan**
I’m approving the overall direction, but I’m tightening the sequence: preserve the existing shell, copy uploaded references into `docs/reference`, define contracts first, and avoid premature UI shells or empty tests.

Worked for a couple of seconds
</think>

I’ve reviewed the plan. **It’s a good inspection, and I agree with most of its technical findings.** It correctly identified the Angular 21 + Vitest setup, strict TypeScript configuration, and the missing original source files. <FileCite ref_id="turn1file0" line_range_start={1} line_range_end={9} /> <FileCite ref_id="turn1file0" line_range_start={48} line_range_end={82} />

I recommend **approving it with a few adjustments**, rather than letting Antigravity implement everything exactly as proposed.

## Decisions on Antigravity’s questions

1. **Test naming:** Yes, use `*.spec.ts`. That matches the existing Angular/Vitest configuration and avoids unnecessary configuration changes. <FileCite ref_id="turn1file0" line_range_start={56} line_range_end={60} />

2. **App component:** Leave `app.component.*` untouched for now. We should replace the Angular welcome page when we reach the actual UI implementation stage, not create a temporary layout that we'll immediately replace.

3. **Original files:** The original `check.ts`, `codes.ts`, `check.test.ts`, and `HANDOFF.md` were uploaded in our ChatGPT conversation, but they aren't in the local Antigravity workspace. We should put copies in `docs/reference/` before implementing the validation logic or finalising the model contracts.

## Adjustments I recommend

**1. Don't create five empty UI components yet.**

The proposed UI component structure is reasonable, but creating all five shells now adds files without delivering functionality. We should build them when we reach the UI stage.

**2. Don't create an artificial test just to prove Vitest works.**

The existing Angular test setup already works. Write meaningful tests alongside actual validation functionality instead.

**3. Keep the core completely independent of Angular.**

The proposed boundary is correct: cleaning, parsing, validators, data, models and export should contain no Angular imports. The Angular service can be introduced when the UI needs shared state. <FileCite ref_id="turn1file0" line_range_start={63} line_range_end={68} />

**4. Be careful with model definitions.**

Don't invent a final validation-result structure before checking the original handoff and source files. We should preserve their existing requirements and extend them deliberately.

**5. Keep the work incremental.**

For this foundation stage, avoid implementing validation rules, inventing MCA codes, or building the UI.

## Send this response to Antigravity

<WritingBlock id="73182" variant="chat_message">The plan looks good. Please proceed with these adjustments:

1. Use `.spec.ts` for all test files.
2. Leave `app.component.ts`, `app.component.html`, `app.component.css`, and `app.component.spec.ts` unchanged for now. We will replace the Angular welcome page during the UI implementation stage.
3. Do not create the five UI component shells yet. We will create them when we begin the UI stage.
4. Do not create a placeholder test merely to test Vitest discovery. Add meaningful tests alongside actual functionality.
5. Keep all core modules completely independent of Angular. Do not introduce the Angular checker service yet.
6. Do not invent MCA codes or implement validation rules.
7. Keep model definitions minimal and consistent with the original project requirements. Avoid finalising contracts that depend on source files we haven't yet brought into the workspace.

Before implementing, I will add the original reference files to `docs/reference/`:
- HANDOFF.md
- check.ts
- codes.ts
- check.test.ts

For this foundation stage, focus only on establishing the necessary core folder structure and carefully defining the core TypeScript model contracts where they are supported by the requirements.

Do not modify the Angular welcome page, add dependencies, or change Angular configuration.

After implementation, run:
- `npx ng test --watch=false`
- `npx ng build`

Report the exact files created or modified and the actual test/build results. Do not proceed to the next stage without my review.</WritingBlock>

## What we do next

First, add those four original files to your project under `docs/reference/`. Then send the adjusted instructions above to Antigravity.

**We'll review the actual changes before moving on to validation logic.** That way, we avoid building the project on assumptions or having to undo unnecessary scaffolding.

## Prompt:
[Attached: docsreference.txt]

## Response:
<think>
**Searched 11 websites**

Worked for 4s
</think>

This is a good update. Antigravity has now confirmed that the original reference files are in `docs/reference/` and has identified several important issues before implementation. **I recommend approving the next stage, with the following four decisions.**

<FileCite ref_id="turn2file0" line_range_start={1} line_range_end={15} />

## My decisions

1. **Keep `docs/reference/` untouched.** Yes. Treat these files as the original assignment archive. All implementation changes should happen under `src/app/core/` and later in the UI.

2. **Duplicates should remain format-valid.** Yes. If the same CIN or LLPIN appears twice, its format is still valid. Add duplicate metadata such as `isDuplicate` and `duplicateOfLine`, and show a warning or note separately. Don't turn a valid identifier into an invalid one just because it was repeated.

3. **Keep leading/trailing whitespace trimming silent.** Yes. Preserve the original prototype's behaviour. Continue reporting meaningful corrections such as punctuation removal, lowercase conversion and inserted LLPIN hyphens. Don't change existing expected fix counts without a good reason.

4. **Verify reference codes against official MCA sources before finalising the data file.** Don't simply mark everything pending and move forward as though the codes are verified. Equally, don't assume every existing entry is correct. We should establish the evidence and provenance for each code.

## One important technical point

Antigravity has correctly identified that multiple identifiers on one line must be detected **before whitespace is removed**. Otherwise two valid CINs can accidentally merge into one invalid string. <FileCite ref_id="turn2file0" line_range_start={16} line_range_end={24} />

For reference-data verification, the official MCA master-data service and MCA's company master-data dataset are useful sources. However, the published RoC-wise dataset explicitly says its underlying records run only up to 3 November 2023, despite its catalogue's later update date. So it is useful for checking historical examples, not proving current registry status. <Cite refs={["turn727109search2","turn727109search3","turn727109search0"]}/>

The official MCA CDM metadata also confirms the six CIN segments and their character positions. <Cite refs={["turn727109search43","turn727109search40"]}/>

## Send this to Antigravity

<WritingBlock id="73183" variant="chat_message">I approve the proposed next stage, with the following decisions:

1. Keep `docs/reference/` completely untouched as an archive.
2. Duplicate identifiers should remain format-valid. Add duplicate metadata such as `isDuplicate` and `duplicateOfLine`, and report duplicates separately from validation errors.
3. Keep leading/trailing whitespace trimming silent, consistent with the original prototype. Continue reporting meaningful formatting fixes.
4. Verify reference codes against official MCA sources before marking them verified. Each entry should retain provenance and verification status. Do not claim that a code is verified without evidence. If evidence is insufficient, mark it as pending verification.
5. Detect multiple identifiers on a line before removing whitespace. Do not allow two identifiers to merge into one.
6. Preserve the original CIN structure and the 5-digit industry-code segment. Do not substitute the newer 6-digit NIC-2025 classification.
7. Implement friendly detection for foreign company identifiers such as F01234 only when supported by the assignment requirements. Do not claim to validate their complete format without reliable evidence.
8. Keep the 1850 minimum year as an assignment validation rule, and document its source in the code or tests rather than presenting it as a universal legal rule.

For implementation:
- Reconcile the original prototype with the existing structured ValidationError model.
- Keep the core independent of Angular.
- Use `.spec.ts` and Vitest.
- Add tests for the original six cases and the identified edge cases.
- Do not add UI components, dependencies, or backend functionality in this stage.

Before changing files, provide a short implementation breakdown showing which files will be created or modified. Then implement this core stage only.

After implementation, run `npx ng test --watch=false` and `npx ng build`, and report the actual results. Wait for my review before proceeding to the UI.</WritingBlock>

**My recommendation:** proceed with this core stage first. Once Antigravity finishes, share its change summary and test results here. I'll review the implementation before we move to the next stage.

## Prompt:
[Attached: Implementation 2.txt]

## Response:
<think>
**Read files**

Worked for 24s
</think>

I've reviewed `Implementation 2.txt`. **Antigravity has successfully completed the core implementation stage, according to its report.** The implementation appears consistent with our modular architecture and development rules.

However, there is one outstanding issue with reference-data verification that we need to resolve before moving to the UI.

## 1. Implementation review

<card gap={3}>
  <row align="center">
    <box flex={1}>
      <caption>Automated tests</caption>
      <title size="2xl" color="success" tabularNums>23/23</title>
    </box>
    <box flex={1}>
      <caption>Production build</caption>
      <title size="2xl" color="success">Passed</title>
    </box>
  </row>
  <divider/>
  <row justify="between">
    Modular core architecture
    <badge color="success">Passed</badge>
  </row>
  <row justify="between">
    Angular independence
    <badge color="success">Passed</badge>
  </row>
  <row justify="between">
    Original reference files preserved
    <badge color="success">Passed</badge>
  </row>
  <row justify="between">
    Unnecessary dependencies
    <badge color="success">None</badge>
  </row>
  <row justify="between">
    Duplicate detection
    <badge color="success">Implemented</badge>
  </row>
  <row justify="between">
    Reference-data verification
    <badge color="warning">Pending</badge>
  </row>
  <row justify="between">
    Source-code review
    <badge color="warning">Pending</badge>
  </row>
</card>

These results are based on Antigravity's implementation report. I haven't independently inspected the new source code or executed its tests.

## 2. What has been done correctly

The implementation has established the following workflow:

<box border radius="lg" padding={3}>
  <svg viewBox="0 0 340 380" width="100%">
    {#each [["Raw user input",""],["Cleaning","Safe formatting corrections"],["Parsing","Identifier classification"],["Validation","Independent validation rules"],["Batch processing","Duplicate detection"],["Structured result","Ready for UI integration"]] as item,i}
      <rect x="45" y={8+i*63} width="250" height="47" rx="8" fill={i===5?"#17734A18":"#1F4FD10A"} stroke={i===5?"#17734A":"#829BC9"}/>
      <text x="170" y={item[1]?27+i*63:36+i*63} fill="currentColor" fontSize="13" fontWeight="600" textAnchor="middle">{item[0]}</text>
      {#if item[1]}<text x="170" y={43+i*63} fill="currentColor" opacity=".7" fontSize="11" textAnchor="middle">{item[1]}</text>{/if}
      {#if i!==5}<path d={`M170 ${55+i*63} V${68+i*63} m-4 -5 l4 5 4 -5`} fill="none" stroke="#829BC9" strokeWidth="1.5"/>{/if}
    {/each}
  </svg>
</box>

This is exactly the kind of separation we wanted. We can update individual validation rules, change reference datasets or introduce new identifier types without rewriting the UI.

## 3. Remaining concerns

| Issue | Priority | Recommended action |
|---|---|---|
| All 42 state/RoC codes are pending verification | High | Verify against official records |
| All 12 company-type codes are pending verification | High | Verify descriptions and usage |
| Conflicting `FLC` descriptions | High | Resolve or explicitly document uncertainty |
| Historical codes | Medium | Verify actual historical CIN usage |
| Multiple-identifier detection | Medium | Check for false positives |
| Duplicate invalid identifiers | Medium | Ensure invalid entries remain invalid |
| `export.ts` is empty | Low | Implement during the export stage |
| Git changes are untracked | Medium | Commit after review |

### Important: Reference-data behaviour

There is a difference between recognizing a code and verifying it against an authoritative source.

For the validation engine, I recommend the following behaviour:

| Reference status | Behaviour |
|---|---|
| Verified | Accept and display its meaning |
| Verified historical | Accept with a historical-code note |
| Pending verification | Recognize provisionally and display uncertainty |
| Unknown | Report as unrecognized without claiming it cannot be an officially registered code |

This prevents our tool from making misleading claims when the reference dataset is incomplete.

## 4. Next step — Core audit and reference-data verification

Before building the UI, let's conduct one focused quality audit. We don't need to restructure everything again.

Send this prompt to Antigravity:

<WritingBlock id="73184" variant="standard">The core implementation report looks good. Before proceeding to UI development, perform a focused Core Quality Audit and Reference Data Verification.

### 1. Core code review

Inspect all implemented files under `src/app/core/`.

Check for:
- Incorrect validation outcomes.
- Duplicated logic.
- Circular dependencies.
- Unnecessary abstractions.
- Unsafe formatting corrections.
- Multiple-identifier detection false positives.
- Incorrect duplicate handling.
- Incorrect character positions in structured errors.
- Blank input and original line-number preservation.
- Unused or ineffective validation options.

Ensure invalid duplicate identifiers remain invalid. Duplicate detection must not override format validity.

### 2. Reference-data verification

Review all existing STATE_CODES and COMPANY_TYPE_CODES entries.

Prioritize:
- PN and TZ.
- Historical pairs OR/OD, TG/TS and UR/UT.
- FLC and its conflicting descriptions.
- Other special company-type codes.

Use official MCA documentation and actual government-published CIN records where available.

For each code, record:
- Code.
- Meaning.
- Verification status.
- Source URL.
- Supporting evidence.
- Historical or current usage, if established.

Do not treat general state abbreviations as sufficient evidence of valid CIN state codes.

Do not invent evidence or mark a code verified merely because it appears on a third-party website. Keep entries pending verification when authoritative evidence is unavailable.

### 3. Validation behaviour

Review how pending, historical and unrecognized reference codes affect validation results.

Ensure the application never claims actual MCA registration verification.

### 4. Test coverage

Review the existing 21 core tests and add meaningful tests for any missing edge cases.

Include a batch test containing 5,000 lines. Record the actual execution time without introducing a machine-dependent timing threshold that could cause flaky tests.

### 5. Restrictions

- Keep docs/reference/ unchanged.
- Keep the validation core independent of Angular.
- Do not create UI components.
- Do not add dependencies.
- Do not implement CSV export yet.
- Avoid unrelated refactoring.

First provide an audit report and proposed fixes. Wait for my approval before modifying files.</WritingBlock>

## 5. Updated project roadmap

<box border radius="lg" padding={3} gap={3}>
  <caption>FileSure development progress</caption>
  <list connector="solid" marker="number" gap={2}>
    <list-item>Angular project setup <badge color="success">Completed</badge></list-item>
    <list-item>Modular architecture <badge color="success">Completed</badge></list-item>
    <list-item>Core validation engine <badge color="success">Implemented</badge></list-item>
    <list-item>Core audit and reference-data verification <badge color="warning">Current step</badge></list-item>
    <list-item>UI implementation <badge>Upcoming</badge></list-item>
    <list-item>CSV export and final testing <badge>Upcoming</badge></list-item>
    <list-item>Deployment and submission <badge>Upcoming</badge></list-item>
  </list>
</box>

**My recommendation:** Complete this focused audit, review the findings, and commit the stable core implementation to Git. Then we can move into UI development using the design tokens and responsive layout already specified in `HANDOFF.md`.

## Prompt:
[Attached: Audit result.txt]

## Response:
<think>
**Read files**

Worked for 11s
</think>

I've reviewed `Audit result.txt`. Antigravity has performed a thorough audit and identified several genuine edge cases and optimization opportunities.

**I approve the proposed fixes, with a few adjustments to protect the accuracy and flexibility of our validation engine.**

## 1. Audit assessment

| Area | Status |
|---|---|
| Modular architecture | <badge color="success">Passed</badge> |
| Circular dependencies | <badge color="success">None</badge> |
| Angular independence | <badge color="success">Passed</badge> |
| Character positions | <badge color="success">Passed</badge> |
| Duplicate handling | <badge color="success">Passed</badge> |
| Formatting edge cases | <badge color="warning">Needs fixes</badge> |
| Performance optimization | <badge color="warning">Minor improvements</badge> |
| Reference-data verification | <badge color="warning">Pending</badge> |
| Test coverage | <badge color="warning">Needs expansion</badge> |

These findings are based on Antigravity's audit report, not an independent execution of the source code.

## 2. Decisions on Antigravity's questions

### Should we proceed with fixes 1–6?

**Yes.** All six proposed fixes are reasonable and remain within our existing scope.

### Should `ParsedSegment` expose reference-data metadata?

**Yes. This is particularly important for future flexibility.**

I recommend adding these optional fields to the existing interface:

```typescript
verificationStatus?: ReferenceVerificationStatus;
historical?: boolean;
referenceSource?: string;
referenceNote?: string;
```

This allows the future UI to display reference-data caveats without importing lookup tables or implementing additional business logic.

Historical status must also be presented as provisional wherever it has not been independently verified.

### Should internal commas produce an error?

**Yes.** Do not silently remove internal punctuation.

| Input condition | Expected behaviour |
|---|---|
| Lowercase identifier | Correct and report |
| Surrounding punctuation | Correct and report |
| Spaces inside a single identifier | Correct and report |
| Missing LLPIN hyphen | Correct and report |
| Internal comma in CIN | Report unexpected separator |
| Internal hyphen in CIN | Report unexpected separator |
| Label followed by identifier | Report unexpected text |
| Two complete identifiers on one line | Report multiple identifiers |
| Punctuation-only input | Report empty identifier |

This maintains our principle of correcting presentation without guessing the intended identifier.

## 3. Additional architectural improvements

### A. Distinguish configuration errors from input errors

If someone configures:

```typescript
{
  minYear: 2027,
  referenceYear: 2026
}
```

This is a developer configuration error, not an invalid CIN.

I recommend throwing a descriptive `RangeError` for invalid configuration and validating the options once per batch.

### B. Keep reference uncertainty separate from format validity

An unrecognized state or company-type code may fail our implemented validation rules, but we should not imply that the identifier cannot exist in MCA records.

Similarly, a pending reference code should not be presented as officially verified.

### C. Avoid repetitive reference-data research

Antigravity has responsibly left the codes pending rather than inventing evidence. That is the right approach.

Given our submission deadline of **2 January 2027**, I would not block all UI development until every code is verified. Instead, expose the uncertainty properly and continue authoritative verification alongside development.

---

## 4. Send this approval prompt to Antigravity

<WritingBlock id="73185" variant="standard">I approve the Core Quality Audit findings and the six proposed fixes.

Please implement them with the following decisions and requirements.

### 1. Cleaning and detection

- Remove redundant trimming.
- Distinguish multiple complete identifiers from identifier labels, prefixes, and unexpected text.
- Do not silently remove internal commas, semicolons, or unexpected hyphens from CINs.
- Use a structured error such as UNEXPECTED_SEPARATOR for internal punctuation where appropriate.
- Preserve safe formatting corrections already supported by the original prototype.
- Do not misclassify punctuation-only input as a successfully corrected identifier.

### 2. Identifier validation

- Add EMPTY_INPUT handling for empty, whitespace-only and punctuation-only identifiers.
- Improve malformed LLPIN detection so hyphenated CIN-like strings do not receive misleading LLPIN error messages.
- Preserve original input and precise character positions.
- Invalid duplicate identifiers must remain invalid.

### 3. CIN validation optimization

- Hoist CIN_RULE_MAP to module scope.
- Validate configuration options separately from user input.
- Throw a descriptive RangeError when minYear exceeds referenceYear.
- Where practical, resolve and validate options once per batch rather than once per identifier.

### 4. Reference-data metadata

Extend the existing ParsedSegment interface with appropriate optional fields for:
- verificationStatus
- historical
- referenceSource
- referenceNote

Reuse existing reference-data types rather than duplicating them.

Pass the matched reference metadata through the validation results so future UI components do not need to query reference datasets directly.

Keep all unverified reference codes marked pending_verification. Do not present unconfirmed historical classifications as established facts.

An unknown code should be described as unrecognized by the application's reference dataset, not as proof that the company does not exist.

Do not use search redirect URLs as authoritative source evidence.

### 5. Tests

Implement meaningful tests for all identified coverage gaps, including:

- Invalid duplicates.
- Empty and punctuation-only input.
- All six CIN segment error categories and their positions.
- Historical and special state codes.
- All supported company-type codes.
- Unexpected separator handling.
- Label-prefixed input.
- Multiple complete identifiers.
- CRLF line-number preservation.
- Invalid configuration options.
- Reference metadata propagation.
- 5,000-line batch processing.

Record actual batch execution time using performance.now(), but do not introduce a machine-dependent timing assertion.

### 6. Scope restrictions

- Keep docs/reference/ untouched.
- Keep the core independent of Angular.
- Do not introduce new dependencies.
- Do not create UI components.
- Do not implement CSV export yet.
- Do not modify Angular or TypeScript configuration.
- Avoid unrelated refactoring.

### 7. Completion requirements

Run:

- npx ng test --watch=false
- npx ng build
- git status
- git diff

Report:

1. Exact files modified.
2. Summary of each fix.
3. Test count and actual results.
4. Production build results.
5. Actual 5,000-line processing time.
6. Remaining limitations.
7. Any changes to the public model contracts.

Do not commit or begin UI implementation until the results have been reviewed.</WritingBlock>

## 5. Development progress

{@body const stages = [{n:"Project foundation",done:true},{n:"Modular architecture",done:true},{n:"Core validation engine",done:true},{n:"Core quality audit",done:true},{n:"Audit fixes and regression testing",done:false},{n:"UI development",done:false},{n:"CSV export and final testing",done:false},{n:"Deployment and submission",done:false}]}
<card gap={3}>
  <row align="center" justify="between">
    **Development milestones**
    <title size="xl" tabularNums>4/8</title>
  </row>
  <box background="surface-tertiary" height="8px" radius="full" clip>
    <box background="#17734A" width="50%" height="8px" radius="full"/>
  </box>
  {#each stages as stage,i}
    <row key={i} align="center">
      <icon name={stage.done?"check-circle-filled":i===4?"clock":"circle"} color={stage.done?"success":i===4?"warning":"secondary"}/>
      <box flex={1}>
        <text weight={i===4?"medium":"normal"}>{stage.n}</text>
      </box>
      {#if i===4}<badge color="warning">Current</badge>{/if}
    </row>
  {/each}
</card>

**After this round, we should finalize the core contracts, commit the stable validation engine, and move directly into UI development.** We have spent enough time on the architectural foundation; further core changes should be driven by actual bugs, verified reference data, or assignment requirements.

## Prompt:
[Attached: Audit fixes.txt]

## Response:
<think>
**Read files**

Worked for 22s
</think>

I've reviewed `Audit fixes.txt`. **The core validation engine is now ready for UI integration, based on Antigravity's report.**

All the requested audit fixes have been implemented, and the reported test and performance results are good. We should stop expanding the core architecture for now and move into UI development.

# 1. Final core assessment

<grid columns={2} gap={3}>
  <grid-item>
    <card gap={1}>
      <caption>Automated tests</caption>
      <title size="2xl" color="success" tabularNums>31/31</title>
      <caption>All passed</caption>
    </card>
  </grid-item>
  <grid-item>
    <card gap={1}>
      <caption>5,000 identifiers</caption>
      <title size="2xl" tabularNums>91.89 ms</title>
      <caption>Latest reported benchmark</caption>
    </card>
  </grid-item>
  <grid-item>
    <card gap={1}>
      <caption>Production build</caption>
      <title size="xl" color="success">Passed</title>
      <caption>214.34 kB initial bundle</caption>
    </card>
  </grid-item>
  <grid-item>
    <card gap={1}>
      <caption>Angular imports in core</caption>
      <title size="2xl" color="success">0</title>
      <caption>Framework-independent</caption>
    </card>
  </grid-item>
</grid>

| Feature | Status |
|---|---|
| CIN validation | <badge color="success">Implemented</badge> |
| LLPIN validation | <badge color="success">Implemented</badge> |
| Formatting corrections | <badge color="success">Implemented</badge> |
| Structured error reporting | <badge color="success">Implemented</badge> |
| Duplicate detection | <badge color="success">Implemented</badge> |
| Reference metadata propagation | <badge color="success">Implemented</badge> |
| Configurable validation options | <badge color="success">Implemented</badge> |
| Reference-data verification | <badge color="warning">Pending</badge> |
| CSV export | <badge>Deferred</badge> |

### Important observations

- The 5,000-line processing time is encouraging, but it measures the validation engine, not browser rendering performance.
- The production bundle size will change once the core is integrated into the application.
- Two test assertions were adjusted to match the existing `actual` field convention. That is reasonable if the complete input is intentionally stored there and separator positions and messages remain correct.
- The results are reported by Antigravity; I have not independently inspected the implementation or executed the tests.

# 2. Create a Git checkpoint

Before starting the UI, save the stable core as a separate Git commit. This gives us a reliable rollback point.

Antigravity reported an empty `git diff` because the new files are untracked, not because there are no changes.

Run the following commands from your FileSure project root:

```powershell
git add src/app/core/
git diff --cached --stat
git diff --cached
```

Review the staged changes, then run:

```powershell
git commit -m "feat: implement modular CIN and LLPIN validation engine"
git status
```

I would keep the original `docs/reference/` archive separate from this commit until you confirm that its contents are appropriate for inclusion in the eventual public repository.

# 3. Next stage — UI development

We will now build the interface using the architecture and design system already established in `HANDOFF.md`.

## Proposed UI layout

<card gap={2}>
  <svg viewBox="0 0 350 438" width="100%">
    <rect x="1" y="1" width="348" height="436" rx="8" fill="#F7F9FC" stroke="#CFD6E2"/>
    <rect x="2" y="2" width="346" height="49" rx="7" fill="#FFFFFF"/>
    <rect x="15" y="16" width="21" height="21" rx="5" fill="#1F4FD1"/>
    <path d="M21 26 l4 4 6-8" fill="none" stroke="white" strokeWidth="2"/>
    <text x="43" y="30" fontSize="16" fontWeight="bold" fill="#172033">FileSure</text>
    <text x="335" y="29" fontSize="9" textAnchor="end" fill="#566078">Format help</text>
    <text x="15" y="75" fontWeight="bold" fontSize="15" fill="#172033">CIN / LLPIN Checker</text>
    <text x="15" y="90" fontSize="8.5" fill="#566078">Check identifier formats and understand validation errors.</text>
    <rect x="14" y="104" width="322" height="122" rx="6" fill="#FFF" stroke="#D8DFEA"/>
    <text x="25" y="122" fontSize="11" fontWeight="bold" fill="#172033">Enter identifiers</text>
    <rect x="25" y="132" width="300" height="52" rx="4" fill="#F7F9FC" stroke="#CDD5E2"/>
    <text x="33" y="147" fontSize="9" fontFamily="monospace" fill="#172033">L17110MH1973PLC019786</text>
    <text x="33" y="160" fontSize="9" fontFamily="monospace" fill="#172033">ABC-1234</text>
    <text x="33" y="173" fontSize="9" fontFamily="monospace" fill="#172033">U12345XX2020PTC123456</text>
    <rect x="25" y="193" width="92" height="23" rx="4" fill="#1F4FD1"/>
    <text x="71" y="207.5" textAnchor="middle" fontSize="9" fill="white" fontWeight="bold">Check numbers</text>
    <text x="127" y="208" fontSize="9" fill="#1F4FD1">Load examples</text>
    <text x="324" y="208" textAnchor="end" fontSize="9" fill="#566078">Clear</text>
    {#each [{l:"Total",n:"3",c:"#172033"},{l:"Valid",n:"2",c:"#17734A"},{l:"Invalid",n:"1",c:"#B3261E"},{l:"Duplicates",n:"0",c:"#8A5A00"}] as item,i}
      <rect x={14+i*82} y="237" width="76" height="43" rx="5" fill="#FFFFFF" stroke="#D8DFEA"/>
      <text x={24+i*82} y="250" fontSize="8" fill="#566078">{item.l}</text>
      <text x={24+i*82} y="269" fontSize="16" fontWeight="bold" fill={item.c}>{item.n}</text>
    {/each}
    <text x="15" y="302" fontSize="12" fontWeight="bold" fill="#172033">Results</text>
    <text x="335" y="301" fontSize="9" textAnchor="end" fill="#566078">All · Valid · Invalid</text>
    <rect x="14" y="312" width="322" height="46" rx="5" fill="#FFF" stroke="#D8DFEA"/>
    <text x="25" y="326" fontSize="8" fontWeight="bold" fill="#17734A">FORMAT VALID</text>
    <text x="25" y="342" fontSize="10" fontFamily="monospace" fill="#172033">L17110MH1973PLC019786</text>
    <text x="324" y="342" textAnchor="end" fontSize="8" fill="#566078">Details ⌄</text>
    <rect x="14" y="366" width="322" height="49" rx="5" fill="#FFF" stroke="#D8DFEA"/>
    <text x="25" y="380" fontSize="8" fontWeight="bold" fill="#B3261E">FORMAT INVALID</text>
    <text x="25" y="393" fontSize="10" fontFamily="monospace" fill="#172033">U12345XX2020PTC123456</text>
    <text x="25" y="405" fontSize="8" fill="#B3261E">Unrecognized state code: XX</text>
    <text x="175" y="429" textAnchor="middle" fontSize="8" fill="#566078">Format validation only · MCA registration not verified</text>
  </svg>
  <caption>Conceptual layout using the approved design tokens. The final responsive layout should follow HANDOFF.md.</caption>
</card>

## Component responsibilities

| Component | Responsibility |
|---|---|
| `InputPanel` | Input, load examples, clear and validate |
| `SummaryBar` | Counts and validation summary |
| `ResultList` | Filtering and progressive rendering |
| `ResultItem` | Detailed results, corrections and errors |
| `FormatHelp` | CIN and LLPIN format explanation |
| `App` | Component coordination and shared state |

For now, I recommend keeping shared state in the root component using Angular signals. We can extract a state service later if multiple views genuinely need it.

# 4. Antigravity prompt — UI implementation

<WritingBlock id="73186" variant="standard">The core validation implementation and audit fixes are approved. We are now moving to the UI development stage.

### Objective

Build a complete, functional, responsive FileSure interface using the existing validation engine.

### Source of truth

Before implementing, inspect:
- docs/reference/HANDOFF.md
- AGENTS.md
- src/app/core/models/
- src/app/core/check.ts
- Existing Angular app configuration

Follow the original assignment requirements and the established core contracts. Do not invent an alternative validation engine.

### Architecture

Create standalone components under src/app/ui/:

- input-panel/
- summary-bar/
- result-list/
- result-item/
- format-help/

Use the existing Angular component naming convention and Angular signals.

Keep validation rules exclusively inside the existing pure TypeScript core. UI components should receive data through inputs and communicate actions through outputs where appropriate.

Use root component state initially. Introduce a separate state service only if justified.

### Functional requirements

1. Multiline CIN/LLPIN input.
2. Check numbers, load examples and clear input.
3. Integrate the existing checkList() function.
4. Summary of total, valid, invalid and duplicate entries.
5. Result filtering.
6. Individual result cards showing:
   - Original identifier.
   - Cleaned identifier when different.
   - Format validity.
   - Identifier type.
   - Formatting corrections.
   - Structured validation errors.
   - Extracted details.
   - Duplicate information.
7. Labelled six-segment CIN breakdown.
8. LLPIN-specific information.
9. Clear handling of foreign and unrecognized identifiers.
10. Reference-data uncertainty and provisional historical-code indicators.
11. Format help explaining CIN and LLPIN structures.
12. Empty, invalid-input and large-batch states.

### Performance

- Validate the entire input batch.
- Initially render a limited number of matching results, approximately 100.
- Provide a Show more mechanism.
- Reset the visible result count when filters change.
- Use computed signals for derived summaries and filtered results.
- Track list items using stable unique identifiers.
- Do not repeatedly run validation during filtering or component rendering.

### Design

Follow HANDOFF.md as the primary design specification.

Use the established color palette:
- Background: #F7F9FC
- Surface: #FFFFFF
- Primary text: #172033
- Secondary text: #566078
- Primary action: #1F4FD1
- Success: #17734A
- Warning: #8A5A00
- Error: #B3261E

Use IBM Plex Sans and IBM Plex Mono with appropriate fallback fonts.

Centralize reusable design tokens as CSS custom properties.

Prioritize a clean, professional business utility interface with clear information hierarchy.

Ensure responsive layouts, accessible contrast, keyboard navigation, labelled form elements, visible focus states and status indicators that do not rely on color alone.

### Accuracy

Use "Format valid" and "Format invalid" instead of claiming official company verification.

Clearly state that MCA registration has not been verified.

Display pending reference-data mappings as provisional. Do not invent or promote unverified codes.

### Restrictions

- No backend.
- No external UI component libraries.
- No unnecessary dependencies.
- Keep docs/reference/ untouched.
- Do not duplicate validation logic in UI components.
- Do not implement CSV export yet.
- Do not modify core contracts unless integration exposes a genuine blocker.

### Workflow

Provide a concise implementation breakdown before making changes, then implement the UI stage.

Replace the Angular starter page and update its default tests to reflect the actual application.

Add meaningful component and integration tests.

Run:
- npx ng test --watch=false
- npx ng build

Start the application and inspect desktop and mobile layouts.

Report:
1. Files created and modified.
2. Implemented functionality.
3. Screenshots of the interface.
4. Actual test results.
5. Production build results and bundle size.
6. Remaining limitations.

Do not proceed to CSV export or deployment until the UI has been reviewed.</WritingBlock>

# 5. Overall project progress

<card gap={3}>
  <caption>Development milestones</caption>
  <box background="surface-tertiary" height="8px" radius="full" clip>
    <box background="#17734A" width="62.5%" height="8px" radius="full"/>
  </box>
  <list connector="solid" marker="number" gap={2}>
    <list-item>Project setup <badge color="success">Completed</badge></list-item>
    <list-item>Modular architecture <badge color="success">Completed</badge></list-item>
    <list-item>Core validation engine <badge color="success">Completed</badge></list-item>
    <list-item>Core quality audit <badge color="success">Completed</badge></list-item>
    <list-item>Audit fixes and regression testing <badge color="success">Completed</badge></list-item>
    <list-item>UI implementation <badge color="warning">Next</badge></list-item>
    <list-item>CSV export and final testing</list-item>
    <list-item>Deployment and submission</list-item>
  </list>
</card>

**Our next priority is a fully working interface.** Once Antigravity completes this stage, send me its implementation report and screenshots so we can review the functionality, visual design, responsiveness and usability together.

## Prompt:
as for the UI i wanna do something in the style of Claude UI especially the color theory, typography and design implementation 

-the design should be easy to navigate for the new users.
-typography and texts should be implemented properly with a proper guidance 
-spaces ont he page should be well used and aligned properly

## Response:
That's a good direction. Rather than making FileSure look like a conventional corporate dashboard, I would give it a **warm, minimal, editorial interface inspired by Claude's design philosophy**.

We'll borrow principles such as neutral colors, thoughtful typography, generous whitespace and low visual noise, while giving FileSure its own distinct visual identity.

# 1. Design direction

<grid columns={2} gap={3}>
  <grid-item>
    <AsyncImage query="Claude AI web interface warm ivory neutral minimal typography" aspectRatio="4:3"/>
    **Warm and approachable**
    <caption>Natural surfaces, restrained colors and comfortable reading.</caption>
  </grid-item>
  <grid-item>
    <AsyncImage query="minimal editorial web application interface warm cream background serif headings clean form design" aspectRatio="4:3"/>
    **Editorial minimalism**
    <caption>Strong hierarchy, intentional alignment and uncluttered layouts.</caption>
  </grid-item>
</grid>

The design should communicate four qualities:

- **Clarity:** Users immediately understand what they need to do.
- **Trust:** Validation results are presented accurately and professionally.
- **Simplicity:** Every visible interface element serves a purpose.
- **Warmth:** The application feels approachable rather than overly technical.

# 2. Color theory

I recommend replacing the original cool blue design palette with a warm neutral palette and a restrained terracotta accent.

<card gap={3}>
  {#each [{name:"Canvas",hex:"#FAF9F5",desc:"Main page background"},{name:"Surface",hex:"#FFFFFF",desc:"Input fields and result surfaces"},{name:"Muted surface",hex:"#F0EEE8",desc:"Secondary controls and expanded details"},{name:"Primary text",hex:"#26251F",desc:"Headings and body text"},{name:"Secondary text",hex:"#6B6960",desc:"Supporting text and instructions"},{name:"Border",hex:"#DDDAD0",desc:"Dividers and structural boundaries"},{name:"Terracotta",hex:"#A34D34",desc:"Primary actions and focus accents"}] as c}
    <row align="center" gap={3}>
      <box background={c.hex} size="48px" radius="md" border/>
      <box flex={1} gap={0}>
        **{c.name}**
        <caption>{c.desc}</caption>
      </box>
      <text color="secondary" size="sm">{c.hex}</text>
      <button size="sm" variant="ghost" uniform onClick={()=>GenUI.copy(c.hex)}><icon name="copy" size="sm"/></button>
    </row>
  {/each}
</card>

### Semantic colors

Keep validation colors separate from our brand palette.

<grid columns={3} gap={2}>
  {#each [{name:"Valid",fg:"#286343",bg:"#EAF3EC"},{name:"Warning",fg:"#8B5C18",bg:"#FBF2E1"},{name:"Invalid",fg:"#A63430",bg:"#FAEAE8"}] as c}
    <grid-item>
      <box background={c.bg} radius="md" padding={3} gap={2} theme="light">
        <box background={c.fg} height="28px" radius="sm"/>
        <text weight="medium" textAlign="center">{c.name}</text>
        <caption textAlign="center">{c.fg}</caption>
      </box>
    </grid-item>
  {/each}
</grid>

### Color usage

Approximately:

<box direction="row" height="36px" radius="md" clip gap={0}>
  <box width="80%" background="#F0EEE8" align="center" justify="center" theme="light">80%</box>
  <box width="15%" background="#6B6960" align="center" justify="center" theme="dark">15%</box>
  <box width="5%" background="#A34D34"/>
</box>

- 80% warm neutral surfaces.
- 15% text, borders and supporting contrast.
- 5% accent and interactive emphasis.

This is a visual guideline, not a rigid mathematical requirement.

# 3. Typography system

Typography should be one of the strongest aspects of FileSure.

I recommend a three-font system with clear responsibilities.

<card gap={4}>
  <svg viewBox="0 0 320 245" width="100%">
    <text x="5" y="14" fontSize="9" fill="currentColor" opacity=".65" letterSpacing="1">HEADINGS — NEWSREADER / GEORGIA</text>
    <text x="4" y="51" fontFamily="Georgia, serif" fontSize="29" fill="currentColor">Check company</text>
    <text x="4" y="82" fontFamily="Georgia, serif" fontSize="29" fill="currentColor">identifiers.</text>
    <line x1="5" x2="315" y1="100" y2="100" stroke="currentColor" opacity=".14"/>
    <text x="5" y="119" fontSize="9" fill="currentColor" opacity=".65" letterSpacing="1">BODY — IBM PLEX SANS</text>
    <text x="5" y="144" fontSize="13" fill="currentColor">Enter your CIN or LLPIN below.</text>
    <text x="5" y="163" fontSize="12" fill="currentColor" opacity=".75">One identifier per line.</text>
    <line x1="5" x2="315" y1="181" y2="181" stroke="currentColor" opacity=".14"/>
    <text x="5" y="200" fontSize="9" fill="currentColor" opacity=".65" letterSpacing="1">IDENTIFIERS — IBM PLEX MONO</text>
    <text x="5" y="227" fontFamily="monospace" fontSize="15" fill="currentColor">L17110MH1973PLC019786</text>
  </svg>
</card>

| Element | Font | Size | Weight |
|---|---|---:|---:|
| Main heading | Newsreader | 40–44px | 400 |
| Section heading | IBM Plex Sans | 22–24px | 500 |
| Card heading | IBM Plex Sans | 18px | 500 |
| Body text | IBM Plex Sans | 15–16px | 400 |
| Button text | IBM Plex Sans | 14px | 500 |
| Supporting text | IBM Plex Sans | 13–14px | 400 |
| CIN and LLPIN values | IBM Plex Mono | 14–16px | 400 |

Newsreader introduces a subtle editorial character, while IBM Plex Sans and Mono remain consistent with our original technical design.

### Typography rules

- Use sentence case instead of unnecessary uppercase headings.
- Keep body line height around 1.5–1.6.
- Limit explanatory paragraphs to a comfortable reading width.
- Use font weight, size and spacing to establish hierarchy.
- Avoid excessive bold text.
- Reserve monospace for identifiers and technical values.
- Never use tiny text for important validation information.

# 4. Layout and space management

Instead of introducing a permanent sidebar, I recommend a focused, single-page workspace. FileSure has one primary task, so a large navigation system would waste valuable space.

## Desktop layout concept

<card padding={2}>
  <svg viewBox="0 0 700 678" width="100%">
    <rect x="0" y="0" width="700" height="678" rx="7" fill="#FAF9F5"/>
    <rect x="0" y="0" width="700" height="52" fill="#FAF9F5"/>
    <text x="32" y="32" fontSize="20" fontFamily="Georgia, serif" fill="#26251F">FileSure.</text>
    <text x="665" y="31" fontSize="12" fill="#6B6960" textAnchor="end">Format guide ↗</text>
    <line x1="0" x2="700" y1="52" y2="52" stroke="#DDDAD0"/>
    <text x="73" y="109" fontSize="34" fontFamily="Georgia, serif" fill="#26251F">Check company identifiers.</text>
    <text x="74" y="135" fontSize="13" fill="#6B6960">Validate CIN and LLPIN formats, identify errors, and understand each result.</text>
    <text x="74" y="183" fontSize="13" fontWeight="600" fill="#26251F">CIN or LLPIN</text>
    <text x="626" y="183" fontSize="11" textAnchor="end" fill="#A34D34">Load examples</text>
    <rect x="73" y="194" width="554" height="133" rx="9" fill="#FFFFFF" stroke="#DDDAD0"/>
    <text x="87" y="218" fontSize="12" fontFamily="monospace" fill="#26251F">L17110MH1973PLC019786</text>
    <text x="87" y="238" fontSize="12" fontFamily="monospace" fill="#26251F">ABC-1234</text>
    <text x="87" y="258" fontSize="12" fontFamily="monospace" fill="#26251F">U12345XX2020PTC123456</text>
    <text x="87" y="313" fontSize="10" fill="#6B6960">One identifier per line</text>
    <text x="613" y="313" fontSize="10" fill="#6B6960" textAnchor="end">3 entries</text>
    <text x="74" y="356" fontSize="12" fill="#6B6960">Clear input</text>
    <rect x="501" y="337" width="126" height="34" rx="7" fill="#A34D34"/>
    <text x="564" y="358" fontSize="12" fontWeight="500" fill="#FFFFFF" textAnchor="middle">Check identifiers</text>
    <line x1="73" x2="627" y1="393" y2="393" stroke="#DDDAD0"/>
    <text x="73" y="423" fontFamily="Georgia, serif" fontSize="23" fill="#26251F">Results</text>
    {#each [{l:"Total",v:"3",c:"#26251F"},{l:"Valid",v:"2",c:"#286343"},{l:"Invalid",v:"1",c:"#A63430"},{l:"Duplicates",v:"0",c:"#8B5C18"}] as item,i}
      <text x={74+i*141} y="451" fontSize="10" fill="#6B6960">{item.l}</text>
      <text x={74+i*141} y="476" fontSize="23" fontWeight="500" fill={item.c}>{item.v}</text>
    {/each}
    <rect x="73" y="490" width="39" height="24" rx="5" fill="#F0EEE8"/>
    <text x="92" y="506" fontSize="11" textAnchor="middle" fill="#26251F">All</text>
    <text x="128" y="506" fontSize="11" fill="#6B6960">Valid</text>
    <text x="175" y="506" fontSize="11" fill="#6B6960">Invalid</text>
    <text x="224" y="506" fontSize="11" fill="#6B6960">Duplicates</text>
    <rect x="73" y="525" width="554" height="51" rx="6" fill="#FFFFFF" stroke="#DDDAD0"/>
    <circle cx="90" cy="550" r="8" fill="#EAF3EC"/>
    <path d="M86 550 l3 3 5-6" stroke="#286343" fill="none" strokeWidth="1.5"/>
    <text x="106" y="547" fontFamily="monospace" fontSize="12" fill="#26251F">L17110MH1973PLC019786</text>
    <text x="106" y="563" fontSize="10" fill="#6B6960">CIN · Format valid</text>
    <text x="609" y="553" fontSize="14" fill="#6B6960">⌄</text>
    <rect x="73" y="584" width="554" height="51" rx="6" fill="#FFFFFF" stroke="#DDDAD0"/>
    <circle cx="90" cy="609" r="8" fill="#FAEAE8"/>
    <path d="M87 606 L93 612 M93 606 L87 612" stroke="#A63430" strokeWidth="1.5"/>
    <text x="106" y="606" fontFamily="monospace" fontSize="12" fill="#26251F">U12345XX2020PTC123456</text>
    <text x="106" y="622" fontSize="10" fill="#A63430">Unrecognized state code: XX</text>
    <text x="609" y="612" fontSize="14" fill="#6B6960">⌄</text>
    <text x="350" y="658" textAnchor="middle" fontSize="10" fill="#6B6960">Format validation only. MCA registration is not verified.</text>
  </svg>
  <caption>Proposed original FileSure interface. Warm surfaces, editorial heading, focused input area and compact expandable results.</caption>
</card>

### Spacing system

Use a consistent 4px-based spacing system instead of arbitrary margins.

<card gap={3}>
  {#each [{n:4,l:"Icon and label spacing"},{n:8,l:"Closely related elements"},{n:12,l:"Controls and compact groups"},{n:16,l:"Standard component padding"},{n:24,l:"Component separation"},{n:32,l:"Section spacing"},{n:48,l:"Major page sections"},{n:64,l:"Large desktop spacing"}] as s}
    <row align="center" gap={3}>
      <text size="sm" weight="medium" width="42px" tabularNums>{s.n}px</text>
      <box width="72px">
        <box background="#A34D34" width={`${s.n}px`} height="12px" radius="sm"/>
      </box>
      <caption>{s.l}</caption>
    </row>
  {/each}
</card>

### Layout rules

- Maximum main content width: approximately 1,040px.
- Desktop horizontal padding: 32px.
- Tablet padding: 24px.
- Mobile padding: 16px.
- Align input, summary and results to the same content boundaries.
- Avoid unnecessarily large cards.
- Keep expanded details within the corresponding result.
- Use borders and dividers instead of heavy shadows.
- Use modest corner radii of 6–12px.
- Allow long identifiers and validation messages to wrap without horizontal scrolling.

# 5. Navigation and user experience

A new user should be able to understand FileSure without reading a separate tutorial.

<list connector="solid" marker="number" gap={3}>
  <list-item>
    **Understand**

    A clear heading and a short description explain the purpose of the tool.
  </list-item>
  <list-item>
    **Enter**

    A prominent input field explains that identifiers should be entered one per line.
  </list-item>
  <list-item>
    **Try**

    A load examples action allows first-time users to explore the tool immediately.
  </list-item>
  <list-item>
    **Validate**

    One obvious primary button performs the main action.
  </list-item>
  <list-item>
    **Review**

    Summary counts and filters provide quick access to valid, invalid and duplicate entries.
  </list-item>
  <list-item>
    **Understand errors**

    Expandable results reveal the segment breakdown, corrections and actionable explanations.
  </list-item>
</list>

### Writing guidelines

| Avoid | Use instead |
|---|---|
| Invalid data | Format invalid |
| Submit | Check identifiers |
| Error occurred | Explain the specific error |
| Unknown state | State code not recognized |
| Verified company | Format valid |
| Input data here | Enter one CIN or LLPIN per line |

The interface should explain what users can do next, not just tell them something is wrong.

# 6. CSS design tokens

We'll keep the styling centralized so the design can evolve without changing every component.

```css
:root {
  /* Surfaces */
  --color-background: #faf9f5;
  --color-surface: #ffffff;
  --color-surface-muted: #f0eee8;
  --color-border: #dddad0;

  /* Typography */
  --color-text: #26251f;
  --color-text-muted: #6b6960;

  /* Brand */
  --color-primary: #a34d34;
  --color-primary-hover: #883e29;

  /* Semantic colors */
  --color-success: #286343;
  --color-success-bg: #eaf3ec;

  --color-warning: #8b5c18;
  --color-warning-bg: #fbf2e1;

  --color-error: #a63430;
  --color-error-bg: #faeae8;

  /* Font families */
  --font-heading: 'Newsreader', Georgia, serif;
  --font-body: 'IBM Plex Sans', sans-serif;
  --font-mono: 'IBM Plex Mono', monospace;

  /* Spacing */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 24px;
  --space-6: 32px;
  --space-7: 48px;
  --space-8: 64px;

  /* Shape */
  --radius-sm: 6px;
  --radius-md: 8px;
  --radius-lg: 12px;

  /* Layout */
  --content-max-width: 1040px;
}
```

We should check actual foreground/background combinations for WCAG AA contrast during implementation.

# 7. Updated Antigravity implementation prompt

Use this prompt **instead of the previous UI prompt**. It incorporates our revised design direction.

<WritingBlock id="81263" variant="standard"># FileSure — UI Implementation and Design System

## Objective

Build a complete, functional, responsive FileSure interface using the existing Angular project and modular validation engine.

The visual direction should be inspired by the design principles of Claude's UI: warm neutral colors, restrained accents, editorial typography, thoughtful whitespace and minimal visual noise.

Create an original FileSure visual identity. Do not reproduce Claude's interface, branding, navigation or exact layouts.

## Source of truth

Inspect AGENTS.md, docs/reference/HANDOFF.md and the existing core implementation before making changes.

Retain all original assignment functionality and technical requirements.

The updated visual design specification below supersedes the original cool-blue design tokens in HANDOFF.md. Leave the archived handoff file unchanged.

## Design principles

- Make the application intuitive for first-time users.
- Establish a clear visual hierarchy.
- Prioritize readable typography and meaningful text.
- Use negative space intentionally.
- Maintain consistent spacing and alignment.
- Avoid unnecessary visual complexity.
- Avoid decorative cards, excessive borders, heavy shadows, gradients and redundant copy.
- Use progressive disclosure for technical validation details.

## Color system

Canvas: #FAF9F5
Surface: #FFFFFF
Muted surface: #F0EEE8
Primary text: #26251F
Secondary text: #6B6960
Border: #DDDAD0
Primary accent: #A34D34
Primary hover: #883E29
Success foreground: #286343
Success background: #EAF3EC
Warning foreground: #8B5C18
Warning background: #FBF2E1
Error foreground: #A63430
Error background: #FAEAE8

Centralize all colors as CSS custom properties.

Use terracotta sparingly for primary actions and interactive accents. Do not use brand colors to indicate validation status.

Verify WCAG AA text contrast and accessible control boundaries.

## Typography

Main editorial heading: Newsreader, with Georgia fallback.

Body text, controls, labels and section headings: IBM Plex Sans.

CIN and LLPIN identifiers: IBM Plex Mono.

Use reliable font loading with appropriate fallbacks. The interface must remain functional and readable if external fonts fail.

Typography scale:
- Main heading: 40–44px desktop, approximately 32px mobile.
- Section headings: 22–24px.
- Component headings: 18px.
- Body: 15–16px.
- Buttons and labels: 14px.
- Supporting text: 13–14px.
- Identifiers: 14–16px monospace.

Use comfortable line heights and sentence case.

Avoid unnecessarily small text, excessive font weights, redundant headings and unclear technical terminology.

## Spacing and layout

Use a 4px-based spacing scale: 4, 8, 12, 16, 24, 32, 48 and 64px.

Use a centered content container with a maximum width of approximately 1040px.

Responsive horizontal padding:
- Desktop: 32px.
- Tablet: 24px.
- Mobile: 16px.

Use subtle borders, 6–12px corner radii and minimal shadows.

Do not introduce a permanent sidebar for this single-purpose tool.

Maintain consistent horizontal alignment across all primary sections.

## Page structure

1. Minimal header with the FileSure identity and accessible format-help action.
2. Editorial page heading and concise explanation.
3. Multiline identifier input with proper label and guidance.
4. Load examples, clear input, line count and primary validation action.
5. Compact validation summary.
6. Result filters.
7. Expandable result rows.
8. Format validation disclaimer.

Do not show unnecessary empty summary cards before validation.

## Functional requirements

- Support multiline CIN and LLPIN input.
- Load examples and clear input.
- Integrate existing checkList().
- Display total, valid, invalid and duplicate counts.
- Provide result filtering.
- Show original and cleaned identifiers when applicable.
- Show formatting corrections and structured validation errors.
- Display CIN six-segment breakdown.
- Display LLP-specific information.
- Display duplicate metadata.
- Clearly indicate provisional reference-data mappings.
- Explain that MCA registration is not verified.
- Handle unknown and foreign identifiers gracefully.
- Provide appropriate empty and large-batch states.

## Angular architecture

Create standalone components under src/app/ui/:

- input-panel/
- summary-bar/
- result-list/
- result-item/
- format-help/

Use Angular signals for shared state and computed values.

Keep the existing validation engine independent of Angular.

No business logic duplication in UI components.

Keep state management simple and component responsibilities explicit.

## Performance

Validate the entire batch.

Initially render approximately 100 matching results and provide a Show more action.

Track rows with stable unique identifiers.

Use computed signals for filtering and summaries.

Do not rerun validation when filters change.

## Accessibility and interaction

- Support keyboard navigation.
- Use visible focus indicators.
- Label all controls properly.
- Use native semantic HTML where practical.
- Do not rely on color alone for status.
- Make expandable result rows keyboard accessible.
- Ensure mobile controls have comfortable touch targets.
- Keep long identifiers and messages within their containers.
- Respect reduced-motion preferences.

## Restrictions

- Plain CSS only.
- No UI libraries or unnecessary dependencies.
- No backend.
- No unrelated changes to core validation logic.
- Keep docs/reference/ untouched.
- Do not implement CSV export yet.

## Implementation workflow

First provide a concise implementation breakdown.

Then implement the UI, replace the Angular starter page, and update the application tests.

Run:
- npx ng test --watch=false
- npx ng build

Inspect the running application at approximately 1440px, 768px and 390px viewport widths.

Test empty input, valid identifiers, invalid identifiers, mixed batches, formatting corrections, duplicates and large batches.

Report exact files changed, actual verification results, desktop and mobile screenshots, accessibility findings and remaining limitations.

Wait for review before proceeding to CSV export and deployment.</WritingBlock>

**My recommendation:** adopt this warm editorial design direction. It will make FileSure feel like a thoughtfully designed modern tool rather than a generic Angular project, while preserving the professional accuracy and usability required by the assignment.

## Prompt:
[Attached: UI implementation.txt]

## Response:
<think>
**Read files**

Worked for 16s
</think>

I've reviewed `UI implementation.txt`. Antigravity has successfully implemented our revised design system and integrated the validation engine into the interface, according to its report.

**The functional implementation looks promising. However, we should not consider the UI complete until we visually inspect it.** Given how important typography, spacing and navigation are to our design goals, passing tests alone is not enough.

# 1. UI implementation assessment

<grid columns={2} gap={3}>
  <grid-item>
    <card gap={1}>
      <caption>Automated tests</caption>
      <title size="2xl" color="success" tabularNums>39/39</title>
      <caption>All passed</caption>
    </card>
  </grid-item>
  <grid-item>
    <card gap={1}>
      <caption>Production build</caption>
      <title size="xl" color="success">Passed</title>
      <caption>264.10 kB initial bundle</caption>
    </card>
  </grid-item>
  <grid-item>
    <card gap={1}>
      <caption>5,000-line processing</caption>
      <title size="2xl" tabularNums>134.52 ms</title>
      <caption>Reported core benchmark</caption>
    </card>
  </grid-item>
  <grid-item>
    <card gap={1}>
      <caption>Visual inspection</caption>
      <title size="xl" color="warning">Pending</title>
      <caption>Desktop, tablet and mobile</caption>
    </card>
  </grid-item>
</grid>

| Area | Status |
|---|---|
| Warm neutral color system | <badge color="success">Implemented</badge> |
| Newsreader typography | <badge color="success">Implemented</badge> |
| IBM Plex Sans and Mono | <badge color="success">Implemented</badge> |
| Centralized design tokens | <badge color="success">Implemented</badge> |
| Modular UI components | <badge color="success">Implemented</badge> |
| Angular signals | <badge color="success">Implemented</badge> |
| Color contrast | <badge color="success">Reported compliance</badge> |
| Responsive layout | <badge color="warning">Needs inspection</badge> |
| Visual hierarchy and spacing | <badge color="warning">Needs inspection</badge> |
| CSS size budget | <badge color="warning">One warning</badge> |

# 2. Color accessibility review

The reported contrast ratios are good.

<card gap={3}>
  {#each [{l:"Primary text",v:14.58,bg:"#FAF9F5",fg:"#26251F"},{l:"Secondary text",v:5.23,bg:"#FAF9F5",fg:"#6B6960"},{l:"Primary button",v:5.72,bg:"#A34D34",fg:"#FFFFFF"},{l:"Success status",v:6.27,bg:"#EAF3EC",fg:"#286343"},{l:"Warning status",v:5.19,bg:"#FBF2E1",fg:"#8B5C18"},{l:"Error status",v:5.70,bg:"#FAEAE8",fg:"#A63430"}] as item}
    <row align="center" gap={3}>
      <box background={item.bg} width="45px" height="38px" radius="sm" align="center" justify="center">
        <svg viewBox="0 0 45 38" width="45px" height="38px"><text x="22.5" y="25" fontSize="20" fontWeight="500" textAnchor="middle" fill={item.fg}>Aa</text></svg>
      </box>
      <box flex={1} gap={1}>
        <row justify="between">
          <text weight="medium" size="sm">{item.l}</text>
          <text size="sm" tabularNums>{item.v.toFixed(2)}:1</text>
        </row>
        <stack block>
          <box background="surface-tertiary" height="8px" radius="full">
            <box background="#478565" height="8px" width={`${item.v/21*100}%`} radius="full"/>
          </box>
          <stack-item placement="center-start">
            <box width={`${4.5/21*100}%`} height="12px" direction="row" justify="end">
              <box width="2px" background="#999999"/>
            </box>
          </stack-item>
        </stack>
      </box>
      <badge color="success">{item.v>=7?"AAA":"AA"}</badge>
    </row>
  {/each}
  <caption>Reported contrast ratios. The marker represents the 4.5:1 AA threshold for normal text.</caption>
</card>

This is encouraging because warm, muted designs can easily suffer from poor text visibility if color contrast is not considered.

Full accessibility compliance still requires testing keyboard navigation, focus management, responsive layouts and assistive technology behaviour.

# 3. Issues we need to address

### A. External font loading

Antigravity modified `angular.json`:

```json
"optimization": {
  "fonts": false
}
```

This is a reasonable solution to the offline build failure. Script and style optimization remain enabled.

However, the deployed application will still depend on Google Fonts for the preferred typography.

For the final version, I recommend considering locally hosted, properly licensed font files so the intended design remains consistent even when external font requests fail.

This is an improvement, not an immediate blocker.

### B. CSS budget warning

<card gap={2}>
  **Result item component stylesheet**

  <title size="2xl" tabularNums>5.15 kB</title>
  <box direction="row" height="14px" radius="sm" clip gap={0}>
    <box background="#478565" width="50%"/>
    <box background="#D6A04B" width="14.375%"/>
    <box background="surface-tertiary" width="35.625%"/>
  </box>
  <row justify="between">
    <caption>0 kB</caption>
    <caption>4 kB warning</caption>
    <caption>8 kB error</caption>
  </row>
</card>

It exceeds the warning threshold by 1.15 kB but remains below the build failure threshold.

We should inspect for redundant styles and opportunities to reuse global design tokens. I would not increase the CSS budget merely to silence the warning.

### C. Git checkpoint

The core files are staged but apparently have not yet been committed.

We should preserve the core and UI as separate commits after reviewing their respective changes.

### D. Reference-data verification

The official verification of the reference dataset remains incomplete. This is a known limitation we must document and communicate in the application.

# 4. Let's inspect the actual interface

You do not need to enable Chrome remote debugging just to review the interface manually.

Open the running application:

[http://127.0.0.1:4200/](http://127.0.0.1:4200/)

Take screenshots of the following states.

<box border radius="lg" padding={3} gap={3}>
  <row align="center">
    <icon name="monitor" size="3xl"/>
    <box flex={1}>
      **Desktop — 1440px**
      <caption>Initial page and populated results</caption>
    </box>
  </row>
  <divider/>
  <row align="center">
    <icon name="tablet" size="3xl"/>
    <box flex={1}>
      **Tablet — 768px**
      <caption>Check alignment, wrapping and spacing</caption>
    </box>
  </row>
  <divider/>
  <row align="center">
    <icon name="smartphone" size="3xl"/>
    <box flex={1}>
      **Mobile — 390px**
      <caption>Check button placement, readability and overflow</caption>
    </box>
  </row>
</box>

To change the viewport in Chrome:

1. Open FileSure.
2. Press `F12`.
3. Press `Ctrl + Shift + M` to open device emulation.
4. Select Responsive.
5. Enter the required viewport width.
6. Capture a screenshot.

## Test with this sample input

<row justify="end">
  <button size="sm" variant="outline" onClick={()=>GenUI.copy("L17110MH1973PLC019786\nABC-1234\nl17110 mh1973plc019786,\nU12345XX2020PTC123456\nABC1234\nF01234\nL17110MH1973PLC019786\nCIN: L17110MH1973PLC019786\nL17110-MH1973-PLC019786\nINVALID")}>
    <icon name="copy" size="sm"/> Copy test input
  </button>
</row>
```text
L17110MH1973PLC019786
ABC-1234
l17110 mh1973plc019786,
U12345XX2020PTC123456
ABC1234
F01234
L17110MH1973PLC019786
CIN: L17110MH1973PLC019786
L17110-MH1973-PLC019786
INVALID
```

This will help us review normal results, corrections, duplicates, unsupported identifiers, error messages and expanded details.

# 5. UI quality review checklist

{@body const groups=[{title:"Typography",items:["Main heading has a clear visual hierarchy","Body text is comfortably readable","Identifiers use monospace correctly","Text does not overflow or truncate unnecessarily"]},{title:"Layout and spacing",items:["All primary sections align consistently","Whitespace feels intentional","No unnecessary cards or empty areas","Mobile layout has no horizontal overflow"]},{title:"Usability",items:["First-time users understand how to begin","Primary action is immediately recognizable","Results and filters are easy to navigate","Error explanations are clear","Expanded details remain easy to read"]},{title:"Accessibility",items:["Keyboard navigation works","Focus indicators remain visible","Status is not communicated by color alone","Format help is accessible and dismissible"]}]}
{@body const [done,setDone]=DIL.useState([])}
<card gap={3}>
  <row align="center" justify="between">
    **Visual quality assessment**
    <title size="xl" tabularNums>{done.length}/17</title>
  </row>
  <box background="surface-tertiary" height="8px" radius="full">
    <box background="#478565" height="8px" radius="full" width={`${done.length/17*100}%`}/>
  </box>
  {#each groups as group,i}
    **{group.title}**
    {#each group.items as item,j}
      <checkbox key={`${i}-${j}`} checked={done.includes(`${i}-${j}`)} onChange={v=>setDone(old=>v?[...old,`${i}-${j}`]:old.filter(x=>x!==`${i}-${j}`))}>{item}</checkbox>
    {/each}
    {#if i!==groups.length-1}<divider/>{/if}
  {/each}
</card>

# 6. Prompt for Antigravity

<WritingBlock id="82417" variant="standard">The UI implementation report is provisionally approved. All 39 reported tests pass and the production build succeeds.

Before making further changes, complete a focused visual quality inspection.

Review the running FileSure application at 1440px, 768px and 390px viewport widths.

Inspect:

1. Empty initial state.
2. Populated input state.
3. Mixed valid and invalid results.
4. Expanded CIN segment breakdown.
5. LLPIN results.
6. Formatting corrections and duplicates.
7. Format help interaction.

Evaluate:

- Actual font loading and typography hierarchy.
- Warm neutral palette and restrained terracotta accent.
- Consistent horizontal alignment.
- Spacing between sections and related elements.
- Efficient use of available page space.
- First-time user guidance.
- Responsive layout and text wrapping.
- Keyboard navigation and focus management.
- Button hierarchy and interaction feedback.
- Unnecessary visual noise or redundant text.

Review the 5.15 kB result-item stylesheet for duplicated or unnecessary rules. Do not increase build budgets simply to suppress the warning.

Review the external font dependency and recommend an appropriate offline-compatible solution without making unrelated configuration changes.

Provide screenshots and a prioritized list of visual improvements.

If automated browser inspection is unavailable, report the limitation and wait for manually supplied screenshots.

Do not redesign the interface or modify additional files until the visual review is approved. Do not begin CSV export or deployment yet.</WritingBlock>

**My recommendation:** send me a screenshot of the actual desktop UI first, preferably showing the populated results and one expanded result. I can then assess the visual composition, typography, color balance, alignment and spacing directly and recommend specific improvements rather than guessing from the implementation report.

## Prompt:
![Image][image-1]

![Image][image-2]

![Image][image-3]

![Image][image-4]

![Image][image-5]

[Attached: image.webp, image(1).webp, image(2).webp, image(3).webp, image(4).webp]

## Response:
I've reviewed all five screenshots. **The visual direction is working well.** The warm neutral palette, serif headings, restrained terracotta accent and minimal navigation give FileSure its own identity.

I wouldn't redesign the application. However, there are several refinements I would make before considering the UI finished.

# 1. Visual design assessment

| Design area | Rating | Observation |
|---|---:|---|
| Color palette | 9/10 | Warm, professional and consistent |
| Typography | 8/10 | Strong primary heading, but supporting text could improve |
| Visual hierarchy | 8/10 | Main action is clear; results need more hierarchy |
| Desktop alignment | 9/10 | Excellent consistent content boundaries |
| Space utilization | 8/10 | Input and expanded results can be more efficient |
| Mobile layout | 7.5/10 | Responsive but somewhat vertically dense |
| First-time user experience | 8/10 | Easy to understand, with some redundant instructions |
| Result presentation | 8/10 | Informative, but technical details could be better organized |

**Overall design: 8.2/10** — a subjective assessment based on the supplied screenshots, not a live usability test.

# 2. Improvements to the input section

### What works well

- The FileSure wordmark.
- The simple header navigation.
- The main serif heading.
- The centered content area.
- The restrained primary button.
- The large and readable input field.

### What I would change

The introductory paragraph is longer than necessary and repeats information within the input panel.

I would simplify it:

**Heading:** Check CINs and LLPINs

**Description:** Validate company and LLP identifiers, identify formatting errors, and understand each result.

Inside the input panel:

- Label: CINs and LLPINs
- Guidance: Enter one identifier per line.
- Privacy note: Checked locally in your browser.

This would give the page a clearer hierarchy and reduce the amount of reading required, especially on mobile.

## Recommended refined layout

<card padding={1}>
  <svg viewBox="0 0 680 435" width="100%">
    <rect width="680" height="435" fill="#FAF9F5" rx="8"/>
    <rect x="39" y="22" width="9" height="9" rx="2" fill="#A34D34"/>
    <text x="55" y="34" fontFamily="Georgia" fontSize="19" fill="#26251F">FileSure</text>
    <rect x="553" y="13" width="90" height="29" rx="6" stroke="#DDDAD0" fill="none"/>
    <text x="598" y="31" textAnchor="middle" fontSize="11" fill="#6B6960">Format help</text>
    <line x1="0" y1="54" x2="680" y2="54" stroke="#DDDAD0"/>
    <text x="39" y="107" fontFamily="Georgia, serif" fontSize="35" fill="#26251F">Check CINs and LLPINs</text>
    <text x="40" y="134" fontSize="12.5" fill="#6B6960">Validate company and LLP identifiers, identify errors, and understand each result.</text>
    <rect x="39" y="165" width="604" height="215" rx="10" fill="#FFFFFF" stroke="#DDDAD0"/>
    <text x="56" y="189" fontSize="13" fontWeight="600" fill="#26251F">CINs and LLPINs</text>
    <text x="626" y="189" fontSize="11" textAnchor="end" fill="#A34D34">Load examples</text>
    <text x="56" y="208" fontSize="11" fill="#6B6960">Enter one identifier per line.</text>
    <rect x="56" y="220" width="570" height="103" rx="6" fill="#FAF9F5" stroke="#8D8A80"/>
    <text x="68" y="242" fontFamily="monospace" fontSize="12" fill="#6B6960">L17110MH1973PLC019786</text>
    <text x="68" y="260" fontFamily="monospace" fontSize="12" fill="#6B6960">AAA-1234</text>
    <text x="615" y="310" textAnchor="end" fontSize="10" fill="#6B6960">0 entries</text>
    <rect x="56" y="337" width="132" height="29" rx="6" fill="#A34D34"/>
    <text x="122" y="355" fontSize="11" fontWeight="600" textAnchor="middle" fill="#FFFFFF">Check identifiers</text>
    <text x="203" y="355" fontSize="11" fill="#6B6960">Clear</text>
    <text x="625" y="355" textAnchor="end" fontSize="10" fill="#6B6960">Ctrl + Enter</text>
    <rect x="41" y="397" width="11" height="9" rx="2" stroke="#6B6960" fill="none"/>
    <path d="M44 397 v-3 a2.5 2.5 0 0 1 5 0 v3" stroke="#6B6960" fill="none"/>
    <text x="58" y="405" fontSize="11" fill="#6B6960">Checked locally in your browser. Nothing is uploaded.</text>
  </svg>
  <caption>Suggested refinement of your existing layout, not a replacement of the design language.</caption>
</card>

# 3. Improve the results summary

Your current summary is compact, which is good. We do not need large dashboard statistic cards.

However, there is an important distinction between validity and other result attributes.

The screenshot shows a foreign company identifier marked **Not checked**, while the summary appears to categorize all nine entries as either valid or invalid.

We should confirm whether that foreign identifier is being included in the invalid count. If so, separate it.

<card gap={3}>
  <row wrap="wrap" align="center" gap={4}>
    <box gap={0}>
      <title size="2xl" tabularNums>9</title>
      <caption>Total entries</caption>
    </box>
    <divider/>
    <box gap={0}>
      <title size="2xl" color="#286343" tabularNums>5</title>
      <caption>Format valid</caption>
    </box>
    <box gap={0}>
      <title size="2xl" color="#A63430" tabularNums>3</title>
      <caption>Format invalid</caption>
    </box>
    <box gap={0}>
      <title size="2xl" color="#8B5C18" tabularNums>1</title>
      <caption>Not checked</caption>
    </box>
  </row>
  <divider/>
  <row wrap="wrap">
    <badge color="warning">2 corrected</badge>
    <badge>1 duplicate</badge>
  </row>
  <caption>Illustrative counts based on the screenshot, assuming the foreign identifier is currently counted as invalid.</caption>
</card>

This is more logically accurate because:

- Valid, invalid and not checked are mutually exclusive outcomes.
- Corrected and duplicate are additional attributes.
- A corrected identifier can also be valid and duplicated.

# 4. Refine the CIN segment breakdown

This is one of the most important features of FileSure.

The current six-card breakdown works, but it repeats values and treats an identifier's connected segments like six independent dashboard cards.

I would introduce a compact segmented identifier followed by its explanations.

{@body const segments=[{v:"L",l:"Listing",d:"Listed",p:"1"},{v:"17110",l:"Industry",d:"Industry code",p:"2–6"},{v:"MH",l:"State",d:"Maharashtra",p:"7–8"},{v:"1973",l:"Year",d:"Incorporation",p:"9–12"},{v:"PLC",l:"Type",d:"Public limited",p:"13–15"},{v:"019786",l:"Registration",d:"Registration number",p:"16–21"}]}
{@body const [selected,setSelected]=DIL.useState(2)}
<card gap={3}>
  <row align="center" justify="between">
    **CIN structure**
    <badge color="success"><icon name="check" size="xs"/> Format valid</badge>
  </row>
  <box direction="row" gap="2px" background="surface-tertiary" radius="md" padding={2}>
    {#each segments as segment,i}
      <pressable key={i} flex={segment.v.length} padding={{y:3,x:1}} background={selected===i?"#EAD9D0":"#F0EEE8"} radius="sm" theme="light" align="center" justify="center" gap={1} onClick={()=>setSelected(i)}>
        <text weight="medium" color="#26251F" textAlign="center" size="md">{segment.v}</text>
      </pressable>
    {/each}
  </box>
  <grid columns={3} gap={2}>
    {#each segments as segment,i}
      <grid-item>
        <pressable padding={2} radius="md" border={{size:1,color:selected===i?"#A34D34":"#DDDAD0"}} gap={1} onClick={()=>setSelected(i)}>
          <caption>{segment.l}</caption>
          <text weight="medium">{segment.v}</text>
          <text size="sm" color="secondary">{segment.d}</text>
        </pressable>
      </grid-item>
    {/each}
  </grid>
  <box background="surface" radius="md" padding={3} gap={1}>
    **{segments[selected].l} — {segments[selected].v}**
    <caption>Character position: {segments[selected].p}</caption>
    {segments[selected].d}
    {#if [0,2,4].includes(selected)}
      <badge color="warning">Reference verification pending</badge>
    {/if}
  </box>
</card>

*Select any segment to explore its details.*

Not every segment requires interaction in the real application. This example illustrates how the user's attention can be directed to the exact section being explained.

The important improvements are:

- Connect the visual breakdown to the original identifier.
- Avoid repeating the same value unnecessarily.
- Highlight invalid segments.
- Retain character positions.
- Preserve the reference-data uncertainty indicators.

# 5. Improve error message presentation

In the invalid result screenshot, the industry-code error is technically informative, but the difference between the letter `O` and digit `0` is difficult to see.

That is precisely the type of error our interface should make obvious.

Instead of emphasizing the internal error code, prioritize the human-readable explanation.

<card gap={3}>
  <row align="center">
    <badge color="danger"><icon name="x" size="xs"/> Format invalid</badge>
  </row>
  <box background="#FAEAE8" radius="md" padding={3} theme="light" gap={2}>
    <text color="#A63430" weight="medium">Industry code must contain five digits.</text>
    <row align="center" gap={1}>
      {#each ["1","7","1","1","O"] as c,i}
        <box background={i===4?"#A63430":"#FFFFFF"} radius="sm" size="32px" align="center" justify="center">
          <text color={i===4?"#FFFFFF":"#26251F"} weight="medium">{c}</text>
        </box>
      {/each}
      <text color="#A63430" size="sm">Letter O</text>
    </row>
    <text color="#6B6960" size="sm">Check character 6 against your original document. No replacement has been made.</text>
  </box>
  <caption>Illustrative O-versus-0 validation error. The actual offending character should come from the validation result.</caption>
</card>

Keep technical error codes such as `CIN_INVALID_INDUSTRY_CODE` available under technical details, rather than making them part of the primary explanation.

# 6. Mobile improvements

The mobile screenshots show that the layout adapts reasonably well. However, the introductory content consumes considerable vertical space.

I recommend:

| Element | Improvement |
|---|---|
| Header | Keep the current compact layout |
| Main heading | Approximately 32px with tight but comfortable line height |
| Description | Reduce to one short sentence |
| Input instructions | Remove repetition |
| Input padding | 16px on small screens |
| Primary action | Full width if buttons cannot fit comfortably |
| Summary | Allow natural wrapping without horizontal overflow |
| Result rows | Maintain readable metadata and identifiers |
| CIN breakdown | Two-column grid on narrow screens |
| Technical details | Collapsed by default |

Avoid reducing all font sizes merely to make the page shorter. Improve content density and remove redundancy instead.

# 7. Final UI refinement prompt

Send the following to Antigravity.

<WritingBlock id="83461" variant="standard">The current FileSure UI screenshots have been reviewed. The overall warm editorial design direction is approved.

Do not redesign the application. Perform a focused UI refinement pass while preserving the existing identity, typography, color palette and modular architecture.

## Priority 1 — Accuracy

- Review the summary count logic for foreign or unsupported identifiers.
- Ensure identifiers whose format was not validated are not misleadingly presented as invalid.
- If necessary, introduce a separate Not checked summary category and filter.
- Keep corrected and duplicate counts as overlapping attributes rather than mutually exclusive validation outcomes.
- Preserve all existing reference-data caveats.

## Priority 2 — Input section

- Shorten the introductory description.
- Remove repeated input instructions and privacy explanations.
- Use concise, helpful microcopy.
- Consider changing Check numbers to Check identifiers for consistency.
- Preserve keyboard shortcuts and load examples.
- Improve control placement without reducing accessibility.

## Priority 3 — Result presentation

- Retain the current compact expandable result layout.
- Improve the CIN breakdown by visually connecting the six segments to the original identifier.
- Reduce unnecessary repetition of segment values.
- Preserve segment names, character positions, extracted meanings and reference uncertainty.
- Highlight invalid segments clearly.
- Make the primary error explanation human-readable.
- Keep internal error codes secondary or under expandable technical details.
- When the error involves visually similar characters such as O and 0, make the distinction explicit based on the actual validator result.
- Never guess or automatically substitute an ambiguous character.
- Avoid repeating the full registration disclaimer in every expanded result where a clearly visible results-level disclaimer provides sufficient context.

## Priority 4 — Responsive design

- Improve mobile vertical spacing by removing redundant content rather than shrinking important text.
- Retain comfortable touch targets.
- Ensure long identifiers wrap without horizontal overflow.
- Preserve compact summary and filter layouts.
- Use a responsive two-column CIN segment grid on narrow screens where appropriate.
- Maintain consistent alignment and readable typography.

## Priority 5 — CSS quality

- Review result-item.component.css for redundant declarations and opportunities to reuse existing design tokens.
- Do not increase the Angular CSS budget simply to remove the warning.
- Preserve accessibility and responsive behaviour during CSS optimization.

## Restrictions

- Preserve the warm neutral palette and terracotta accent.
- Preserve the editorial heading typography.
- Do not introduce a sidebar or unnecessary dashboard cards.
- Do not add dependencies.
- Do not change core validation rules unless an actual correctness issue is discovered.
- Do not remove important validation information.
- Do not implement CSV export yet.

Run the complete test suite and production build after the refinements.

Test desktop, tablet and mobile layouts, and provide updated screenshots and exact changes.

Wait for final UI approval before proceeding to the export and deployment stages.</WritingBlock>

# 8. Final verdict

<box border radius="lg" padding={3} gap={2}>
  <row align="center">
    <icon name="check-circle" color="success" size="xl"/>
    **Visual design direction approved**
  </row>
  - Color theory: retain.
  - Typography: retain with minor hierarchy improvements.
  - Overall layout: retain.
  - Spacing: refine.
  - Error presentation: improve.
  - Mobile usability: refine.
  - Summary accuracy: verify.
</box>

I would limit ourselves to **one final UI refinement pass**. The application already looks polished enough to establish its identity. Our remaining effort should improve clarity and practical usability rather than introduce additional visual complexity.

## Prompt:
[https://github.com/AabithAhmed/Filesure-CIN.git](https://github.com/AabithAhmed/Filesure-CIN.git) "I want you to access this repository and check whether that all the given problem statement from the given task are satisfied or not'

## Response:
<think>
I ran all 29 repository core tests independently using the downloaded TypeScript and a Node assertion adapter; all passed, including the 5,000-line batch. I also found one extra-character edge case that the existing tests miss. The full Angular/Vitest run and live deployment are still unverified.

**⁨Used⁩ ⁨GitHub⁩, ⁨ran⁩ ⁨⁨3⁩ commands⁩, explored files, and searched the web**

The repository is public, and the handoff matches the original task requirements. I’ve confirmed that the core checker and the revised result categories are present. Reference-code verification and submission deliverables are the main things I’m checking next.

**⁨Used⁩ ⁨GitHub and Library⁩**

I’ll compare the repository against the original task handoff, check the implementation and tests, and identify anything missing before submission.

Worked for 2m 41s
</think>

# FileSure — Repository and assignment compliance review

I've successfully accessed your [GitHub repository](https://github.com/AabithAhmed/Filesure-CIN) and inspected the latest `main` branch, including the actual source code, validation rules, UI components, test files, configurations and README.

I compared the implementation against the original [HANDOFF.md](https://github.com/AabithAhmed/Filesure-CIN/blob/main/docs/reference/HANDOFF.md) containing the assignment requirements.

**My verdict: Most of the functional requirements are satisfied. However, the project is not yet completely submission-ready.** There are a few outstanding accuracy, deployment and submission requirements.

<card gap={3}>
  <grid columns={2}>
    <grid-item>
      <caption>Core tests independently checked</caption>
      <title size="2xl" color="success" tabularNums>29/29</title>
    </grid-item>
    <grid-item>
      <caption>Automated tests defined in repository</caption>
      <title size="2xl" tabularNums>40</title>
    </grid-item>
    <grid-item>
      <caption>5,000-line validation benchmark</caption>
      <title size="2xl" tabularNums>27.30 ms</title>
    </grid-item>
    <grid-item>
      <caption>Repository visibility</caption>
      <title size="2xl" color="success">Public</title>
    </grid-item>
  </grid>
  <divider/>
  **Audited commit:** [`11481a5`](https://github.com/AabithAhmed/Filesure-CIN/commit/11481a590897fa5444cc11c2da143e26bb44cf20)

  <caption>The 29 core tests were executed independently using Node.js and an assertion adapter. The full Angular/Vitest suite and production build were not independently executed in this review.</caption>
</card>

## 1. Problem statement compliance

### Mandatory functional requirements

| Requirement | Status |
|---|---|
| Accept multiple CINs and LLPINs | <badge color="success">Satisfied</badge> |
| One identifier per line | <badge color="success">Satisfied</badge> |
| Determine format validity | <badge color="success">Satisfied</badge> |
| Explain exactly why an identifier is invalid | <badge color="success">Satisfied</badge> |
| Distinguish companies and LLPs | <badge color="success">Satisfied</badge> |
| Identify listed and unlisted companies | <badge color="success">Satisfied</badge> |
| Extract state | <badge color="success">Implemented</badge> |
| Extract incorporation year | <badge color="success">Satisfied</badge> |
| Extract company type | <badge color="success">Implemented</badge> |
| Display all validation errors together | <badge color="success">Satisfied</badge> |
| Correct safe formatting mistakes | <badge color="warning">Minor issue</badge> |
| Report every formatting correction | <badge color="warning">Minor issue</badge> |
| Never guess ambiguous characters | <badge color="success">Satisfied for O/0 and I/1</badge> |
| Detect duplicate identifiers | <badge color="success">Satisfied</badge> |
| Handle foreign company numbers | <badge color="success">Satisfied</badge> |
| Handle multiple identifiers on one line | <badge color="success">Satisfied</badge> |
| Verify codes against official MCA sources | <badge color="danger">Incomplete</badge> |
| Explain that format validity does not prove registration | <badge color="success">Satisfied</badge> |

The core implementation is genuinely present in the repository, rather than just described in documentation.

Relevant files:

- [check.ts](https://github.com/AabithAhmed/Filesure-CIN/blob/main/src/app/core/check.ts)
- [clean.ts](https://github.com/AabithAhmed/Filesure-CIN/blob/main/src/app/core/cleaning/clean.ts)
- [cin-validators.ts](https://github.com/AabithAhmed/Filesure-CIN/blob/main/src/app/core/validators/cin-validators.ts)
- [parse.ts](https://github.com/AabithAhmed/Filesure-CIN/blob/main/src/app/core/parsing/parse.ts)

## 2. Original assignment test cases

I independently executed the repository's core logic and tested the expected cases.

| Test input | Expected behaviour | Result |
|---|---|---|
| `L17110MH1973PLC019786` | Valid CIN | <badge color="success">Pass</badge> |
| `l17110 mh1973plc019786,` | Correct formatting and report fixes | <badge color="success">Pass</badge> |
| `aaa1234` | Convert to `AAA-1234` | <badge color="success">Pass</badge> |
| `X17110ZZ2099PLC019786` | Report three errors | <badge color="success">Pass</badge> |
| `L1711OMH1973PLC019786` | Reject without replacing O | <badge color="success">Pass</badge> |
| `aaa–1234` | Correct long dash and lowercase | <badge color="success">Pass</badge> |
| `F01234` | Friendly foreign-company message | <badge color="success">Pass</badge> |
| Blank input | Appropriate empty handling | <badge color="success">Pass</badge> |
| Duplicate CIN | Flag duplicate without changing validity | <badge color="success">Pass</badge> |
| Multiple identifiers on one line | Clear validation error | <badge color="success">Pass</badge> |
| 5,000 identifiers | Process entire batch accurately | <badge color="success">Pass</badge> |

The repository also contains additional tests for all six CIN segments, invalid configuration options, historical codes, reference metadata and invalid duplicates.

[View the complete core test suite](https://github.com/AabithAhmed/Filesure-CIN/blob/main/src/app/core/tests/check.spec.ts).

## 3. Architecture compliance

Your decision to use modular architecture has paid off.

<box border radius="lg" padding={3}>
  <svg viewBox="0 0 340 385" width="100%">
    {#each [{l:"Angular UI components",d:"Input, summary, filters and results"},{l:"Root component",d:"Signals and application coordination"},{l:"Core check()",d:"Validation orchestration"},{l:"Cleaning and parsing",d:"Normalization and classification"},{l:"Independent validators",d:"CIN and LLPIN validation rules"},{l:"Reference datasets and models",d:"Centralized codes and contracts"}] as s,i}
      <rect x="26" y={8+i*63} width="288" height="47" rx="7" fill={i<2?"#A34D3410":"#2863430D"} stroke={i<2?"#A34D34":"#286343"}/>
      <text x="170" y={27+i*63} textAnchor="middle" fontSize="13" fontWeight="600" fill="currentColor">{s.l}</text>
      <text x="170" y={43+i*63} textAnchor="middle" fontSize="10" opacity=".7" fill="currentColor">{s.d}</text>
      {#if i<5}<path d={`M170 ${55+i*63} V${68+i*63} m-4 -5 l4 5 4 -5`} stroke="currentColor" opacity=".4" fill="none"/>{/if}
    {/each}
  </svg>
</box>

| Technical requirement | Status |
|---|---|
| Angular standalone components | <badge color="success">Satisfied</badge> |
| Angular signals | <badge color="success">Satisfied</badge> |
| TypeScript | <badge color="success">Satisfied</badge> |
| Plain CSS and design tokens | <badge color="success">Satisfied</badge> |
| Framework-independent validation core | <badge color="success">Satisfied</badge> |
| No backend | <badge color="success">Satisfied</badge> |
| No UI component libraries | <badge color="success">Satisfied</badge> |
| Centralized reference data | <badge color="success">Satisfied</badge> |
| Easily extendable validation rules | <badge color="success">Satisfied</badge> |
| Angular-compatible test structure | <badge color="success">Satisfied</badge> |

This architecture should also help you during the next interview round if they ask you to modify a validation rule, add another code or change the interface live.

## 4. UI and usability compliance

The latest repository already contains the improvements we discussed during the previous visual review.

| Feature | Status |
|---|---|
| Warm editorial design system | <badge color="success">Implemented</badge> |
| Clear first-time user guidance | <badge color="success">Implemented</badge> |
| Load examples | <badge color="success">Implemented</badge> |
| Clear input | <badge color="success">Implemented</badge> |
| Result filtering | <badge color="success">Implemented</badge> |
| Separate Not checked category | <badge color="success">Implemented</badge> |
| Expandable result details | <badge color="success">Implemented</badge> |
| Six-segment CIN breakdown | <badge color="success">Implemented</badge> |
| LLPIN details | <badge color="success">Implemented</badge> |
| Accessible status indicators | <badge color="success">Implemented</badge> |
| Keyboard shortcut | <badge color="success">Implemented</badge> |
| Responsive CSS | <badge color="success">Implemented</badge> |
| Large-batch progressive rendering | <badge color="success">Implemented</badge> |
| Final desktop and mobile browser inspection | <badge color="warning">Needs verification</badge> |

The [root component](https://github.com/AabithAhmed/Filesure-CIN/blob/main/src/app/app.component.ts) correctly implements a 100-result initial rendering limit and a Show more mechanism. Filtering does not rerun the validation engine.

The revised [result component](https://github.com/AabithAhmed/Filesure-CIN/blob/main/src/app/ui/result-item/result-item.component.html) also includes the connected CIN breakdown and collapsible technical details.

# 5. Issues I found

## Issue 1 — Official reference-data verification is incomplete

<badge color="danger">High priority</badge>

This is the largest outstanding functional requirement.

The original task explicitly calls for verifying the reference codes against official MCA sources.

Currently, [codes.ts](https://github.com/AabithAhmed/Filesure-CIN/blob/main/src/app/core/data/codes.ts) contains:

- 42 state and RoC codes.
- 12 company-type codes.
- 2 listing-status codes.

All 56 entries are marked `pending_verification`.

The application responsibly discloses this uncertainty, but the requirement itself remains incomplete.

Particular attention should be given to:

- `FLC`
- `PN` and `TZ`
- `OR` and `OD`
- `TG` and `TS`
- `UR` and `UT`

**Recommendation:** Verify the codes with authoritative source evidence and record the actual source URLs. Do not mark codes verified without sufficient evidence.

## Issue 2 — A formatting correction bug

<badge color="danger">High priority</badge>

I discovered an edge case that your existing tests do not cover.

Consider this input:

```text
éL17110MH1973PLC019786
```

The current application returns:

<card gap={2}>
  <caption>Actual input</caption>
  `éL17110MH1973PLC019786`
  <caption>Cleaned value</caption>
  `L17110MH1973PLC019786`
  <row align="center">
    <badge color="success">Format valid</badge>
    <caption>Removed punctuation around the number</caption>
  </row>
</card>

This is incorrect because `é` is a letter, not punctuation. The application has silently changed an extra character into a formatting correction instead of rejecting the identifier.

The cause is this expression in [clean.ts, line 3](https://github.com/AabithAhmed/Filesure-CIN/blob/main/src/app/core/cleaning/clean.ts#L3):

```typescript
const SURROUNDING_PUNCTUATION_PATTERN =
  /^[^a-z0-9]+|[^a-z0-9]+$/gi;
```

It treats anything outside ASCII letters and digits as removable punctuation.

**Required fix:**

- Remove only explicitly permitted surrounding punctuation.
- Preserve unexpected letters and symbols for validation.
- Add regression tests for Unicode letters and unexpected characters.
- Preserve the existing safe formatting behaviour.

## Issue 3 — Outer whitespace correction is not reported

<badge color="warning">Low priority</badge>

The tool trims leading and trailing whitespace silently.

We deliberately preserved this behaviour from the original prototype. However, the assignment states that each formatting correction should be shown.

For strict compliance, I would report outer whitespace removal as a correction too, and update the corresponding tests.

## Issue 4 — Results can become stale after editing input

<badge color="warning">Medium priority</badge>

The root component retains previously generated results when the user edits the input.

This is not necessarily wrong because validation runs on demand, but the displayed results may no longer correspond to the current contents of the textarea.

I recommend displaying a small message when input changes after validation:

> Input changed. Check identifiers again to update your results.

This is a small but useful usability improvement.

# 6. Submission requirements

The submission checklist in the original handoff is particularly important.

| Deliverable | Status |
|---|---|
| Public GitHub repository | <badge color="success">Completed</badge> |
| Working live application link | <badge color="warning">Not verified</badge> |
| GitHub Pages deployment | <badge color="warning">Not confirmed</badge> |
| README documentation | <badge color="warning">Basic version exists</badge> |
| Unedited AI conversation exports | <badge color="danger">Missing from repository</badge> |
| Unscripted demonstration video under 10 minutes | <badge color="warning">Not verified</badge> |

I checked the repository file tree. There is currently no `ai-chats/` directory, no GitHub Actions workflow and no separate deployment branch.

I also could not verify the expected GitHub Pages URL.

These do not prove that deployment or video preparation has not happened elsewhere, but they remain unconfirmed submission requirements.

## Important: GitHub Pages configuration

Your application currently has:

```html
<base href="/" />
```

For a GitHub Pages project hosted under `/Filesure-CIN/`, build it with the correct base path:

```powershell
npx ng build --base-href /Filesure-CIN/
```

Otherwise the deployed website may fail to load its JavaScript and CSS assets.

## README improvements

Your [README.md](https://github.com/AabithAhmed/Filesure-CIN/blob/main/README.md) currently explains development, building and testing. I would also include:

- Live application URL.
- Project purpose.
- Supported features.
- Installation instructions using `npm ci`.
- Example inputs.
- Architecture overview.
- Reference-data sources and limitations.
- Important technical design decisions.

# 7. Are CSV export and copy results mandatory?

**No.**

The original handoff explicitly identifies these as extras to implement only after the required functionality works.

| Feature | Status | Mandatory? |
|---|---|---|
| CSV export | Not implemented | No |
| Copy results | Not implemented | No |

The current `export.ts` file is empty, but I would not prioritize optional functionality over deployment, reference-data verification and the required submission materials.

# 8. Final action plan

Given the deadline of **2 January 2027, 11:59 pm IST**, I recommend finishing the following tasks in priority order.

{@body const tasks=[{t:"Fix Unicode and unexpected-character cleaning behaviour",p:"Critical"},{t:"Verify MCA reference-code data",p:"High"},{t:"Run full Angular tests and production build",p:"High"},{t:"Deploy to GitHub Pages",p:"Critical"},{t:"Verify live URL in a private browser window",p:"Critical"},{t:"Complete final mobile and desktop testing",p:"High"},{t:"Improve README documentation",p:"High"},{t:"Export all required AI conversations without editing",p:"Critical"},{t:"Record the unscripted demonstration video",p:"Critical"}]}
{@body const [done,setDone]=DIL.useState([])}
<card gap={3}>
  <row align="center" justify="between">
    **Remaining submission checklist**
    <title size="xl" tabularNums>{done.length}/{tasks.length}</title>
  </row>
  <box background="surface-tertiary" radius="full" height="8px" clip>
    <box background="#286343" width={`${done.length/tasks.length*100}%`} height="8px" radius="full"/>
  </box>
  {#each tasks as task,i}
    <checkbox key={i} checked={done.includes(i)} onChange={v=>setDone(old=>v?[...old,i]:old.filter(x=>x!==i))}>
      <row align="center" wrap="wrap">
        <box flex={1}>{task.t}</box>
        <badge color={task.p==="Critical"?"danger":"warning"}>{task.p}</badge>
      </row>
    </checkbox>
  {/each}
</card>

# 9. Overall assessment

<card gap={3}>
  {#each [{l:"Architecture and maintainability",v:95},{l:"Core validation functionality",v:93},{l:"Testing coverage",v:90},{l:"UI and usability",v:88},{l:"Reference-data reliability",v:55},{l:"Submission readiness",v:65}] as item}
    <box gap={1}>
      <row justify="between">
        <text weight="medium" size="sm">{item.l}</text>
        <text tabularNums>{item.v}/100</text>
      </row>
      <box background="surface-tertiary" height="8px" radius="full" clip>
        <box background={item.v>=85?"#286343":item.v>=65?"#B78B3C":"#A63430"} width={`${item.v}%`} height="8px" radius="full"/>
      </box>
    </box>
  {/each}
  <caption>My qualitative assessment based on the repository inspection, previous screenshots and independent core tests. These are not official assignment grades.</caption>
</card>

**Final verdict:** You have built a strong, maintainable and largely functional solution that satisfies most of the assignment's technical requirements. I would not recommend any major redesign or architectural changes at this point.

Focus on the identified cleaning bug, official reference-data verification, live deployment and submission deliverables.

I have not modified your GitHub repository. This was a read-only audit, and the compliance assessment uses the available original handoff as the assignment specification. If there is a separate original problem-statement document from FileSure, that should also be checked before final submission.

## Prompt:
ok first lets go with the unicode and unexpected charactee cleaning problem and the MCA reference data all the other things i can do manually

-deployed on vercel
-tested for mobile,pc and tablet
-live URL tested([https://filesure-cin.vercel.app/](https://filesure-cin.vercel.app/))

remaining works will be done by me manually

## Response:
<think>
**⁨Ran⁩ ⁨1 command⁩ and ⁨used⁩ ⁨GitHub⁩**

The full Angular suite passed: **42/42 tests**, and the production build succeeded. I’m putting the changes on a separate GitHub branch so you can review and merge them without me touching `main` or your live Vercel site.

**⁨Ran⁩ ⁨⁨3⁩ commands⁩ and ⁨used⁩ ⁨GitHub⁩**

The source audit is now at 52 of 57 supported mappings, with five clearly marked provisional. I’ve retrieved the full repository and am attempting the Angular test suite and production build before creating the review branch.

**⁨Ran⁩ ⁨⁨63⁩ commands⁩, searched the web, ⁨used⁩ ⁨GitHub⁩, and explored files**

The Unicode fix now rejects extra letters, full-width digits, invisible controls and emoji with an explicit character code and position, without altering the input. All 31 core tests pass in the independent Node check. I also confirmed `LH` for Ladakh from an official government document; six older archive mappings still lack sufficient evidence.

**Searched the web, explored files, ⁨used⁩ ⁨GitHub⁩, and ⁨ran⁩ ⁨⁨3⁩ commands⁩**

I found direct government evidence for the CIN structure, the Pune and Coimbatore codes, and the company-type descriptions—including the disputed `FLC` meaning. I’ll record what each source actually establishes and keep unsupported mappings provisional rather than marking them verified.

**⁨Ran⁩ ⁨1 command⁩, searched the web, ⁨used⁩ ⁨GitHub⁩, and explored files**

I’ll focus exclusively on the cleaning bug and MCA reference data. I’ll check the latest repository state, investigate authoritative code sources, and preserve the existing UI and deployment.

Worked for 11m 27s
</think>

Ahmed, I've implemented the two remaining technical improvements directly in your FileSure repository.

I created a separate branch so that your existing production deployment remains unaffected.

**[Review the changes on GitHub](https://github.com/AabithAhmed/Filesure-CIN/compare/main...fix/identifier-cleaning-reference-data)**

## 1. Implementation status

<card gap={3}>
  {#each [{name:"Unicode and unexpected character handling",status:"Completed",color:"success"},{name:"MCA reference-data verification",status:"Partially verified",color:"warning"},{name:"Automated unit and component tests",status:"42/42 passed",color:"success"},{name:"Production build",status:"Passed",color:"success"},{name:"Vercel deployment",status:"Completed by you",color:"success"},{name:"Mobile, tablet and desktop testing",status:"Completed by you",color:"success"},{name:"Live URL testing",status:"Completed by you",color:"success"}] as item}
    <row align="center">
      <text>{item.name}</text>
      <spacer/>
      <badge color={item.color}>{item.status}</badge>
    </row>
  {/each}
</card>

## 2. Unicode and unexpected character cleaning

Previously, the cleaning function could silently remove unsupported characters from the beginning or end of an identifier, causing invalid input to be classified as valid.

I've replaced that behavior with an explicit list of permitted formatting corrections.

| Input | New behavior |
|---|---|
| `éL17110MH1973PLC019786` | <badge color="danger">Rejected</badge> |
| `L17110MH1973PLC019786😀` | <badge color="danger">Rejected</badge> |
| CIN containing full-width digits | <badge color="danger">Rejected</badge> |
| CIN containing zero-width spaces | <badge color="danger">Rejected</badge> |
| `l17110mh1973plc019786` | <badge color="success">Corrected</badge> |
| `“L17110MH1973PLC019786”` | <badge color="success">Corrected</badge> |
| `AAA–1234` | <badge color="success">Corrected</badge> |
| `AAA1234` | <badge color="success">Corrected</badge> |

### Improved error reporting

Unsupported characters now produce:

- A dedicated `UNEXPECTED_CHARACTER` error code.
- The offending character.
- Its Unicode code point.
- Its position in the original input.
- Human-readable guidance.
- Preservation of the original input without guessing replacements.

This applies to both individual and bulk validation.

## 3. MCA reference-data verification

<card gap={3}>
  <caption>Reference-data verification coverage</caption>
  <row align="end">
    <title size="2xl" color="success" tabularNums={true}>91.2%</title>
    <spacer/>
    <text color="secondary" size="sm">52 of 57 mappings</text>
  </row>
  <box height={3} radius="full" background="#EAC77E" clip={true}>
    <box background="#43836B" width="91.23%" height={3} radius="full"/>
  </box>
  <row>
    <row align="center">
      <box size="10px" background="#43836B" radius="sm"/>
      <text size="sm">52 verified</text>
    </row>
    <spacer/>
    <row align="center">
      <box size="10px" background="#EAC77E" radius="sm"/>
      <text size="sm">5 pending</text>
    </row>
  </row>
  <divider/>
  {#each [{name:"Listing status codes",count:2,total:2},{name:"State / RoC codes",count:38,total:43},{name:"Company type codes",count:12,total:12}] as item}
    <row>
      <text weight="medium" size="sm">{item.name}</text>
      <spacer/>
      <text size="sm" tabularNums={true}>{item.count}/{item.total}</text>
    </row>
    <box height={2} background="#EAC77E" radius="full" clip={true}>
      <box height={2} width={`${item.count/item.total*100}%`} background="#43836B" radius="full"/>
    </box>
  {/each}
</card>

### Important findings

| Code | Meaning | Status |
|---|---|---|
| `LH` | Ladakh | <badge color="success">Verified · newly added</badge> |
| `LD` | Lakshadweep | <badge color="success">Verified</badge> |
| `PN` | Maharashtra – RoC Pune | <badge color="success">Verified</badge> |
| `TZ` | Tamil Nadu – RoC Coimbatore | <badge color="success">Verified</badge> |
| `TG` | Telangana | <badge color="success">Verified</badge> |
| `OR` | Odisha | <badge color="success">Verified</badge> |
| `UR` | Uttarakhand | <badge color="success">Verified</badge> |
| `FLC` | Public financial lease company | <badge color="success">Verified</badge> |

I used published government documentation and actual published CIN records as evidence. For example, the official MCA newsletter establishes the Telangana code `TG`, while the government's FIU-IND reporting manual documents company-type codes, including `FLC`.

### Codes still requiring verification

| Code | Proposed mapping |
|---|---|
| `LA` | Ladakh |
| `OD` | Odisha |
| `SK` | Sikkim |
| `TS` | Telangana |
| `UT` | Uttarakhand |

I have deliberately retained these as **pending verification**, rather than presenting assumptions as verified facts. They remain accepted for format checking to preserve backward compatibility, with their provisional status displayed.

### Official resources

- [MCA metadata documentation](https://www.mcacdm.nic.in/docs/metadata.pdf)
- [MCA Section 25 company records](https://www.mca.gov.in/MCA21/dca/RegulatoryRep/pdf/Section25_Companies.pdf)
- [MCA EES company records](https://www.mca.gov.in/MCA21/dca/EES_Companies_List/List_of_companies_from_LTOQ.pdf)
- [MCA June 2014 newsletter](https://www.mca.gov.in/Ministry/pdf/Monthly_Newsletter_June_2014.pdf)
- [FIU-IND official reporting manual](https://fiuindia.gov.in/pdfs/quicklinks/User_Manual_Reports_FINGate_Portal.pdf)

Every verified entry now contains its source URL, verification status and supporting evidence note.

**Limitation:** These sources establish the documented use of the supported codes, but they do not constitute a complete MCA master code table or confirm that a particular company is currently registered.

## 4. Architecture and maintainability

I've preserved your original modular architecture.

```text
src/app/core/
├── cleaning/
│   └── clean.ts                   Updated
├── data/
│   └── codes.ts                  Updated
├── models/                       Unchanged
├── parsing/                      Unchanged
├── validators/
│   ├── identifier-validators.ts  Updated
│   └── index.ts                  Updated
├── tests/
│   └── check.spec.ts             Updated
└── check.ts                     Updated

docs/
└── reference-verification.md    New
```

The reference-data documentation explains how to verify and add future codes without rewriting the validation engine.

- No new dependencies.
- No external runtime API calls.
- No backend requirements.
- No UI design changes.
- No changes to your Vercel configuration.
- Browser-only validation preserved.

## 5. Testing results

<card gap={3}>
  <grid columns={3}>
    <grid-item>
      <caption>Tests passed</caption>
      <title size="2xl" color="success">42/42</title>
    </grid-item>
    <grid-item>
      <caption>Tests failed</caption>
      <title size="2xl">0</title>
    </grid-item>
    <grid-item>
      <caption>Test suites</caption>
      <title size="2xl">5/5</title>
    </grid-item>
  </grid>
  <divider/>
  <row>
    **Production build**
    <spacer/>
    <badge color="success">Successful</badge>
  </row>
  <row>
    Initial bundle size
    <spacer/>
    **274.20 kB**
  </row>
  <row>
    Estimated transfer size
    <spacer/>
    **72.06 kB**
  </row>
</card>

Both the actual Angular test suite and production build were executed successfully.

## 6. How to access the changes

**Repository:** [Filesure-CIN](https://github.com/AabithAhmed/Filesure-CIN)

**Branch:**
```text
fix/identifier-cleaning-reference-data
```

You can open the branch in Antigravity using the following commands:

```powershell
git fetch origin
git switch fix/identifier-cleaning-reference-data
npm ci
npm test -- --watch=false
npm run build
```

Once you're satisfied, you can merge it into `main`.

## 7. Remaining checklist

- [x] Fix Unicode character cleaning.
- [x] Add unexpected character error handling.
- [x] Audit MCA reference data.
- [x] Document government sources.
- [x] Add regression tests.
- [x] Pass automated tests.
- [x] Pass production build.
- [ ] Verify the five outstanding reference mappings.
- [ ] Review and merge the improvement branch.
- [ ] Retest the updated production deployment.

Your existing `main` branch and [live Vercel application](https://filesure-cin.vercel.app/) have not been modified.

**My recommendation:** Review and merge this branch after your manual checks. The validation engine is now more robust, better documented, and remains flexible enough for future expansion.

<!-- Image References -->

[image-1]: data:image/webp;base64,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

[image-2]: data:image/webp;base64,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

[image-3]: data:image/webp;base64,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

[image-4]: data:image/webp;base64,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

[image-5]: data:image/webp;base64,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

