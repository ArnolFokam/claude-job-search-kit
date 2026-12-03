# Job applications

**0 roles — 0 interviewing · 0 to apply · 0 waiting · 0 rejected.** Updated TODO.

**Status:** 🗣️ Interviewing · 🆕 To apply · ⏳ Waiting (applied, no reply) · ✅ Offer · ❌ Rejected (outright) · ❌ Rejected after interview. A waiting application with no reply after four weeks is a decision for the user (close on silence?), never an automatic move.

Each role links to its posting; its folder is `jobs/<status>/<company>/<role>/`. Applications made outside this repo (e.g. LinkedIn Easy Apply) are not tracked unless added by hand, so counts are a minimum.

**Recount the header** after any change:
`awk -F'|' '/^\| \[/ {gsub(/^ +| +$/,"",$3); c[$3]++} END{for(k in c) print k, c[k]}' jobs/JOB-APPLICATIONS.md`

**See also:** [`../PROFILE.md`](../PROFILE.md) · [`ANSWERS.md`](ANSWERS.md) · [`FORM-MECHANICS.md`](FORM-MECHANICS.md) · [`JOB-APPLICATIONS-LOG.md`](JOB-APPLICATIONS-LOG.md)

| Role | Status | Comment |
|---|---|---|
