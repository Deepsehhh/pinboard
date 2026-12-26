# Pinboard

A small social feed: sign up, post text or photos, like and comment.
Built with React (Vite), Express and MongoDB. Plain CSS. Two collections: `users`, `posts`.

## Run locally
1. `cd backend`, copy `.env.example` to `.env`, fill it, then `npm install && npm start`
2. `cd frontend`, copy `.env.example` to `.env`, then `npm install && npm run dev`

## Deploy
- **Atlas:** create a free cluster and a database user; under Network Access allow `0.0.0.0/0`.
- **Render (Web Service):** root `backend`, build `npm install`, start `npm start`, add `MONGO_URI` and `JWT_SECRET`.
- **Vercel / Netlify:** root `frontend`, build `npm run build`, output `dist`, set `VITE_API_URL` to the Render URL (no trailing slash).

## Notes
Photos are resized in the browser and stored inside the post document.
