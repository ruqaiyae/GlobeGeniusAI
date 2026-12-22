# GlobeGenius

An AI travel planner. Choose a destination and your dates, and GlobeGenius builds a day by day trip with photos, a map, a budget and the local currency.

**Try it live: [globe-genius-ai-beta.vercel.app](https://globe-genius-ai-beta.vercel.app)**. Choose "Continue as Guest" on the sign-in page to explore without an account.

Started as a team project with GCarolyne and allygreven; completed solo by Ruqaiya Electricwala.

![The GlobeGenius home page, with a search box for a destination and travel dates](docs/home.jpg)

![A seven day trip to Paris, with tabs for the overview, itinerary, map and places to explore](docs/trip.jpg)

## What it does

- **Plans a trip with AI.** Enter a place and your travel dates to get a plan for each day. Not sure how long to go for? It can suggest an ideal number of days.
- **Helps you choose.** Browse destinations by theme on the Explore page, then pick a few to compare side by side.
- **Shows the trip on a map.** See every stop on an interactive map. On the trip overview, choose a stop to read that day's full plan beside the map.
- **Covers the practical side.** Find the best time to visit, a typical budget, and today's exchange rate for the local currency.
- **Lets you change the plan.** Edit a saved trip by hand, or tell the AI what to change and review its suggestion before saving.
- **Saves, shares and exports.** Keep trips in your account, share a single trip by link, or save it as a PDF.
- **Has a demo account.** "Continue as Guest" opens a shared account with sample trips, so anyone can try every feature.

## Tech stack

| Part | Built with |
| --- | --- |
| App | Next.js 15 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4 |
| Sign-in and saved trips | Firebase Authentication and Cloud Firestore |
| Trip planning | Google Gemini |
| Photos | Unsplash and Wikipedia |
| Maps | Leaflet with OpenStreetMap |
| Exchange rates | Frankfurter |

## Run it locally

You need [Node.js](https://nodejs.org) 20 or newer, and free accounts with Firebase, Google AI Studio and Unsplash.

### 1. Get the code

```bash
git clone https://github.com/ruqaiyae/GlobeGeniusAI.git
cd GlobeGeniusAI
npm install
```

### 2. Set up Firebase

In the [Firebase console](https://console.firebase.google.com):

1. Create a project and add a web app to it.
2. Under **Authentication**, turn on **Email/Password** and **Google**.
3. Create a **Firestore** database.
4. Paste the contents of [`firestore.rules`](firestore.rules) into the **Rules** tab and publish.

### 3. Add your keys

```bash
cp .env.example .env.local
```

Fill in `.env.local`. The comments in that file explain where to find each value.

| Variable | What it is for |
| --- | --- |
| `NEXT_PUBLIC_FIREBASE_...` (five values) | Connects the app to your Firebase project |
| `GEMINI_API_KEY` | Trip planning and AI edits |
| `GEMINI_MODEL` | Optional. Uses a different Gemini model |
| `UNSPLASH_ACCESS_KEY` | Photos |
| `DEMO_SIGNER_EMAIL`, `DEMO_SIGNER_PRIVATE_KEY` | Only needed for "Continue as Guest" |

The Firebase values are sent to the browser, which is normal for Firebase. All the others are secret and stay on the server. Never commit `.env.local`.

### 4. Start the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Other commands

| Command | What it does |
| --- | --- |
| `npm run build` | Makes the production version |
| `npm start` | Runs the production version |
| `npm run lint` | Checks the code for common mistakes |

## Deploy it

The live site runs on [Vercel](https://vercel.com), which publishes a new version each time something is merged into `main`. To deploy your own copy:

1. Import the repository into Vercel. It recognizes Next.js by itself.
2. Before the first deploy, add the variables from your `.env.local` under **Environment Variables**. Leave out `GEMINI_MODEL` if it is empty, and don't put quote marks around `DEMO_SIGNER_PRIVATE_KEY`.
3. Deploy, then copy your site's address.
4. In the Firebase console, open **Authentication > Settings > Authorized domains** and add that address without `https://`. Google sign-in needs this.

## How it works

- **AI and photo requests run on the server**, in `src/app/actions`, so the secret keys never reach the browser.
- **A new trip stays in the browser tab** until it is saved to an account.
- **Saved trips are private.** Firestore rules let only the owner list or change them. Sharing a trip lets anyone with its link view that one trip and no others.
- **The demo account follows the same rules as any other account.** Its sample trips are put back each time a guest signs in.

| Folder | What is inside |
| --- | --- |
| `src/app` | Pages and server actions |
| `src/components` | Reusable parts of the pages |
| `src/hooks` | Shared React logic, such as sign-in state and saved trips |
| `src/lib` | Helpers for Gemini, photos, currencies and saved data |
| `src/firebase` | Firebase connection |

## Good to know

- AI plans can contain mistakes. Check opening times, prices and entry rules before you travel.
- The free plans have limits. A new Unsplash app allows 50 requests an hour, so some photos may be missing at busy times.

## Credits

- The original team: GCarolyne, allygreven and Ruqaiya Electricwala
- Photos from [Unsplash](https://unsplash.com) and [Wikipedia](https://www.wikipedia.org), credited in the app
- Map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors
- Exchange rates from [Frankfurter](https://frankfurter.dev)
