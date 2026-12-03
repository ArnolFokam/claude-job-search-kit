export const meta = {
  name: 'job-harvest',
  description: 'Find new live roles that match PROFILE.md, screen them against its kill rules, verify they are live, and write dossiers into jobs/to-apply',
  whenToUse: 'When jobs/to-apply is running low. Needs PROFILE.md filled by /setup. Args (all optional): {maxCandidates: 40, maxDossiers: 12, maxAgeDays: 21, focus: "extra search emphasis", allowRepeatCompanies: false}',
  phases: [
    { title: 'Inventory', detail: 'read PROFILE.md, ANSWERS.md and every role already handled' },
    { title: 'Discover', detail: 'parallel sweeps, one per source family' },
    { title: 'Screen', detail: 'read each full posting and apply the kill rules' },
    { title: 'Verify', detail: 'adversarial liveness check, plus sponsorship if the profile needs it' },
    { title: 'Dossier', detail: 'write a README per survivor from templates/role, then fact-check it' },
  ],
}

const A = args || {}
const MAX_CANDIDATES = A.maxCandidates || 40
const MAX_DOSSIERS = A.maxDossiers || 12
const MAX_AGE = A.maxAgeDays || 21
const FOCUS = A.focus ? `\nExtra emphasis for this run: ${A.focus}` : ''
const ROOT = 'the repository root (your current working directory)'

// ---------------------------------------------------------------- Inventory
phase('Inventory')
const INVENTORY = {
  type: 'object',
  properties: {
    setupDone: { type: 'boolean', description: 'false if PROFILE.md still contains SETUP-NOT-DONE or its target titles / locations are TODO' },
    candidate: { type: 'string', description: 'a 3-5 sentence summary of the person: current role, years, degree, strongest skills, all taken from PROFILE.md / ANSWERS.md' },
    titles: { type: 'array', items: { type: 'string' } },
    keywords: { type: 'array', items: { type: 'string' } },
    locations: { type: 'array', items: { type: 'string' } },
    seniority: { type: 'string' },
    needsSponsorship: { type: 'boolean' },
    sponsorCheck: { type: 'string', description: 'how to check an employer can sponsor, from PROFILE.md; empty if not needed' },
    strengths: { type: 'array', items: { type: 'string' } },
    killRules: { type: 'array', items: { type: 'string' } },
    neverClaim: { type: 'array', items: { type: 'string' } },
    watchCompanies: { type: 'array', items: { type: 'string' } },
    boards: { type: 'array', items: { type: 'string' } },
    skipCompanies: { type: 'array', items: { type: 'string' } },
    handled: { type: 'array', items: { type: 'string' }, description: 'every "company/role" folder under jobs/to-apply, waiting, interviewing, rejected' },
    handledCompanies: { type: 'array', items: { type: 'string' } },
  },
  required: ['setupDone', 'candidate', 'titles', 'keywords', 'locations', 'seniority', 'needsSponsorship', 'sponsorCheck', 'strengths', 'killRules', 'neverClaim', 'watchCompanies', 'boards', 'skipCompanies', 'handled', 'handledCompanies'],
}
const P = await agent(
  `Read-only inventory of the job-search repo at ${ROOT}.
1. Read PROFILE.md in full. Fill every profile field from it. Quote kill rules and never-claim items as written.
2. Read jobs/ANSWERS.md. Its dated entries override PROFILE.md: if a later entry allows something on the never-claim list, drop it from neverClaim; if it adds one, add it.
3. List every role folder as "company/role" under jobs/to-apply, jobs/waiting, jobs/interviewing, jobs/rejected (find -mindepth 2 -maxdepth 2 -type d). Also add any company that jobs/JOB-APPLICATIONS.md or companies/*.md marks as "do not re-apply" or "skip".
4. setupDone is false if PROFILE.md still contains SETUP-NOT-DONE, or if titles or locations are TODO.`,
  { label: 'inventory', phase: 'Inventory', schema: INVENTORY, effort: 'low' },
)
if (!P.setupDone) return { summary: 'PROFILE.md is not filled in. Run /setup first, then run job-harvest again.' }
log(`${P.handled.length} roles and ${P.handledCompanies.length} companies already handled; ${P.killRules.length} kill rules`)

// ---------------------------------------------------------------- Discover
phase('Discover')
const ROLE = {
  type: 'object',
  properties: {
    company: { type: 'string' }, companySlug: { type: 'string', description: 'lowercase-hyphenated' },
    title: { type: 'string' }, url: { type: 'string', description: "the employer's own ATS URL if possible, else the board URL" },
    location: { type: 'string' }, posted: { type: 'string', description: 'YYYY-MM-DD if known, else "unknown"' },
    source: { type: 'string' }, liveEvidence: { type: 'string', description: 'what you actually saw that shows it is open' },
  },
  required: ['company', 'companySlug', 'title', 'url', 'location', 'posted', 'source', 'liveEvidence'],
}
const ROLES = { type: 'object', properties: { roles: { type: 'array', items: ROLE } }, required: ['roles'] }

