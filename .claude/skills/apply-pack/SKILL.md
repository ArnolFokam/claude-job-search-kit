---
name: apply-pack
description: Build the full application pack for each role in jobs/to-apply (verified dossier, tailored CV, cover letter, pre-filled application-form.md), then drive the portal in Chrome and stop before Submit. Use when asked to prepare or fill job applications, work through to-apply, or fill a form in the browser. Args (optional) {role: "path to one role folder", stage: "pack" | "fill"}.
---

# apply-pack

One role at a time, start to finish. **The user presses Submit. Never you.**

Two stages, separate on purpose: **pack** builds the files, **fill** drives the browser. Never start
`fill` for a role whose pack is not finished and read by the user.

## 0. Preflight, once per session

1. Read `PROFILE.md` and `jobs/ANSWERS.md` in full. `ANSWERS.md` is the only source for an answer
   about the user. **Never invent an answer that is not in it.**

   🚨 **Dated entries in `ANSWERS.md` supersede any list written into a prompt, including one written
   by Claude.** A never-claim list copied into a prompt goes stale: if the user later says "I have
   used Kubernetes", an old copy still forbids it, and a CV loses a requirement it could have met.
   **Where a prompt and a dated `ANSWERS.md` entry disagree, the file wins; say so in the report.**
2. Read `jobs/FORM-MECHANICS.md` for the portal traps.
3. List the roles: `ls -d jobs/to-apply/*/*/`. Report the list and the stage each is at. Do not start
   more than one role without saying which you are doing.

## 1. Verify the posting (every role, no exceptions)

A dossier can be stale. **Open the live posting before building anything.**

| Check | Rule |
|---|---|
| Live, same location, same remote terms | Gone → `git mv` the folder to `jobs/rejected/`, note "closed before applying", stop |
| Contract type | Against the contract kill rule in `PROFILE.md` |
| Sponsorship | Only if `PROFILE.md` says they need it: check the register it names. Not on it → report and stop; this is the user's decision |
| Salary | Against the range in `PROFILE.md`. Report a mismatch; do not kill on it alone |
| Every other kill rule in `PROFILE.md` | A role that fails one is **reported, not applied to**. Finish the other roles |

Then **rewrite section 2 of the role `README.md`** as a claim-by-claim table from the posting's
verbatim requirements, and rewrite the Gaps list. The gaps are the never-claim list for this role.

## 2. CV

Invoke the `tailor-cv` skill with this role folder. Do not hand-roll it.

## 3. Cover letter: only when there is somewhere to put it

Write one when the portal has a cover-letter field or upload, or the posting asks for one. Check
first whether the employer says letters are read. Use `templates/role/cover-letter.tex`, compiled to
PDF in the role folder.

Follow the writing rules in `CLAUDE.md` and `PROFILE.md`: one story, never argue the fit, lead with the
strength, never volunteer a gap, never confrontational, plain words.

## 4. `application-form.md`: the pack's real deliverable

Copy `templates/role/application-form.md` into the role folder and fill it:

* **Portal** URL, login needed or not, and **Status:** 🆕 Not submitted
* A field-by-field table: every question the form asks, and the answer **traced to `ANSWERS.md`**
* Every free-text answer written out in full, ready to paste
* **"The user must answer these":** questions with no answer in the record (never invent one); any
  number the form forces that is not settled; anything needing a judgement call
* **"Leave for the user":** every consent box, legal attestation and demographic question

This file is what the user reads before you touch the browser.

## 5. Fill: in Chrome, supervised, one role per tab

Invoke the `claude-in-chrome` skill first. `tabs_context_mcp`, then a new tab. Close it when done.

**Order matters.** Upload the CV **first**, then fill the text fields: some portals (Ashby) silently
wipe text fields typed before an upload. Then screenshot the whole form and hand over.

### 🛑 Hard stops. These are not preferences.

* **Never click Submit, Apply, Send or Confirm.** Fill everything, screenshot it, hand it over.
* **Never create an account and never enter a password.** If the portal needs a login, stop and ask
  the user to sign in.
* **Never solve a CAPTCHA.** Stop and hand over.
* **Never tick a consent, privacy, marketing or legal-attestation box.** List them and leave them.
* **Never answer a voluntary demographic question**, even if `ANSWERS.md` records the user's answers.
* **Decline non-essential cookies.**
* **Never invent an answer.** A field with no answer in the record stays empty and goes on the list.
* If a tool call fails two or three times, stop and ask. Do not keep retrying.

### Hand over like this

One message: what is filled, what is deliberately blank and why, what the user must decide, and the
screenshot. Then stop.

## 6. Record, after the user says it is submitted

Never before: a filled form is not an application.

1. `git mv` the role folder to `jobs/waiting/`
2. Set `**Status:** ✅ Submitted <date>` in `application-form.md` and the folder `README.md`
3. Add or update the tracker row in `jobs/JOB-APPLICATIONS.md` and recount the header:
   `awk -F'|' '/^\| \[/ {gsub(/^ +| +$/,"",$3); c[$3]++} END{for(k in c) print k, c[k]}' jobs/JOB-APPLICATIONS.md`
4. Append a dated section to `jobs/JOB-APPLICATIONS-LOG.md`: what was submitted, any new answers given,
   and **any portal trap found, which also goes in `jobs/FORM-MECHANICS.md`**
5. Do not commit unless asked

## 7. Report

Per role, one line: verified · CV · letter · form pack · filled · submitted. Then the decisions left
to the user, and any kill rule that fired.
