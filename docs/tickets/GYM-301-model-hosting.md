GYM-301 Where about 9,000 exercise models live: hosting research and decision

Layer: 0 (foundation, back end)
Skills: skill:research, skill:postgres, skill:qa
Storyboard step: Back end lane, Storage and models (B4); Future and decisions
Build

• Asked for by Ryan on 2026-12-12 (chat): the library is heading to "close to 9,000 different exercises", and he asked for research on where to put them. He wants to stay on Supabase ("we are using Supabase. I really like to stick to" it). He asked for this to be a ticket to come back to later.
• Related: GYM-266 (3D model storage and upload), issue #928 part A (approved 2026-12-11: the shared clay body ships once in the app and each exercise downloads only its compressed movement and equipment, about 4 GB down to well under 1 GB, files on Supabase Storage) and #928 part B (move model files to Cloudflare R2 later). This ticket decides the hosting for the full library of about 9,000.
• Research done 2026-12-12 (prices from each provider's pricing page that day; re-check before deciding):
  - Size: today's 2,871 models average about 1.5 MB (4.28 GB in exports/). About 9,000 at that size is about 13.5 GB before the #928 part A shrink.
  - Downloads drive the cost, not storage. Rough guide: each user downloads about 40 new models a month (saved on the phone after), about 60 GB a month per 1,000 users at today's size.
  - Supabase Free: 1 GB file storage, 5 GB egress a month; free projects pause after a week of inactivity. Does not fit.
  - Supabase Pro: 25 dollars a month; 100 GB file storage included, then about 0.021 dollars per GB; 250 GB egress plus 250 GB cached (CDN) egress a month included, then 0.09 dollars per GB uncached and 0.03 dollars per GB cached; spend cap on by default.
  - Cloudflare R2: 10 GB a month free, then 0.015 dollars per GB; no download (egress) fees; 10 million reads a month free. About free at any user count for this library.
  - Backblaze B2: 6.95 dollars per TB a month, first 10 GB free; downloads free up to 3 times what is stored, then 0.01 dollars per GB; free without limit through partner CDNs such as Cloudflare and bunny.net.
  - bunny.net: storage 0.01 dollars per GB for one region (1 dollar monthly minimum); CDN delivery 0.01 dollars per GB in Europe and North America; storage to CDN traffic free.
  - Rough monthly cost for 9,000 models before shrinking: 1,000 users: Supabase Pro 25, R2 about 0, bunny about 1. 10,000 users: Supabase Pro about 36 to 57, R2 about 0, bunny about 6. 50,000 users: Supabase Pro about 110 to 270, R2 about 0, bunny about 30.
• Recommendation from the research: stay on Supabase Pro for the models now (one vendor, fits easily, spend cap), with #928 part A shrinking the files; keep the model address in one setting so the files can move to Cloudflare R2 (#928 part B) if downloads pass the 250 GB a month Pro includes (very roughly 4,000 active users at today's file size, far more after the shrink).
• How to build it: (1) re-check prices and measure real file sizes after #928 part A; (2) write docs/research/model-hosting.md with the comparison and a cost sheet by user count; (3) Ryan picks; log it in docs/decisions.md; (4) set the model address setting and the upload script for the chosen host; (5) a spend alert to Ryan at an amount he picks.
• Open point: Ryan decides the host and the alert amount. Do not move or upload files until he says yes.
Testing
• Every function tested 10 times: the app loads models from the chosen host on phone, tablet and web; the address setting switches hosts without an app update; the upload script uploads, re-runs without duplicates and lists missing files.
• Edge cases: a model missing on the host; no connection; a host outage (the "Model not ready yet" notice shows); a half-finished upload.
• Formatting checked 10 times at phone, tablet and desktop for the loading and error states.
Function review
• Cost sheet: matches the providers' pricing pages on the day of the decision.
• Host: every one of the library's exercises loads from it.
Acceptance
• ☐ Does Ryan know what the models will cost at 1,000, 10,000 and 50,000 users, and has he picked a host?
• ☐ It holds on phone, tablet and web.
• ☐ Nothing in this ticket ships to production until GYM-301.4 has passed and Ryan has said yes in GYM-301.5.
Skill tasks
• ☐ GYM-301.1 Build: research document, cost sheet, then (after Ryan picks) the address setting and upload script.
• ☐ GYM-301.2 Test: every function 10 times; formatting 10 times at 390, 1024 and 1440 px; proof in docs/changes/.
• ☐ GYM-301.3 Research: re-check prices and sizes after #928 part A; what other apps with large media libraries use.
• ☐ GYM-301.4 skill:qa: test again with fresh context after the research changes.
• ☐ GYM-301.5 Ryan verifies on his phone and says yes or what to change.