const skip = A.allowRepeatCompanies ? P.skipCompanies : [...P.handledCompanies, ...P.skipCompanies]
const common = `Candidate: ${P.candidate}
Wanted: ${P.titles.join(', ')} roles in ${P.locations.join(' / ')}, seniority ${P.seniority}, posted within the last ${MAX_AGE} days.
Search keywords: ${P.keywords.join(', ')}.${P.needsSponsorship ? '\nThe candidate needs visa sponsorship: prefer employers likely to sponsor.' : ''}
Skip these companies: ${JSON.stringify(skip)}.
Pre-apply these kill rules where obvious: ${JSON.stringify(P.killRules)}.
Return real, currently open roles only, each with the concrete evidence you saw that it is live (API JSON, page text). Never return a role you did not open. Prefer the employer's own ATS URL. Up to 25 roles.${FOCUS}`

const SOURCES = [
  { key: 'ats', prompt: `Sweep public ATS job APIs: Greenhouse (boards-api.greenhouse.io/v1/boards/<co>/jobs), Ashby (api.ashbyhq.com/posting-api/job-board/<co>), Lever (api.lever.co/v0/postings/<co>), Workable. Start from startups and scale-ups in the target locations; find company handles by web search.${P.watchCompanies.length ? ` Always check these companies: ${P.watchCompanies.join(', ')}.` : ''}` },
  { key: 'bigco', prompt: `Sweep large-company career APIs: Workday CXS endpoints (POST /wday/cxs/<tenant>/<site>/jobs with searchText), Oracle Candidate Experience (recruitingCEJobRequisitions list, NOT by-id lookups), amazon.jobs search.json, and the Google, Microsoft and Meta career searches. Banks, insurers, consultancies and retailers with relevant teams count.` },
  { key: 'linkedin', prompt: `Sweep LinkedIn's guest job search (linkedin.com/jobs-guest/jobs/api/seeMoreJobPostings/search?keywords=...&location=...&f_TPR=r${MAX_AGE * 86400}) for each title and keyword in each target location. For each hit, find the employer's own posting if one exists.` },
  { key: 'niche', prompt: `Sweep niche boards and aggregators that fit this field${P.boards.length ? `, starting with: ${P.boards.join(', ')}` : ''}. Also Work at a Startup (YC), Welcome to the Jungle, and the latest Hacker News "Who is hiring" thread. Find the employer's own posting for each.` },
]
const found = (await parallel(SOURCES.map(s => () =>
  agent(`${s.prompt}\n\n${common}`, { label: `discover:${s.key}`, phase: 'Discover', schema: ROLES }),
))).filter(Boolean).flatMap(r => r.roles)

// Dedupe across sources and against the repo; one role per company per run.
const skipSet = new Set(skip.map(x => x.toLowerCase()))
const handledSet = new Set(P.handled.map(x => x.toLowerCase()))
const perCompany = new Map()
for (const r of found) {
  const co = (r.companySlug || r.company).toLowerCase()
  if (skipSet.has(co)) continue
  if (!A.allowRepeatCompanies && [...handledSet].some(h => h.startsWith(co + '/'))) continue
  if (!perCompany.has(co)) perCompany.set(co, [])
  perCompany.get(co).push(r)
}
let candidates = [...perCompany.values()].flat()
log(`${found.length} raw hits -> ${candidates.length} after removing handled and skipped companies (${perCompany.size} companies)`)
if (candidates.length > MAX_CANDIDATES) {
  log(`capping screening at ${MAX_CANDIDATES}; ${candidates.length - MAX_CANDIDATES} candidates NOT screened this run`)
  candidates = candidates.slice(0, MAX_CANDIDATES)
}
if (!candidates.length) return { summary: 'No new candidates found.', found: found.length }

// ---------------------------------------------------------------- Screen -> Verify
const SCREEN = {
  type: 'object',
  properties: {
    keep: { type: 'boolean' }, killedBy: { type: 'string', description: 'the kill rule that fired, quoted, or empty' },
    title: { type: 'string' }, requirementsVerbatim: { type: 'array', items: { type: 'string' } },
    yearsBar: { type: 'string' }, seniority: { type: 'string' }, sponsorshipStated: { type: 'string' },
    contractType: { type: 'string' }, salary: { type: 'string' },
    fitScore: { type: 'number', description: '0-10 against the candidate' }, fitReason: { type: 'string' },
  },
  required: ['keep', 'killedBy', 'title', 'requirementsVerbatim', 'yearsBar', 'seniority', 'sponsorshipStated', 'contractType', 'salary', 'fitScore', 'fitReason'],
}
const VERIFY = {
  type: 'object',
  properties: {
    live: { type: 'string', enum: ['live', 'dead', 'ghost', 'uncertain'] },
    evidence: { type: 'string' }, applyRoute: { type: 'string' },
    sponsor: { type: 'string', description: 'exact matching register row(s), "none found", or "not needed"' },
  },
  required: ['live', 'evidence', 'applyRoute', 'sponsor'],
}

