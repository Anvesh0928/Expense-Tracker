# Smart Tracker

A beginner-friendly full-stack expense and task tracker with an AI finance assistant.

## Features

- User signup, login and password reset by email
- Expense tracking with categories: Food, Travel, Shopping, Bills and Others
- Daily task checklist
- Dashboard overview and Chart.js category chart
- AI chat that answers questions using the signed-in user's recent expense data
- AI spending observations and practical saving suggestions
- Expense data is queried by the current user ID

## Tech Stack

- **Frontend:** HTML, CSS and Vanilla JavaScript
- **Backend:** Node.js and Express
- **Database:** MongoDB and Mongoose
- **AI:** OpenAI Responses API (called from the backend)

## Project Structure

```text
smart-tracker/
├── backend/
│   ├── models/
│   ├── routes/ (auth.js, expenses.js, tasks.js, ai.js)
│   ├── utils/
│   └── server.js
├── frontend/
│   ├── css/style.css
│   ├── js/ (auth.js, dashboard.js, ai.js)
│   ├── index.html
│   └── dashboard.html
├── api/index.js
├── .env
└── package.json
```

## Setup

1. Install packages:

   ```bash
   npm install
   ```

2. Create a `.env` file in the project root:

   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/smart-tracker
   PORT=5000
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_gmail_app_password
   OPENAI_API_KEY=your_openai_api_key
   OPENAI_MODEL=gpt-4o-mini
   ```

   Get an API key from https://platform.openai.com/api-keys. Never put this key in frontend JavaScript or commit your real key to GitHub. API usage may have a cost.

3. Start the app:

   ```bash
   npm run dev
   ```

4. Open http://localhost:5000 and sign in. Open the Smart Finance AI section on the dashboard.

## AI API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/ai/chat` | Ask a question about your last six months of expenses |
| GET | `/api/ai/insights` | Get AI observations and saving suggestions |

Both endpoints require the same `user-id` header used by the existing app. The backend only queries expenses matching that user ID.

## Notes and Limitations

- AI features require a valid OpenAI API key and an internet connection.
- The AI receives expense titles, amounts, categories and dates from the user's recent expenses. Do not enter sensitive personal information in expense descriptions.
- AI answers are suggestions, not professional financial advice. Check important numbers in the dashboard.
- This project currently uses the existing user-id header authentication. That approach is not production-grade authentication; use signed sessions or JWTs before handling real financial data in a public production app.
- AI requests can incur API charges. Keep an eye on usage and billing in your OpenAI account.
- The app remains usable for normal expense and task tracking when the AI key is not configured; AI endpoints will show a setup message.

## Vercel Deployment

Required Environment Variables in **Vercel Project Settings -> Environment Variables**:

- `MONGO_URI` — MongoDB Atlas connection string
- `GEMINI_API_KEY` *(or `OPENAI_API_KEY`)* — Your Gemini or OpenAI API key (server-side only; never expose in frontend code)
- `GEMINI_MODEL` / `OPENAI_MODEL` *(optional)* — Defaults to `gemini-3.8-flash` (for Gemini) or `gpt-4o-mini` (for OpenAI)
- `EMAIL_USER` / `EMAIL_PASS` *(optional, for password reset emails)*

## Existing Scripts

- `npm start` — Start the server
- `npm run dev` — Start with Nodemon
- `npm test` — Run the project's existing syntax checks
