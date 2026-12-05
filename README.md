# Retentia

A laptop-first web app that helps students remember what they study. It shows what is fading from memory, lets you add topics from your lecture slides, and asks you to rate how well you remembered each concept.

CS3014 Applied Human Computer Science, Fall 2026, FAST NUCES (section 5F), Project Phase 4.

## Team and who built what

| Member | Roll number | Built |
|---|---|---|
| Abdul Mannan | 24F-0520 | The working app (Phase 4 Section 7): screens, navigation, validation, loading/empty/error/offline states, slide extraction, deployment on Vercel; states and feedback (Section 5), Figma prototype (Section 6), requirements coverage (Section 8) |
| Abuzar Haroon | 24F-0515 | Group details and links (Section 1), the Figma design system the app follows (Section 2: colours, type, components), A/B designs and critique (Section 3), screen-by-screen documentation of every screen (Section 4) |

> The table above must say what each of you really did. Every member has to explain every screen and every line of code in the viva.

**AI declaration.** Claude (Anthropic) was used to build the hi-fi screens in Figma through the Figma connector and to write and test this code. The team reviewed and tested the result. The full declaration, with tools and purposes, is in Section 1 of the Phase 4 document.

## Run it

You need Node.js 18 or newer.

```bash
npm install
npm run dev      # opens at http://localhost:5173
npm run build    # production build in /dist
```

Live app: https://retentia-eight.vercel.app

## Test login

There is no server, so there is no real account. On first launch the app shows the splash, then **Log in**. Use any email in the form `name@example.com` and any password with 8 or more characters, for example:

- Email: `demo@retentia.app`
- Password: `retentia123`

Then choose **Skip** or **Get started** on the welcome screen. Everything is saved in the browser (localStorage), so a second visit goes straight to Home. **Settings > Log out** brings the login screen back.

## What works

| Screen | Task | Notes |
|---|---|---|
| S-01 Splash | - | Shows the name for under 2 seconds, then Log in |
| S-02 Log in | - | Email and password checks with messages under each field, loading state, no-internet message, "session expired" message. Demo sign-in only (no server) |
| S-03 Onboarding | - | Welcome text, daily study time, then a reminders permission request. If notifications are blocked, "Reminders are turned off" appears |
| S-04 Home | T1 | Due count, minutes, most at risk concept, Start review, shortcuts. States: loading, server error, new user, nothing due |
| S-05 Today's plan | T1 | Most at risk first, never longer than the daily limit. States: loading, error, empty, limit reached |
| S-06 Review session | T3 | Show answer (button or Space), rate Again / Hard / Good / Easy (button or keys 1-4), 5-second Undo, offline saving. Also reviews one concept from S-09 |
| S-07 All caught up | T1, T3 | Next review date, links to Forecast and Home |
| S-08 Knowledge map | T2 | Courses and concepts, each node shows its percentage. States: loading, error, empty |
| S-09 Node detail | T2 | Retention, last and next review, history, Review this concept |
| S-10 / S-11 Add and Upload slides | T2 | Add opens straight on Upload slides (Phase 3 user check). Drag and drop or Choose file. States: reading with progress and Cancel, unsupported or unreadable file, paused (offline), no topics found |
| S-12 Accept topics | T2 | Topics read from the file, all ticked, helper text "Untick topics you do not want", Select all, course picker, duplicates marked, Undo |
| S-13 Add manually | T2 | Course, topic name, notes, validation under each field, duplicate check, Undo |
| S-14 7-day forecast | T1 | Bar chart of what is due each day, with a list below. States: loading, error, empty |
| Settings | - | Daily limit, reduce motion, log out, demo controls, reset with confirmation |

Everything above works without a back end. There is no database and no server, so nothing leaves your computer. This is a front-end project, and the bonus back end was not built.

## Try the three core tasks

**T1: see what to revise today.** Log in, open Home, press Start review to see Today's plan.

**T2: add topics from slides.** Open Add. Choose a PDF or .pptx file (two samples are in `public/samples/`, and linked on the Add screen). The app reads the file in the browser, skips cover, Agenda and Thank you slides, merges "(cont.)" slides, and suggests one topic per slide. Untick what you do not want, check the course, press Add to knowledge graph. Then look at Today's plan and the Knowledge map.

**T3: rate how well I remembered.** From Today's plan press Start review. Press Space or Show answer, then rate with the buttons or keys 1 to 4. Use Undo within 5 seconds.

## Test the error, empty and offline states

Open **Settings > Demo controls**:

- **Simulate offline:** Review saves ratings on the device; Upload shows "Upload paused".
- **Simulate a server error:** Home, Today, Map and Forecast show a "Try again" message.
- **Simulate blocked notifications:** the next onboarding shows "Reminders are turned off".
- **Simulate session expired:** you are signed out and Log in shows "Your session expired".
- **Reset demo data:** brings back the sample concepts (you stay signed in).

Empty states (no topics yet) show for a new user with no concepts. Every page also has loading and error states, which you can see with the controls above.

## Differences from the Figma design

Honest list (also in Section 7.4 of the document):

- **Knowledge map:** the app lays each course out as a band with its concepts in rows, so many concepts stay readable. The Figma map is a free-floating network.
- **Onboarding:** one screen. The Figma "Step 1 of 3" dots are left out.
- **Review buttons:** each shows a short hint and the number of days until the next review, which the Figma buttons do not.
- **Forecast:** the app adds a "Details" list below the chart so the numbers are also readable as text.
- **Fonts:** Manrope is loaded from Google Fonts. Offline, the browser falls back to a system font.

## Known limits

- Old `.ppt` files cannot be read (the message asks the user to save as `.pptx`).
- Scanned PDFs without text show "We couldn't read this file".
- Sign-in is a demo: it does not check a real account.
- Not tested on phones; the layout is designed for a laptop (1440 x 900) and only narrows to a single column on small screens.

## Troubleshooting

If PDF reading fails after `npm install`, check that `pdfjs-dist` installed and that the browser console shows no worker error. PowerPoint reading does not need the worker.

## Tech and credits

React 18, Vite, React Router (hash routes), JSZip (PowerPoint files), pdf.js (PDF files), plain CSS with the design tokens from the Figma Design System page. Data is mock data in `src/data/seed.js`, saved in localStorage.

- Font: Manrope (Google Fonts, SIL Open Font Licence)
- Icons: Lucide (ISC licence)
- Sample lecture files in `public/samples/` were written for this project.
