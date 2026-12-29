# Dev Weekends retreat

Public teams and leaderboard for the Dev Weekends Core Team Retreat 2027, with an admin panel to run them.

| Page | Who sees it | What it does |
| --- | --- | --- |
| `/` | Everyone | Home page in the banner look. Each cursor is a team. |
| `/leaderboard` | Everyone | The leader on a big card, then the other teams. Refreshes on its own every 20 seconds. |
| `/teams` | Everyone | Who is in which team. |
| `/activities` | Everyone | The four activities. Each one has its own page with the rules. |
| `/admin` | Admins | Three tabs: points, the list of people, and the list of teams. Add, edit or delete any name. |

## Run it locally

```bash
npm install
```

Create `.env.local` with the admin password you want to use:

```bash
echo "ADMIN_PASSWORD=choose-something-long" > .env.local
```

```bash
npm run dev
```

Local changes are saved in `.data/`. They never touch the live site.

## How it works

- **Starting data** is in `lib/seed.ts`. It is only used until an admin saves the first change. Keep emails and phone numbers out of it.
- **Saved data** on Vercel is JSON files in a private Vercel Blob store connected to the project: one for the teams, one for the quiz, and one for each quiz answer.
- **Public pages are cached** and rebuilt when an admin saves, so a crowd watching the leaderboard does not use up storage reads.
- **Colours** are in `lib/retreat.ts`. No two teams share one, so picking a colour that is taken swaps the two teams.
- **Activities** are in `lib/activities.ts`, in the order they are played.
- **Deleting a team** shares its people between the other teams, so nobody drops off the list.
- `TOTAL_POINTS` in `lib/retreat.ts` is the length of a full bar on the leaderboard.

## Change the admin password

Edit `ADMIN_PASSWORD` in the Vercel project under Settings, Environment Variables, then redeploy. Everyone who is signed in gets signed out.

## Change the quiz questions

This repository is public, so the questions and answers are not in the code. They are in `QUIZ_QUESTIONS` in the same Vercel settings, as a JSON list. `lib/quiz.ts` shows the fields. Redeploy after a change. Nobody can see a question before the host shows it.

## Run the quiz

1. Open `/activities/rapid-fire-quiz/host` on the big screen and sign in with the admin password.
2. Each team opens `/quiz` on a phone and picks its team. Everything is private at this point.
3. Press **Continue**. The question goes to every phone, then the options open for 30 seconds. The right answer shows when the time is up.
4. Press **Continue** for each question. The podium comes after the last one.

The quiz has its own scores. Add the activity points to the winners in the admin panel. **Start over** clears the quiz scores and makes the questions private again.
