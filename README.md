# 🏥 ASHA Pulse - AI-Powered Rural Healthcare App

An offline-first, AI-powered healthcare data collection system designed specifically for ASHA (Accredited Social Health Activist) workers in rural India.

![ASHA Pulse Banner](https://img.shields.io/badge/Status-Hackathon_Ready-success) ![Tech Stack](https://img.shields.io/badge/Stack-React_Native_%7C_Node.js_%7C_Groq_AI-blue)

## 🚨 The Problem
Over 1 million ASHA workers in India rely on cumbersome pen-and-paper registers to track maternal health, child immunizations, and diseases like TB. They face:
1. **Low digital literacy**, making typing on small smartphones difficult.
2. **Zero internet connectivity** in remote villages.
3. **Data silos**, leading to delayed government interventions and missed high-risk pregnancies.

## 💡 The Solution
**ASHA Pulse** is a full-stack ecosystem bridging the gap between offline rural workers and online government dashboards. 

### Key Features:
- 📵 **Offline-First Architecture:** Workers can record patient profiles and vital signs seamlessly with zero internet. Data is securely saved to local `AsyncStorage`.
- 🎙️ **AI Voice-to-Data Entry:** Powered by **Groq (Whisper + LLaMA 3)**. A worker simply speaks into the phone (*"Patient Sunita's blood pressure is 145 over 95"*), and the AI instantly extracts the vitals and fills the database—no typing required!
- ⚠️ **Automated Risk Engine:** The backend instantly analyzes synced vitals and flags high-risk patients (e.g., Hypertension).
- 💻 **Supervisor Web Dashboard:** A centralized portal for medical officers to monitor village health trends in real-time.
- 📄 **1-Click Government Reports:** Automatically generates standard compliance PDFs (`jsPDF`) for instant government submission.

---

## 🛠️ Tech Stack
* **Frontend (Mobile):** React Native, Expo, AsyncStorage
* **Frontend (Dashboard):** HTML5, Vanilla JS, CSS (served via Express)
* **Backend:** Node.js, Express.js
* **Database:** SQLite3, Knex.js
* **AI Integration:** Groq SDK (Whisper for audio transcription, LLaMA-3-8b for JSON extraction)

---

## 🚀 How to Run Locally

### 1. Start the Backend Server
```bash
cd asha-backend
npm install
npm start
```
*Note: The backend runs on `http://localhost:5000`. It will automatically run database migrations and seed test data on startup.*

### 2. Start the Mobile App
```bash
cd asha-app
npm install
npm start
```
*Press `w` in the terminal to run the app in the web browser, or scan the QR code using the Expo Go app.*

---

## 🔐 Demo Credentials
Use these credentials to log into either the Mobile App or the Supervisor Dashboard:

| Role | Name | Phone Number | PIN |
|------|------|--------------|-----|
| ASHA Worker | Priya Sharma | `9876543210` | `1234` |
| ASHA Worker | Anita Verma | `1111111111` | `1234` |
| ASHA Worker | Sunita Rao | `2222222222` | `1234` |

---

## 🌉 Architecture Flow
1. **App (Offline):** Voice recorded ➡️ AI processes ➡️ JSON saved to local memory.
2. **Sync (Online):** App connects to Wi-Fi ➡️ HTTP POST to `/api/sync`.
3. **Database:** Node.js receives payload ➡️ Data written to `dev.sqlite3`.
4. **Dashboard:** Supervisor opens Web Portal ➡️ HTTP GET to `/api/visits` ➡️ Analytics displayed.

---
*Built with ❤️ for better rural healthcare.*
