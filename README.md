# Pairify

**[Install and run Pairify](SETUP.md)** · [Project report](docs/PROJECT-REPORT.md) · [Presentation PDF](output/pdf/Pairify-showcase.pdf) · [Screenshot gallery](docs/showcase/)

Pairify is an online activity-sharing and partner-matching platform designed by CCIT4078 group A2. It helps users organise activities, invite friends, discover potential partners with similar interests, and manage their schedules more easily.

Instead of messaging every friend individually to find a suitable time, users can create an activity, share its details, and let others join with one click. Pairify also supports matching users based on hobbies, skill levels, and availability.

![Pairify activity discovery and weekly schedule](docs/showcase/home.png)

## Run the local website

Install Node.js 24 with npm. Double-click **start-pairify.bat** in this folder. The launcher installs missing client dependencies, builds the interface, and starts the Node server. The first install requires internet access. Open [Pairify](http://127.0.0.1:8765/) on the same computer. Keep the console open and use Ctrl+C to stop it.

If the server is already running, open the link directly. The standalone HTML draft and the Android preview use sample data in memory. The local website uses SQLite.

## Presentation walkthrough

1. Choose **Try demo** to sign in as Alex Ho. This shared account saves changes. Use fictional data for demonstrations.
2. In **Matchmaking**, select Sport, Intermediate and Any day. Join the queue and review Badminton doubles. Joining adds it to Calendar. Use Undo to restore the open spot.
3. Open **Ongoing** and review Mia Lee’s pending request for Café study session. Close the dialog to keep the request for later.
4. To show two people interacting, keep Alex in one browser and use a private window to register a different account. Send a friend request to Alex Ho. Accept it from Friends in Alex’s window.
5. Create a new activity as Alex, select Friends only and require approval. Request a place from the second account. Approve the request as Alex and check both calendars. Visible pages refresh about every four seconds outside the editor and dialogs. Reload for an immediate update.
6. Use **Mark complete** on the new activity to update history and confirmed participants’ scores. Completion is final. Use new activities for this step to preserve the examples.

## Data and scope

The server listens only on 127.0.0.1. It serves the Vite build and adds live.js to connect the shared interface to the account, activity and social APIs. The original root index.html is a legacy mockup. Use the launcher for the connected version.

The first launch creates data/pairify.sqlite, ten example people, six open activities and four history examples. Seed dates are relative to first launch. Restarting preserves changes, including edits to the demo account. The data folder is ignored by Git. Stop the server before copying the entire data folder for a backup. Never share it publicly. It contains local account details and salted password hashes.

The demo login is intentionally accessible to anyone using this local site. Password changes are supported for registered accounts. Email, SMS, password recovery, two-factor authentication and a public production deployment are outside this local setup. The site does not contact a mail or SMS provider.

## Development

Run these commands from the project root after installing Node.js 24.

~~~sh
npm --prefix client ci
npm --prefix client run build
node --test tests/server.test.js
node server.js
~~~

The HTTP tests use temporary databases. Restart the server after changing source files and rebuild after changing the client. For the separate offline mobile preview, see [the client guide](client/README.md).
