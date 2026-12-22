# GYM-312: backlog tickets in their own file

Ryan, 2026-12-21: simplify the app first and build it up from there. He put 289 issues in the backlog (`backlog` label) and asked for the backlog tickets to be moved into their own file so they stop using up tokens.

- 91 of the 266 tickets in `frontend-tickets.md` moved word for word to `backlog-tickets.md`, under the same layer headings.
- `frontend-tickets.md` went from 1,061,308 to 708,744 bytes, about a third smaller. A note near its top says where the backlog is and not to read it unless Ryan asks.
- `design-source/wire-diagram/build/build_data.py` reads both files, so the wire diagram keeps every ticket.
- Cardio and stretching stay active (Ryan, 2026-12-21).

**Checked:** each of the 266 sections is byte for byte the same as before and sits in exactly one file, and the ticket text the wire diagram build reads is the same as before.
