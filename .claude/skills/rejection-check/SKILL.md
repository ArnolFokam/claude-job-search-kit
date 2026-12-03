---
name: rejection-check
description: Read the last N days of email for job rejections and interview replies, check each one against jobs/JOB-APPLICATIONS.md and the jobs/ folders, and fix what is missing or wrong. Use when asked to "check rejections", update application statuses from mail, or audit the tracker against the inbox. Needs a Gmail connector. Args (optional): {days: 14}
---

# rejection-check

Keep `jobs/` honest against the inbox. Rejections are the easy half; the same pass catches interview
invites and bookings, which move a role out of `waiting/`.

## 1. Read the mail

Search `newer_than:{days}d -in:sent` and page through **all** results. Read the full text of anything
that is a decision (`get_thread`, plain text). **Never judge from the snippet alone.**

Classify each job-related thread:

| Kind | Signals |
|---|---|
| ❌ Rejection | "unfortunately", "regret", "not moving forward", "won't be progressing", "decided not to", LinkedIn "Your application to X" from `jobs-noreply@linkedin.com` |
| 🗣️ Progress | interview or screen invite, scheduling link, calendar invite, Calendly / cal.com / Ashby booking |
| ✅ Offer | offer letter, verbal offer, contract |
| ⏳ Ack | "thank you for applying", "received your application" (the role should already be in `waiting/`) |
| ⚑ Other | recruiter chatter, events, newsletters. Log them; keep them out of the tracker |

Split every rejection into **after interview** (a live call or interview actually happened) or
**outright** (screened out on the application). Judge by what happened, not by the email's wording:
template rejections often say "interview process" when no interview took place. Record for each:
company, role, **the email's own timestamp (UTC)**, and the reason if one is given. A rejection
because the employer cannot sponsor is not a fit rejection; note it, and add the company to "Companies
to skip" in `PROFILE.md` if the user agrees.

## 2. Check against the repo

For every ❌, 🗣️ and ✅ thread:

1. Is there a folder in the right status directory (`rejected/`, `interviewing/`, `waiting/`)?
2. Is there a tracker row in `jobs/JOB-APPLICATIONS.md` with the same status?
3. Does the recorded **date** match the email? (Common error: rows dated when they were logged, not when
   the mail arrived.)
4. Does the folder `README.md` first `**Status:**` line agree? (Common error: a rejected folder still
   saying "🆕 To apply" or "⏳ Waiting".)

**Silence is not a rejection.** A waiting row past 28 days with no mail goes in the report as a
**decision for the user** ("close on silence?"), not a move.

## 3. Fix

- `git mv` the folder to the right status directory. Add `rejection.md` or `stage-N-invitation.md`
  from `templates/role/`.
- Update the tracker row, the folder README status line and the header counts, then recount with:
  `awk -F'|' '/^\| \[/ {gsub(/^ +| +$/,"",$3); c[$3]++} END{for(k in c) print k, c[k]}' jobs/JOB-APPLICATIONS.md`
  ("❌ Rejected" and "❌ Rejected after interview" both count as rejected.)
- Update `companies/<company>.md` with the outcome.
- Append a dated section to `jobs/JOB-APPLICATIONS-LOG.md`: what changed, the evidence (sender, UTC
  time), and what was deliberately left alone.

## 4. Report

One table: company · email date · was it recorded · what was fixed. Then the decisions left to the user
(silent 28-day rows, anything ambiguous). **Do not reply to any email. Do not commit unless asked.**

## Rules

- The email's date is the source of truth. Say UTC or local time; never convert silently.
- Do not invent a reason. Quote the sentence, or say none was given.
- Never mark a role rejected from a LinkedIn "application viewed" or "sent" notice.
- Keep interviewer and recruiter details in the tracker to name and title.
