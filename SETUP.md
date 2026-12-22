# Run Pairify on your computer

**Allow a few minutes for the first setup.** You need an internet connection for the downloads. The launcher starts the website and server together. It creates the database for you. You do not need Git, Android Studio, a separate database program or a paid account.

## Windows

1. **Install Node.js.** Go to [nodejs.org/download](https://nodejs.org/en/download), choose the Windows installer for Node.js **24 or newer**, and keep the default options, including npm. If you already have it, you can skip this step.
2. **Download Pairify.** Sign in to GitHub if prompted. [Download the project ZIP](https://github.com/Hankeei/Pairify/archive/refs/heads/main.zip), or open [the repository](https://github.com/Hankeei/Pairify) and select **Code → Download ZIP**.
3. **Extract the ZIP.** Right-click it, choose **Extract All**, then open the extracted folder. Go inside `Pairify-main` until you see both `start-pairify.bat` and `server.js`. Windows may hide the .bat extension and label it **Windows Batch File**.
4. **Double-click `start-pairify.bat`.** Leave the terminal window open. On the first run it downloads libraries and builds the website. Wait until it prints `Pairify is running at http://127.0.0.1:8765/`.
5. **Open [http://127.0.0.1:8765/](http://127.0.0.1:8765/)** in a browser on that computer. Click **Try demo**. You should see Alex Ho’s activity feed. Use **Get started** if you want your own local account.

![Pairify welcome screen with the Try demo button](docs/showcase/welcome.png)

**Next time**, repeat steps 4 and 5 from the same folder. **To stop**, click the terminal, press Ctrl+C and confirm if prompted. Closing only the browser leaves the server running.

## Mac or Linux

Install [Node.js 24 or newer](https://nodejs.org/en/download) including npm. Download and extract the same ZIP. Open Terminal in the folder containing `server.js`. If you are unsure where to start, type `cd ` with a trailing space, drag the extracted project folder into Terminal, then press Enter.

Run one line at a time.

```sh
node --version
npm --prefix client ci
npm --prefix client run build
node server.js
```

Open [Pairify](http://127.0.0.1:8765/) and click **Try demo**. Keep Terminal open. Press Ctrl+C to stop. Next time, run `node server.js` from the same folder. Repeat the install and build steps if you download a new version.

The Windows launcher was tested on a clean checkout. The Mac and Linux commands have not been verified on those systems.

## A two-minute demo

1. In **Matchmaking**, choose **Sport**, **Intermediate** and **Any day**. Click **Join queue**. Review **Badminton doubles**. Joining the queue alone does not book a spot.
2. Click **Join**, then **View calendar**. To free the spot afterwards, go to **Ongoing**, choose **Leave** on the badminton activity and confirm.
3. In **Ongoing**, open **Review requests** on **Café study session**. Close it without accepting or declining to keep the example for another presentation.
4. Open **Leaderboard** to see who has completed the most activities.

For a two-person demo, use one normal browser window and one private window **on the same computer**. Use Alex in one and create a new account with fictitious details in the other. Send a friend request to Alex Ho. In Alex’s window, open Friends and accept. Then try a friends-only activity. Two normal tabs share the same login.

## If something goes wrong

| What you see | What to do |
| --- | --- |
| Node.js or npm is missing | Install Node.js with npm, reopen the terminal and check `node --version`. It must show v24 or higher. |
| No launcher or missing files | Extract the ZIP first. Open the folder containing `server.js`, not the `client` folder. |
| Install or build failed | Check your connection. On Windows, open the project folder, type `cmd` in the Explorer address bar and press Enter. Run `npm --prefix client ci`, then double-click the launcher again. |
| SQLite experimental warning | On Node 24 this warning can appear even when everything works. Look for the running message. |
| Address already in use or EADDRINUSE | Try opening the site first. If Pairify is already running, use that window. For another port, open Command Prompt in the folder and run `set PAIRIFY_PORT=8766`, then `start-pairify.bat`. Open http://127.0.0.1:8766/ instead. |
| Browser cannot connect | Check that the terminal is still running and use the exact **http** address printed there. |
| Old design or changes disappear | Use the server link. Opening index.html directly or running the offline Vite preview bypasses the database. |

Each installation has its own local data. The address works only on the computer running the server. The shared demo account saves changes. For a fresh demo without losing existing work, extract another copy into a new folder and stop the old server before starting the new one. Keep the original folder, especially `data/`, private.
