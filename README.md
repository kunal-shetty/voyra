# PackPilot

AI packing lists sized to your trip, the real weather and your luggage. No account needed, and saved lists work offline.

## Features

- Step-by-step trip setup: destination, travellers and trip style
- Lists generated with Groq and real weather data
- Checklists stored on your device with IndexedDB
- Trip ideas on the Discover page
- Installable as a PWA

## Built with

Next.js 15, React 19, TypeScript, Tailwind CSS, Zustand, IndexedDB, Groq

## Getting started

```bash
git clone https://github.com/kunal-shetty/voyra.git
cd voyra
npm install
```

Create `.env.local` with the variables below. Then start the app:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment variables

| Variable | Purpose |
| --- | --- |
| `GROQ_API_KEY` | Groq API key |
| `GROQ_MODEL` | Groq model to use (optional) |

## Project structure

| Path | Contents |
| --- | --- |
| `app/trip/setup` | Trip setup flow |
| `app/checklist` | Packing checklist |
| `app/api` | List generation, weather and health routes |
| `lib/ai` | Prompt and generation logic |

## Not built yet

Cloud sync, share cards, gear picks and packing reminders.
