# Form mechanics: portal traps, per platform

**Read this before filling any form.** `ANSWERS.md` holds the answers; this file holds the ways a
form will mangle them. Every entry here was found on a real application. When you find a new one, add
it with the platform and the date.

---

## Ashby

1. 🚨 **The CV upload silently wipes text fields filled before it.** Upload the CV first, then type.
2. 🚨 **Never set a field programmatically.** Ashby can silently drop programmatically set values, and
   the submit then fails. Type text fields by keyboard.
3. **The Yes/No control can ignore clicks.** Focus it, then press **Space**.
4. 🚨 **The country typeahead is not ordered by match.** Down+Return can pick the wrong country. Type
   the full name and **read back what is selected**.
5. **Dependent fields:** a visa-status question may appear only after "currently based in" is
   answered. Answer location questions first.

⚑ Many Ashby forms have no cover letter and no free-text box. The CV is then the whole pitch.

## Greenhouse

* **Dependent fields:** the race question can appear only after "Are you Hispanic/Latino?" is answered.
  Do not report a field as absent before answering the question above it.
* 🚨 **Single selects are custom comboboxes, not native `<select>` elements.** Setting one by script can
  report success while the control still reads "Select...". Open the flyout, click the option, verify by
  screenshot.
* Typed values can render late. Type once, wait, read back; retyping doubles the text.
* The public API (`?questions=true`) may not list every field the live form shows. Read the live page
  before the last field.
* Some forms make a demographic question required (an "I don't wish to answer" option is accepted) and
  a demographic-data consent box required even when every field is blank. That box is the user's.

## Lever

* 🚨 **Lever parses the name and links from the CV body, not just the PDF metadata.** Check every
  prefilled field after upload.
* 🚨 **Typing into a prefilled box appends.** Click, select all, delete, then type. Read every link back.
* Location fields want a pick from the suggestion list, not plain text.
* Lever shows an application reference after submit. Record it.

## Workday

* 🛑 **Step 1 creates an account and sets a password. That is the user's.** Never create it.
* 🛑 **The terms consent is the user's.**
* Fill one step at a time, verify, then move on. Hand over before the review step.
* Candidate Home showing the application as active is the confirmation that it landed.

## Workday and Oracle liveness

> **HTTP 200 on an Oracle or Workday careers URL proves nothing.** Both serve JavaScript shells that
> return 200 whatever the requisition's state. Verify the requisition through the platform's API, on
> the platform's own host, and check it appears in the **live list**, not only by id.

---

## Cross-platform

* **Numeric-only salary fields.** A range like `80,000 - 120,000` can be parsed as one huge number.
  Enter digits only: `80000`.
* **Work-authorisation selects.** Where a select forces one choice and the honest answer is "both"
  (e.g. allowed to work now, but would need new sponsorship to change employer), use the wording in
  `ANSWERS.md` and let a free-text box carry the detail.
* **Voluntary demographic fields are left unset.** The user fills them if they wish.
* **Verify long free text by hash.** Save the approved answer to a file, then compare the SHA-256 of
  what was typed with the file, so what the employer receives is exactly what the user approved.
* 🛑 **Re-read the live posting before the last field.** Location, remote terms and contract type change,
  and the dossier can be stale.
* **Recurring blockers that need the user:** phone number, legal name, salary expectation, account
  creation. A role held up only by these stays "To apply" with the blocker named in its comment.
* **A cover letter is not always read.** Some upload pages say so. Check before writing one.
