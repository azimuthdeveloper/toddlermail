# ToddlerMail

A pretend Apple Mail-style email app for little ones. It's all fake data and works fully offline. The photos are from Pexels and are stored locally in `public/`.

- An inbox that never ends: emails from Evie, Smokey, Sadie, Noono & Nanna, Steve and Chris
- Swipe left to delete an email (a short swipe shows the Trash button, a long swipe deletes it)
- Reply, or write a new email with stickers and photos. Friends always write back after a few seconds!
- Drafts, Sent and Trash mailboxes, plus a simple calendar where you can add events
- Everything is remembered in the browser's localStorage

## Run

Needs Node 22.22+ or 24.15+ (see `.nvmrc`).

    nvm use
    npm start          # http://localhost:4200

Change what the friends call your child in `src/app/data/contacts.ts` (`KID_NAME`).

## Docker / Dokploy

`docker compose up -d --build` builds the app and serves it with nginx on container port 80. In Dokploy, create a Compose service from this repo and point a domain at the `toddlermail` service on port 80.
