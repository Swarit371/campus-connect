# Campus Connect

A cross-platform mobile app (Expo / React Native) that brings a college campus's services and day-to-day utilities into one place — canteen ordering, sports equipment rentals, lost & found, FAQs, administration contacts, events, and more — with role-based access for students, staff, vendors, coaches, guards, and admins.

## Features

**Account & Navigation**
- Firebase email/password authentication with persisted sessions (`AsyncStorage`)
- Role-aware in-app search across every feature (`student`, `staff`, `admin`, `sportsAdmin`, `sportsOfficer`, `coach`, `guard`)
- Drawer + tab navigation, themeable UI (light/dark), Profile and Settings screens

**Events**
- Browse all campus events and view event detail pages
- Event management screen for organizers/admins to create and manage events

**Campus Services**
- **Administration directory** — browse academic affairs, medical affairs, sports affairs, student affairs, departments, and department members
- **FAQ system** — view FAQs, submit a question, and (for FAQ admins) review/answer incoming requests
- **Lost & Found** — report lost or found items with photo upload (Cloudinary), and track "my items"

**Campus Utilities**
- **Canteen** — student side: browse shop menus, manage a cart, check out, track orders live with an expected delivery time, cancel before acceptance, rate deliveries, view order history; vendor side: manage inventory, accept orders with a delivery time or reject with a reason, view sales and service health reports (charts via `react-native-chart-kit`). See the [product case study](docs/product/README.md)
- **Sports** — equipment inventory, rent/return requests, request approvals, coach attendance & entry logs, and QR-code-based entry scanning (`expo-camera` + `react-native-qrcode-svg`)
- **Cycle rental** and **night delivery** sections

**Notifications**
- Push notification registration and delivery via `expo-notifications`

## Tech Stack

- **Framework**: Expo SDK 54, React Native 0.81, React 19, TypeScript
- **Routing**: Expo Router (file-based, with typed routes)
- **Backend**: Firebase Authentication + Firestore
- **Media**: Cloudinary (image uploads), `expo-image-picker`
- **Navigation**: React Navigation (bottom tabs, drawer)
- **Notifications**: Expo Notifications
- **Other**: `expo-camera`, `react-native-qrcode-svg`, `react-native-chart-kit`, `react-native-reanimated`

## Project Structure

```
campus-connect/
├── app/                              # Expo Router file-based routes
│   ├── LoginScreen.tsx
│   ├── index.tsx                     # Redirects to LoginScreen
│   ├── _layout.tsx                   # Root layout: providers, auth-gated navigation
│   └── (app)/                        # Authenticated app group
│       ├── HomeScreen.tsx, Profile/, Search/, Settings/
│       ├── events/                   # All events, event management
│       ├── eventinfo/[event]/        # Event detail
│       ├── campus-services/
│       │   ├── administration/       # Departments, members, affairs sub-sections
│       │   ├── faq/                  # View/add FAQs, requests
│       │   └── lost-and-found/       # Lost, found, my-items
│       └── campus-utilities/
│           ├── Canteen/              # User (shop, cart, bill, history) & Vendor (inventory, orders, report)
│           ├── Sports/                # Inventory, rent, return, request, QR scan, attendance
│           ├── CycleSection.tsx
│           └── NightDeliverySection.tsx
├── components/                       # Shared UI components & React context providers
│   └── data/                         # Service/data layer (Cloudinary, notifications, lost & found, etc.)
├── src/config/featuresRegistry.ts    # Central registry of searchable features & role access
├── constants/, hooks/                # Theme tokens, shared hooks
├── firebaseConfig.ts                 # Firebase app/auth/firestore initialization
├── firestore.rules                   # Firestore security rules (role-based, per-collection)
├── app.config.ts                     # Expo config; reads Firebase keys from env vars
└── eas.json                          # EAS Build profiles (development, preview, production)
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Expo CLI (`npx expo`, no global install required)
- A Firebase project with **Authentication** (Email/Password) and **Firestore** enabled
- A Cloudinary account (for Lost & Found image uploads)
- Expo Go app, or an Android/iOS simulator, for running on a device

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

`app.config.ts` reads Firebase credentials from environment variables. Create a `.env` file in the project root:

```bash
FIREBASE_API_KEY=your-api-key
FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_STORAGE_BUCKET=your-project.appspot.com
FIREBASE_MESSAGING_SENDER_ID=your-sender-id
FIREBASE_APP_ID=your-app-id
FIREBASE_MEASUREMENT_ID=your-measurement-id
```

Expo automatically loads `.env` files and exposes these as `process.env.*` inside `app.config.ts`.

> **Note:** the Lost & Found image upload helper (`components/data/lostAndFoundService.ts`) reads `Constants.expoConfig.extra.cloudinaryCloudName` and `cloudinaryUploadPreset`, but `app.config.ts` doesn't currently define them. Add a Cloudinary cloud name and unsigned upload preset to the `extra` block (and corresponding env vars) before relying on photo uploads:
> ```ts
> cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME,
> cloudinaryUploadPreset: process.env.CLOUDINARY_UPLOAD_PRESET,
> ```

### 3. Deploy Firestore rules

`firestore.rules` defines per-collection access rules based on Firebase custom claims (`admin`, `vendor`, `sportsAdmin`, `cultAdmin`, `techAdmin`, `faqAdmin`). There's no `firebase.json` in this repo yet, so to deploy the rules, initialize Firebase in the project (`firebase init firestore`, pointing at the existing `firestore.rules`) and run:

```bash
firebase deploy --only firestore:rules
```

Role-based claims need to be set on user accounts (e.g. via a Firebase Admin SDK script or Cloud Function) for vendor/admin/coach/guard features to unlock correctly.

### 4. Run the app

```bash
npx expo start
```

From the Expo CLI output you can open the app in:
- [Expo Go](https://expo.dev/go) (quickest way to try it on a physical device)
- an Android emulator (`npx expo start --android` / press `a`)
- an iOS simulator (`npx expo start --ios` / press `i`, macOS only)
- a web browser (`npx expo start --web` / press `w`)

### Tests

```bash
npm test   # canteen order rules and metrics; needs Node 22.18+
```

### Building

EAS Build profiles are already configured in `eas.json`:

```bash
eas build --profile development   # internal dev client
eas build --profile preview        # Android APK
eas build --profile production
```

## Roles

Access to features (both UI visibility via `featuresRegistry.ts` and data access via `firestore.rules`) is gated by role:

| Role | Description |
|---|---|
| `student`, `staff` | Default users — canteen, sports, cycle rental, lost & found, FAQs, administration directory |
| `admin` | Full access across all modules |
| `vendor` | Manages a canteen shop's menu and incoming orders |
| `sportsAdmin`, `sportsOfficer` | Manage sports equipment inventory, approve rent/return requests |
| `coach` | Logs entry/exit attendance |
| `guard` | Scans QR codes for campus entry |
| `cultAdmin`, `techAdmin`, `faqAdmin` | Manage events or FAQs for their respective domain |

## Notes & Known Limitations

- `app.config.ts` is missing the Cloudinary `extra` keys referenced by the Lost & Found upload service (see above) — add them before testing image uploads.
- There's no `firebase.json`/`.firebaserc` in the repo, so `firestore.rules` isn't wired to a deploy target yet.
- The root layout (`app/_layout.tsx`) currently logs the Firebase API key to the console during startup — fine for local debugging, but worth removing before a release build.
- `doctor_output.txt` / `doctor_output_2.txt` (raw `expo-doctor` output) appear to be committed by accident and can likely be removed or gitignored.

## License

No license file is currently included in this repository.
