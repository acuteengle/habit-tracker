# Mobile Habit Tracker

A cross-platform mobile habit tracker built with React Native + Expo.

## What this app does

- Shows your daily recurring habits on a `Daily` page.
- Lets you tap habits to mark them complete for today.
- Resets completion naturally each day by tracking completion per date.
- Provides a `Manage` page to:
  - add new habits
  - rename habits
  - delete habits
- Persists data locally so habits are saved when you close/reopen the app.

## Tech stack

- React Native
- Expo
- TypeScript
- AsyncStorage (local persistence)
- React Navigation (bottom tabs)

## Project structure

- App code lives in: `habit-tracker/`
- Main entry: `habit-tracker/App.tsx`
- Screens: `habit-tracker/src/screens/`
- State/store: `habit-tracker/src/state/HabitContext.tsx`

## Getting started

### 1) Install dependencies

```bash
cd "habit-tracker"
npm install
```

### 2) Start the app

```bash
npm start -- --lan
```

This starts Expo and shows a QR code.

## Run on Android device (physical phone)

1. Install **Expo Go** on your Android device.
2. Ensure your phone and computer are on the same Wi-Fi network.
3. Run:

```bash
cd "habit-tracker"
npm start -- --lan
```

4. Scan the QR code in Expo Go.

## Run on iPhone

1. Install **Expo Go** on iPhone.
2. Keep iPhone + computer on the same Wi-Fi.
3. Start Expo with:

```bash
cd "habit-tracker"
npm start -- --lan
```

4. Scan the QR code from Expo Go.

## Run on laptop (web preview)

```bash
cd "habit-tracker"
npm run web
```

## Scripts

From `habit-tracker/`:

- `npm start` - start Expo dev server
- `npm run android` - open on Android
- `npm run ios` - open on iOS
- `npm run web` - run web preview

## Notes

- Habit data is stored locally on-device.
- Deleting a habit removes it from the habit list and clears its completion records.
- The app uses a dark theme and modern Inter font styling.
