# Pairify project report

**CCIT4078 · Group A2**   [Presentation PDF](../output/pdf/Pairify-showcase.pdf) · [Setup guide](../SETUP.md) · [Full-resolution screenshots](showcase/)

Pairify helps someone with an activity in mind find people to join them. For example, Jamie has three players for badminton doubles. A fourth player can check the venue, time and skill level, claim the open spot and see the game on their calendar.

The previous version at `5206e0c` served a static homepage with placeholder actions. This update connects the redesigned interface to a local Node.js server and SQLite database. Two people using separate browser sessions on the same installation can now organise an activity together.

![Home showing the last badminton spot, a request-only photo walk and a friends-only hike](showcase/home.png)

## What changed

| Area | New behaviour |
| --- | --- |
| First visit | [The introduction](showcase/welcome.png) explains three scenarios. Visitors can register, log in or try Alex Ho’s demo account. |
| Accounts | Registration, login, logout, password changes and expiring sessions use the local database. Changing a password revokes other sessions. |
| Discovery | The feed supports date, category and friend filters. Matchmaking asks for preferences first and lets the user decide which activity to join. |
| Hosting | Hosts create, edit, delete and complete activities. They select a skill level, group size, audience and approval policy. |
| Participation | Confirmed members appear in the roster. Users can leave or withdraw a pending request. Hosts review requests and the server checks capacity. |
| Scheduling | The [calendar](showcase/calendar.png) shows confirmed plans. The Ongoing page collects activities the user hosts or has joined until the host marks them complete. |
| Friends | Users can send and answer friend requests, view [friend profiles](showcase/friend.png) and control which activities appear on their own profile. |
| Notifications | In-app messages record requests, decisions and activity changes. Users can clear their own notifications. |
| Leaderboard | A [medal podium](showcase/leaderboard.png) highlights the top three. The table continues through tenth place. Each confirmed participant earns one credit on completion. |

## How matchmaking works

Choose a category, level and day. Optionally enter a keyword for the activity or venue. The queue filters out full activities, plans already joined or requested, and activities the user cannot access. It prioritises the chosen level and allows other levels. The user can move through matches with the arrow buttons, keyboard or a swipe.

![Discovery queue with a photo walk selected between two other matches](showcase/discovery.png)

## How a host controls access

A host can choose **Everyone** or **Friends only**. The separate approval switch controls whether an eligible person joins immediately or sends a request. The host counts toward the capacity. Pending requests do not reserve places.

![Activity editor showing the host, confirmed members and a pending request](showcase/host.png)

## Mobile web and privacy

The responsive layout keeps five primary actions along the bottom. Ongoing plans start hidden on the profile. Users can select an audience and choose individual activities to share. The profile preview shows what a friend or public visitor would see.

| Home | Preferences | Discovery | Privacy |
| --- | --- | --- | --- |
| ![Home feed](showcase/mobile-home.png) | ![Queue filters](showcase/filters.png) | ![Queue result](showcase/mobile-discovery.png) | ![Privacy options](showcase/privacy.png) |

These are browser captures at a 390-pixel viewport width. The separate Capacitor Android project uses a Java host and offline sample data. APK creation and physical-device testing remain pending.

## Implementation and verification

- **Frontend.** Vite builds the shared JavaScript and CSS interface. React renders the initial matchmaking form. The local server loads `live.js` to connect the shared screens to the API.
- **Backend.** `server.js` handles the local HTTP service. `accounts.js`, `activities.js` and `social.js` implement accounts, permissions, membership, friendships and notifications.
- **Database.** First launch creates SQLite records for ten example people, six open activities, four completed examples and one pending request. Passwords use salted scrypt hashes. The local database and browser session data are excluded from the repository.
- **Tests.** A clean Windows checkout installed dependencies and launched the site. All four HTTP integration tests passed, covering account access, approvals, capacity, friendship, privacy and persistence across restart. A separate two-session browser check exercised registration, matchmaking, friend requests, host approval and the roster.
- **Boundaries.** Each installation runs on one computer. There is no public hosting, email recovery, two-factor authentication or cross-computer synchronisation. The shared demo account saves changes. The gallery uses an isolated sample database.

For a presentation, follow the [two-minute demo](../SETUP.md#a-two-minute-demo).
