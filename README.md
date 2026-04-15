<div align="center">
  <img src="https://img.shields.io/badge/Status-Active-success?style=for-the-badge" alt="Status" />
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/Anthropic_Claude-100000?style=for-the-badge&logo=anthropic&logoColor=white" alt="Claude API" />
  <br/>
  <h1>🚦 ClearPath AI</h1>
  <p><strong>An Autonomous AI-Driven Urban Mobility & Telemetry Dashboard</strong></p>
</div>

---

## 📖 Overview

**ClearPath AI** is a next-generation urban commuting dashboard designed to transition navigation apps from passive map-viewers into **Active Autonomous Agents**. Designed with a premium "Dark Glass" aesthetic, ClearPath natively simulates live traffic telemetry, weather patterns, and vehicular incidents. 

Rather than waiting for a user to request an alternative route, ClearPath utilizes an **AI Pilot Hook** that autonomously scans streaming telemetry and automatically triggers an LLM analysis when catastrophic thresholds (e.g., severe accidents) are breached.

## ✨ Core Features

*   ⚡ **Autonomous AI Pilot:** The app silently monitors data streams. If a route drops below a safety threshold or experiences a catastrophic event, it automatically triggers an API payload bypassing human interaction.
*   📊 **Real-Time Telemetry Simulation:** A highly optimized React `useEffect` engine that mathematically simulates fluid congestion dynamics, weather impacts, and randomized incidents with zero UI lag.
*   🎯 **Context-Aware Analytics:** Click any route card to subset the JSON payload. This ensures the AI model strictly analyzes localized threats for a specific trajectory without LLM hallucination.
*   🖥️ **Auditable Terminal Log:** Solves the AI "Black Box" problem by recording every autonomous LLM decision (Recommendation, Mathematical Confidence, and Risk Variables) into an immutable, timestamped UI drawer.
*   🎨 **Premium Aesthetic:** Apple-Maps inspired Dark Mode featuring CSS-only circular gauges, fluid slide-up enter animations, and dynamic pulse-colors (Violet/Amber/Emerald) to reflect live state changes.

## 🛠️ Tech Stack

*   **Frontend Framework:** React (Vite)
*   **AI Integration:** Anthropic Claude 3 (Haiku) via proxy
*   **State Management:** React Hooks (`useState`, `useEffect`, `useRef`, `useCallback`)
*   **Styling:** Pure CSS (CSS Variables, Flexbox, Keyframe Animations, Conic Gradients)

## 🚀 How to Run Locally

1. Clone this repository to your local machine.
2. Navigate to the project directory:
   ```bash
   cd clearpath
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open `http://localhost:5173` in your browser.

> **Note on Testing Setup:** The application ships with a built-in **Mock AI Engine** fallback. If you do not provide an Anthropic API Key in the top navigation bar, the app will simulate the 2.5s network delay and inject a highly realistic Mock JSON AI response, allowing you to seamlessly test the User Interface and Auto-Pilot animations.

## 📸 Usage & UI Flow
1. **Watch The Engine:** Without clicking anything, watch the background gauges update randomly every 8 seconds.
2. **Auto-Pilot Mode:** Toggle the "AI Pilot" switch on. Wait for the engine to simulate a "Severe Accident". You will see a Red full-screen banner automatically deploy and force the AI into action.
3. **History Drawer:** Expand the "Route Intel Log" in the bottom right to see the exact time and logic breakdown of the autonomous decision.

---
<div align="center">
  <i>Built as an edge-case prototype for the future of Autonomous Intelligence.</i>
</div>
