# AI ScienceVerse

**An Autonomous Multi-Agent Scientific Research, Learning, and Innovation Platform**

> *"Transforming Curiosity into Discovery through Intelligent AI Agents"*

---

## 🪐 Vision & Project Overview

**AI ScienceVerse** is a complete, AI-powered scientific research and learning ecosystem. Instead of a simple AI chatbot, it operates an autonomous network of specialist agents designed to cooperate and execute complex workflows for researchers, academics, and students alike. 

From dissecting intricate peer-reviewed PDF literature to generating patent proposals with automated novelty scoring, AI ScienceVerse handles the heavy lifting of modern academic discovery.

---

## 🤖 Multi-Agent Architecture

AI ScienceVerse coordinates five core specialist agents that can be queried individually or triggered as a team to collaborate on complex prompts:

```
                    User Input
                         │
                         ▼
             AI ScienceVerse Dashboard Router
                         │
    ┌────────────────────┼────────────────────┐
    ▼                    ▼                    ▼
 Research Agent     Learning Agent    Innovation Agent
(Synthesizes facts) (Simplifies ideas) (Startup & Patents)
    ▼                    ▼                    ▼
Paper Analyzer      Study Planner     Idea Generator
(Deconstructs text) (Checklist engine) (Problem & Score)
                         │
                         ▼
                  Gemini LLM Core
                         │
                         ▼
             Knowledge Cache (MongoDB/SQLite)
                         │
                         ▼
               Synthesized Results
```

### Specialist Agent Personas:
1. **🔍 Research Agent**: Searches, synthesizes, and summarizes academic literature, returning evidence-based reports.
2. **🧠 Learning Agent**: Explains heavy, complex scientific theories using intuitive real-world analogies.
3. **🚀 Innovation Agent**: Brainstorms startup models, drafts patent descriptions, and outlines academic research hypotheses.
4. **📅 Planning Agent**: Compiles personalized study timelines, time-boxing preparation milestones.
5. **🔬 Analysis Agent**: Critiques research methodology, highlighting datasets and identifying analytical limitations.

---

## 🛠️ Key Ecosystem Modules

### 1. AI Research Assistant
Allows users to ask complex scientific questions, choose difficulty levels (Beginner, Intermediate, Advanced), and receive breakdowns divided into:
* **Simple Explanation** (Beginner analogy level)
* **Technical Explanation** (Precise mechanisms and formulas)
* **Real-World Applications** (Current industrial implementations)
* **Future Scope** (Potential research horizons)

### 2. Research Paper Assistant
An NLP analyzer designed to process full research papers. Users can upload a PDF directly or paste text to extract:
* **Plain-Language Abstract**
* **Primary Scientific Contributions**
* **Experimental Methodology**
* **Core Results & Metrics**
* **Identified Limitations & Biases**

### 3. AI Study Planner
A goal-oriented schedule builder. By inputting a subject, target exam/milestone date, and daily study hours, students receive:
* **Daily Routines** (practice methods and flashcard strategies)
* **Weekly Milestones** (chronological topic coverage)
* **Revision Guidelines** (active recall schedules for final days)

### 4. Innovation Lab & Idea Generator
An ideation canvas. Users select a domain (Biotech, Carbon Capture, Fusion, etc.) and type (Startup, Patent, Research) to generate:
* **Title, Problem, and Technological Solution**
* **Innovation Score Gauge** (1-100 visual rating)
* **Implementation Checklist**
* **Persistent Lab Notebook** (saves and manages generated proposals locally)

### 5. Science News Analyzer
Distills recent press releases and articles into structured, scan-friendly sections:
* **Compelling Headline**
* **Executive Summary**
* **Underlying Key Technologies**
* **Societal and Global Impact**
* **Future Predictions**

### 6. Science Q&A Hub
A knowledge-base interface showcasing common scientific facts categorized by field (Astrophysics, Quantum Mechanics, genetics). Allows users to query the database or submit custom questions to be parsed and saved to the database.

---

## 💻 Tech Stack

* **Frontend**: React.js (Vite), Tailwind CSS (Themed with Indigo, Violet, and Cyan), React Router, HTML5.
* **Backend**: Python Flask, Flask-CORS, SQLAlchemy (SQLite cache).
* **LLM Engine**: Google GenAI SDK (Gemini 1.5 Flash / 2.5 Flash / 3.5 Flash / fallback list).
* **Database**: MongoDB (Seeded Q&A collection), SQLite (Local Auth and chat logs caching).

---

## 🚀 Setup & Installation

### Prerequisites
* Python 3.9+
* Node.js 18+
* Google Gemini API Key

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   .\venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Configure environment variables in `.env`:
   ```env
   PORT=5000
   GEMINI_API_KEY=your_gemini_key
   MONGODB_URI=your_mongodb_connection_string
   ```
5. Run the server:
   ```bash
   python main.py
   ```

### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Access the web app in your browser at: `http://localhost:5173`.

---

## 📅 Roadmap (Future Scope)

### Phase 2: sensory & simulations
* **Voice Interaction**: dictation prompts and voice-synthesized text-to-speech explanations.
* **Scientific Simulations**: interactive Canvas animations of physical and biological systems.
* **Multilingual Explainer**: translate scientific vocabulary into 12 major languages.

### Phase 3: IP recommendation
* **Patent Recommendation Engine**: compare ideas in the Lab Notebook against global IP databases.
* **Research Citation Generator**: generate formatted LaTeX, BibTeX, and APA citation sheets.
