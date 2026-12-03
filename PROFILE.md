# Profile

<!-- SETUP-NOT-DONE: run /setup in Claude Code to fill this file. Delete this line when it is done. -->

Every skill and the `job-harvest` workflow read this file first. It is the single place that says who
you are, what you want and what you will not do. `/setup` fills it by reading your CV and asking you
questions. Edit it by hand whenever something changes, and date the change.

Anything marked `TODO` is unknown. Skills treat a `TODO` as "ask the user", never as something to guess.

## Who

- **Name (as on forms):** TODO
- **Current role and employer:** TODO
- **Years of relevant experience:** TODO
- **Highest degree:** TODO
- **Based in:** TODO
- **Links to show employers:** TODO (LinkedIn, GitHub, personal site, Google Scholar)

## What you want

- **Target titles:** TODO (e.g. Machine Learning Engineer, Research Engineer, Backend Engineer)
- **Search keywords:** TODO (the words a matching job ad uses)
- **Locations:** TODO (e.g. London, UK remote)
- **Remote / hybrid / on-site:** TODO
- **Seniority:** TODO (e.g. mid-level or below; no Senior, Staff, Principal, Lead, Manager)
- **Salary range:** TODO (currency, minimum, target). The number to type when a form forces one: TODO
- **Contract types accepted:** TODO (e.g. permanent only)
- **Notice period / earliest start:** TODO

## Right to work

- **Country of the jobs:** TODO
- **Needs visa sponsorship:** TODO (yes / no)
- **How to check an employer can sponsor:** TODO (UK: the gov.uk "Register of licensed sponsors: workers" CSV)
- **How to answer "Do you have the right to work here?":** TODO (exact wording you have chosen)
- **How to answer "Will you need sponsorship?":** TODO (exact wording you have chosen)

## Strengths (used to score fit)

The skills and experience a good match would ask for, strongest first. Each one must be backed by
`jobs/ANSWERS.md` or `jobs/cv/cv.tex`.

- TODO

## Kill rules

A role that breaks one of these is not applied to. The harvest drops it and says which rule fired.

- Posted more than 21 days ago
- Title says Senior, Staff, Principal, Lead or Manager (edit if you are senior)
- Asks for more years than you have, plus two
- TODO: fixed-term or contract roles?
- TODO: says it cannot sponsor (only if you need sponsorship)
- TODO: security clearance, PhD required, relocation, on-call, travel, industries you will not work in
- One open application per company at a time

## Never claim

Skills, tools and results you must never claim, even if a job ad asks for them. A newer dated entry
in `jobs/ANSWERS.md` that allows something overrides this list.

- TODO

## Where to look

- **Companies to watch:** TODO
- **Job boards that work for your field:** TODO
- **Companies to skip:** TODO

## Writing preferences

How free-text answers and cover letters should sound. `/setup` asks; the defaults are below.

- Plain words, short sentences, no em dashes.
- Tell one story; never argue the fit.
- Lead with strengths; never volunteer a gap.
- Never confrontational, never compare yourself with others.
