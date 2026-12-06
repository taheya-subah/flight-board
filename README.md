# ✈️ Flight Board

A small social site for travellers. Log your flights, build a travel profile, and connect with other people through the places and flights you've shared.

> **Status:** early MVP

## Features

- **Accounts:** sign up with email and password (with email verification) or with Google
- **Your board:** log flights with airline, flight number, date, departure and arrival airports, and aircraft
- **Travel profile:** a display name, a unique username, an emoji avatar, a bio, your country of origin, places and airports you've visited, and your favourite destination, airline, aircraft and travel interests
- **Privacy controls:** choose which parts of your profile other people can see, or keep your profile unlisted
- **Discover:** browse other travellers' public profiles
- **Follows:** follow people and see your followers and who you're following
- **Notifications:** get notified when someone follows you

## Tech stack

- [React](https://react.dev/) and [Vite](https://vite.dev/)
- [Firebase](https://firebase.google.com/): Authentication and Cloud Firestore
- Hash-based routing (`#/board`, `#/people`, `#/profile/:id`), with no router library

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) (a current LTS version)
- A Firebase project with **Authentication** (Email/Password and Google providers) and **Cloud Firestore** turned on

### Install and run

```bash
git clone https://github.com/taheya-subah/flight-board
cd flight-board
npm install
npm run dev
```

Then open the local URL Vite prints (usually http://localhost:5173).

### Firebase setup

1. In the [Firebase console](https://console.firebase.google.com/), create a project and add a web app.
2. Copy that app's config into `src/lib/firebase.js`.
3. Under **Authentication → Sign-in method**, turn on **Email/Password** and **Google**.
4. Create a **Cloud Firestore** database.
5. Under **Firestore Database → Rules**, paste the contents of `src/firestore.rules` and click **Publish**.

> The Firebase web config (including `apiKey`) is meant to be public. The app's data is protected by the Firestore security rules, so make sure the published rules match `src/firestore.rules`.

## Scripts

| Command           | What it does                         |
| ----------------- | ------------------------------------ |
| `npm run dev`     | Start the dev server                 |
| `npm run build`   | Build for production into `dist/`    |
| `npm run preview` | Preview the production build locally |

## Project structure

```
src/
├── App.jsx              # Sign-in flow and app layout
├── main.jsx             # Entry point
├── styles.css
├── firestore.rules      # Firestore security rules
├── components/          # Flight cards, forms, profile UI, follows, notifications
├── pages/               # ProfilePage (your board) and DiscoverPage
└── lib/
    ├── firebase.js      # Firebase setup
    ├── useCloudBoard.js # Loads and saves your board
    ├── saveBoard.js     # Writes your board and its public profile together
    └── useRoute.js      # Hash routing
```

## Data model (Firestore)

| Collection                            | Contents                                                                              | Who can read it             |
| ------------------------------------- | ------------------------------------------------------------------------------------- | --------------------------- |
| `boards/{uid}`                        | A user's full profile and flights                                                     | Only that user              |
| `publicProfiles/{uid}`                | The parts of a profile the user chose to share (exists only if the profile is listed) | Any verified user           |
| `usernames/{username}`                | Reserves a username for one account                                                   | Any verified user (by name) |
| `follows/{fromUid_toUid}`             | One follow relationship                                                               | Any verified user           |
| `notifications/{uid}/items/{fromUid}` | Follow notifications                                                                  | Only the recipient          |

## Roadmap

- [ ] Let users delete their account and data
- [ ] Hide upcoming flights from public profiles by default
- [ ] Add length limits for bio and avatar
- [ ] Rate-limit follow notifications
