# GYM-98, screen 8a Consent

Part of ticket GYM-98 in frontend-tickets.md. Each line says what one control does, and where that came from: a ticket, or the mockup. Written on 2026-12-04 from the ticket check. Lines that say a point is under QUESTIONS are waiting on Ryan; see docs/reviews/open-questions-2026-12-04.md, and do not build that point until it is answered.

## Build
- All privacy settings: a link next to "Who sees you here", above the three sharing switches under the ranking. It opens Profile at its Privacy part, where the same three switches sit under "What the world can see". Back returns to the page the user came from. On tablet and desktop this board draws the link inside a leaderboard panel on Social; Social no longer has that panel, so the link is built on the Leaderboard page only. (from the mockup; GYM-46 for the switches, GYM-67 for the panel)
- From your contacts (phone and tablet app): opens this consent screen before anything touches contacts. Full screen on a phone, a pop-up over Social on a tablet. (from the mockup; GYM-20)
- Allow contacts: the phone's own contacts prompt appears only now, with the one-line reason "to find friends already on the app". On iPhone the user may pick only some contacts. Contacts are scrambled on the phone and only the scrambled values are sent. Then Social opens again and shows the result. (from GYM-20)
- Contact matches result: back on Social, a "People you may know" list shows the contacts who already use Lift On Record. Each has a button to send a friend request, and the other person must accept. Nobody is added or messaged by the app itself. (from GYM-20)
- Invite (contacts not on Lift On Record): each of these contacts gets an Invite button. It opens the phone's share sheet (text message, WhatsApp, email) with the invite link. (from GYM-20)
- No matches: Social shows a short message that none of the contacts use Lift On Record yet, with the invite link still on offer. (from GYM-87, no button may be silent)
- Phone prompt refused: if the user says no on the phone's own prompt, Social opens again with a short message that contacts were not used. Nothing is sent. (from GYM-87, no button may be silent)
- People who switched off "Let people find me": they never show up as a match. (from GYM-20)
- Not now: closes the screen and opens Social. Contacts stay untouched and the phone's own prompt never appears. The app does not bring this screen up by itself again in that session. Tapping From your contacts again still opens it. (from GYM-20; lands on Social from the mockup)
- Contacts switch (Profile, Privacy part): one line, "Contacts: used only to find friends on Lift On Record.", with an on and off switch. Off until the user taps Allow contacts. Turning it on opens this consent screen first. Turning it off stops the app from checking contacts. (from GYM-20; the mockup has no such switch yet)
- Delete my contact matches (Profile, Privacy part): removes the scrambled contact values and the suggestions that came from contacts, and shows a short message saying so. Friends already accepted stay friends. (from GYM-20; the mockup has no such button yet)
- From Facebook: opens a "Find friends from Facebook" consent screen first. Same layout as this screen: full screen on a phone, a pop-up over Social on tablet and desktop. Lines: "We see which of your Facebook friends also use Lift On Record." "We never post to Facebook or message your friends." "You can turn this off anytime in Profile, under Privacy." Two equal buttons: Connect Facebook, Not now. (from GYM-20 and GYM-87; no mockup board, layout copied from this board)
- Connect Facebook: Facebook's own permission prompt appears only now. Then Social opens again and "People you may know" shows the Facebook friends who use Lift On Record, each needing a request and an accept. If Facebook refuses or fails, Social shows a short message and the invite link is still there. (from GYM-20 and GYM-87)
- Not now (Facebook): closes the screen and opens Social. Facebook is not touched. Same session rule as Not now for contacts. (from GYM-20)
- Share with friends: a consent screen shown the first time someone adds a friend. Same layout as this screen. Lines: "Everything is private until you turn it on." "Pick exactly what friends can see: workouts, stats, body weight, progress photos, leaderboards." "Change it anytime in Profile, under Privacy." Two equal buttons: Choose what to share, Keep everything private. (from GYM-20; no mockup board, layout copied from this board)
- Choose what to share: opens Profile at "What friends can see", with every switch still off. (from GYM-20; the section name is from the mockup)
- Keep everything private: closes the screen and goes back to where the user was. Every switch stays off. (from GYM-20)
- Consent wording, where to change it: every consent screen says "Profile, under Privacy", never "Settings, Privacy". The app name in the lines is Lift On Record. (from the mockup; GYM-95 puts Privacy inside Profile)
- Consent buttons: the two buttons on each consent screen are the same size. (from GYM-20)

## Function review (each is checked before release, and tested 10 times)
- All privacy settings opens Profile at its Privacy part from the Leaderboard page on phone, tablet and desktop, and Back returns to the Leaderboard.
- The three switches in Profile show the same on and off state as the three under the ranking.
- From your contacts opens the consent screen and nothing reads the contacts before Allow contacts is tapped.
- The phone's own contacts prompt appears only after Allow contacts, never after Not now.
- On iPhone, picking only some contacts works and only those are checked.
- The data sent holds only scrambled values, never a raw name, number or email.
- Matched contacts show under "People you may know", and a request must be accepted before anyone becomes a friend.
- Invite opens the share sheet with the invite link.
- With no matches, and with the phone prompt refused, Social shows a clear message and nothing is sent.
- A person with "Let people find me" off never shows as a match.
- Not now lands on Social and the screen does not come back by itself in that session.
- The Contacts switch is off for a new user, turns on only through the consent screen, and is still set after closing and reopening the app.
- Delete my contact matches empties the suggestions from contacts and leaves accepted friends in place.
- From Facebook shows its consent screen first. Connect Facebook shows Facebook's prompt, then the friends who use Lift On Record. Not now touches nothing.
- Share with friends shows once, the first time a friend is added. Choose what to share opens "What friends can see". Keep everything private leaves every switch off.
- Each consent screen reads correctly, with nothing cut off, on a small phone, a large phone, tablet and desktop.
