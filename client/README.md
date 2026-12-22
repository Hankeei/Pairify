# Pairify Preview

The browser and Android previews use the same sample activities and people. Changes stay in memory and reset when you reload. No account or backend is needed.

## Try it in a browser

Install Node.js 24 or later. Open a terminal at the repository root and run these commands.

```sh
cd client
npm ci
npm run dev
```

Open the **Local** URL printed by Vite. Switch between the three examples on the welcome page. Choose **Log in** and press **Log in** again without entering credentials. In **Matchmaking**, choose **Sport**, **Intermediate** and **Any day**, then select **Join queue** to find **Badminton doubles**.

Press **Ctrl+C** to stop Vite. For later sessions, run `npm run dev` from `client/`. Repeat `npm ci` when the lockfile changes.

## Prepare Android

Capacitor loads the web preview inside a Java Android app. Run these commands from `client/` as needed.

- `npm run android:sync` builds the web files into `dist/` and copies them into `android/` with the Capacitor plugins. Repeat after web changes.
- `npm run android:open` runs the same sync and opens the project in Android Studio. You can skip the separate sync if you use this command.

Neither command builds an APK. To run on a device later, install Android Studio and Android SDK Platform 37, open the project, select an emulator or connected phone, and click **Run**.

## Where to edit

- `src/main.jsx` renders only the initial matchmaking form in React and handles the Android Back button.
- `public/preview.js` contains the sample data, matching logic, results and remaining screens.
- `src/style.css` styles both previews.

The npm override in `package.json` pins `plist` to 5.0.1 even though Capacitor CLI requests 3.x. Recheck the override and run `npm run android:sync` when upgrading the CLI.
