# EMEVEND Frontend

**Buy and sell with confidence.**

The EMEVEND frontend is a Next.js web application built with React and TypeScript.

## Requirements

- Node.js 20.9 or newer
- npm
- A running EMEVEND API

## Setup

Install dependencies:

~~~bash
npm install
~~~

Create .env.local in the project root:

~~~env
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000/api/v1
~~~

The API URL must include /api/v1. Configure NEXT_PUBLIC_VAPID_PUBLIC_KEY only when browser push notifications are enabled.

Start the development server:

~~~bash
npm run dev
~~~

The application is available at http://localhost:3000.

## Commands

| Command | Description |
| --- | --- |
| npm run dev | Start the development server |
| npm run typecheck | Check TypeScript |
| npm run lint | Run ESLint |
| npm run build | Create a production build |
| npm run start | Start the production server |

## Code layout

- app: routes, pages, and application components
- public: static assets
- package.json: dependencies and scripts

## Configuration

Do not commit .env.local or expose private credentials through NEXT_PUBLIC_ variables. Set deployment environment values in the hosting platform.
