# Lumivian Clinic Receptionist

Hindi-first virtual receptionist web app that guides patient conversations, captures appointment details, and responds to common clinic questions with a polite “ji” tone.

## 🚀 Getting Started

```bash
npm install
npm run dev
# visit http://localhost:3000
```

## 🧠 Conversation Flow

- Greets every patient warmly on behalf of Lumivian Clinic.
- Collects name, age, concern, and preferred appointment slot in sequence.
- Confirms the booking and shares that address and timings will arrive via WhatsApp/SMS.
- Answers FAQs (doctor, services, timings, address, fees) with concise professional replies.

## 🛠️ Tech Stack

- Next.js 14 (App Router)
- React 18
- TypeScript
- Vanilla CSS styling

## 📂 Key Files

- `app/page.tsx` – landing page shell.
- `components/ChatInterface.tsx` – stateful conversation logic.
- `app/globals.css` – responsive UI styling.

## ✅ Production Build

```bash
npm run build
npm start
```