const screened = await pipeline(
  candidates,
  (r) => agent(
    `Read the FULL live posting for: ${r.company} — ${r.title}\nURL: ${r.url}\nApply these kill rules strictly: ${JSON.stringify(P.killRules)}. Also kill anything posted more than ${MAX_AGE} days ago.\nQuote requirements verbatim. Score fit 0-10 against these strengths: ${JSON.stringify(P.strengths)}. Candidate: ${P.candidate}`,
    { label: `screen:${r.companySlug}`, phase: 'Screen', schema: SCREEN },
  ).then(s => ({ ...r, screen: s })),
  (x) => !x.screen.keep ? x : agent(
    `Adversarially verify that this role is still open and can be applied to.\n${x.company} — ${x.screen.title}\nURL: ${x.url}
Rules learned the hard way: (1) HTTP 200 on an Oracle or Workday page proves nothing; they are JavaScript shells. (2) Fetching a requisition BY ID proves nothing; an unposted one still answers. The id must appear in the site's LIVE LIST. (3) One dead route is not a dead posting: if the employer ATS 404s, check the LinkedIn posting and the other way round; if they disagree, answer "ghost". Default to "uncertain" rather than guessing.
${P.needsSponsorship ? `Then check sponsorship: ${P.sponsorCheck}. Quote the exact row(s) for this employer's legal entity, or "none found".` : 'Sponsorship is not needed: set sponsor to "not needed".'}`,
    { label: `verify:${x.companySlug}`, phase: 'Verify', schema: VERIFY },
  ).then(v => ({ ...x, verify: v })),
)

const all = screened.filter(Boolean)
const killed = all.filter(x => !x.screen.keep)
const notLive = all.filter(x => x.screen.keep && x.verify && x.verify.live !== 'live')
const survivors = all.filter(x => x.screen.keep && x.verify && x.verify.live === 'live')
  .sort((a, b) => b.screen.fitScore - a.screen.fitScore)
log(`screened ${all.length}: ${killed.length} killed, ${notLive.length} not confirmed live, ${survivors.length} live survivors`)
if (survivors.length > MAX_DOSSIERS) {
  log(`writing dossiers for the top ${MAX_DOSSIERS} by fit; ${survivors.length - MAX_DOSSIERS} live survivors listed but NOT written up`)
}
const toWrite = survivors.slice(0, MAX_DOSSIERS)

// ---------------------------------------------------------------- Dossier -> fact-check
phase('Dossier')
const slugify = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60)
const written = await pipeline(
  toWrite,
  (x) => {
    const dir = `jobs/to-apply/${x.companySlug}/${slugify(x.screen.title)}`
    return agent(
      `Create ${dir}/ for a newly harvested role. Copy templates/role/README.md and templates/role/job-description.md into it and fill them in:
- README.md: the header block (Status: 🆕 To apply, Score, Apply URL, Where, Posted, Money), "## 1. The role" (from the live posting, requirements quoted verbatim), "## 2. How the candidate fits" (a claim-by-claim table; every claim backed by a line in jobs/ANSWERS.md or jobs/cv/cv.tex, and every gap named plainly), "## 3. The application form" (route, and whatever fields are readable), and "## Liveness and sponsor" with the evidence below, verbatim.
- job-description.md: the full posting text as published, with the URL and the date you read it.
If companies/${x.companySlug}.md does not exist, create it from templates/company.md with what you learned.
NEVER-CLAIM list (must not appear as the candidate's skills): ${JSON.stringify(P.neverClaim)}.
Facts gathered: ${JSON.stringify({ role: x, screen: x.screen, verify: x.verify })}
Do not write a CV. Do not commit. Return the path of the README.`,
      { label: `dossier:${x.companySlug}`, phase: 'Dossier' },
    ).then(path => ({ ...x, dir, path }))
  },
  (x) => agent(
    `Fact-check ${x.dir}/README.md. Re-open the live posting (${x.url}) and jobs/ANSWERS.md. Fix in place: any requirement that is not verbatim, any claim about the candidate not supported by jobs/ANSWERS.md or jobs/cv/cv.tex, anything on the never-claim list (${JSON.stringify(P.neverClaim)}), and any liveness statement stronger than the evidence. Append a "Fact-check" note listing each correction. Do not commit. Return the number of corrections.`,
    { label: `factcheck:${x.companySlug}`, phase: 'Dossier' },
  ).then(n => ({ company: x.company, title: x.screen.title, score: x.screen.fitScore, dir: x.dir, corrections: n })),
)

return {
  summary: `${found.length} hits, ${candidates.length} screened, ${killed.length} killed, ${notLive.length} not confirmed live, ${survivors.length} live survivors, ${written.filter(Boolean).length} dossiers written (uncommitted). Next: add a row per dossier to jobs/JOB-APPLICATIONS.md and a dated section to jobs/JOB-APPLICATIONS-LOG.md.`,
  dossiers: written.filter(Boolean),
  liveNotWrittenUp: survivors.slice(MAX_DOSSIERS).map(x => ({ company: x.company, title: x.screen.title, score: x.screen.fitScore, url: x.url })),
  notConfirmedLive: notLive.map(x => ({ company: x.company, title: x.screen.title, status: x.verify.live, evidence: x.verify.evidence })),
  killed: killed.map(x => ({ company: x.company, title: x.title, killedBy: x.screen.killedBy })),
}
