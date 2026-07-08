# AWAAZ AI

Your AI Government Scheme Assistant.

AWAAZ AI is a MERN foundation for a national AI + Social Good hackathon project. This scaffold focuses on production-ready architecture, not feature implementation.

## Tech Stack

- Client: React 19, Vite, TypeScript, TailwindCSS, shadcn/ui-ready primitives, Framer Motion, React Router, React Hook Form, Axios, Lucide React, React Markdown
- Server: Node.js, Express, TypeScript, MongoDB Atlas, Mongoose, JWT, bcrypt, dotenv, cors
- AI: Gemini API-ready service layer
- Deployment targets: Vercel for `client`, Render for `server`

## Getting Started

```bash
npm install
cp .env.example server/.env
cp .env.example client/.env
npm run dev
```

Client: `http://localhost:5173`

Server: `http://localhost:5000/api/health`

## Scripts

```bash
npm run dev      # start client and server
npm run build    # compile both apps
npm run lint     # lint both apps
npm run seed     # run server seed script
npm run format   # format the workspace
```

## Project Structure

```text
client/
  src/
    assets/ components/ constants/ context/ hooks/ layouts/
    lib/ pages/ services/ styles/ types/ utils/
server/
  src/
    config/ controllers/ database/ middleware/ models/
    routes/ seed/ services/ utils/
```
