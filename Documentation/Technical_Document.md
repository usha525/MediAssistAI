# AI ScienceVerse — Technical System Documentation

This document provides in-depth technical details regarding the architecture, prompt templates, API design, and database configurations of the **AI ScienceVerse** platform.

---

## 1. System Architecture

AI ScienceVerse is structured as a decoupled client-server web application. The frontend handles state management (including local storage caching for the Lab Notebook), routing, and UI rendering. The backend serves API endpoints that orchestrate Google Gemini models and interface with SQLite (for logs and user auth) and MongoDB (for persistent FAQ caching).

### Data Flow Overview:
1. The user selects a tool and submits parameters (e.g., domain, concept, PDF).
2. The client routes requests to the Flask server.
3. The server builds specialized prompt frames containing formatting instructions (using Bracketed Section Tags) and agent directives.
4. The server calls the Google GenAI SDK to generate structured text.
5. The backend parses sections based on bracketed tags and returns clean JSON structures to the client.
6. The client renders sections asynchronously using Markdown styling.

---

## 2. API Endpoints

### 2.1 Router / Health
* **URL**: `GET /`
* **Response**:
  ```json
  {
    "status": "ok",
    "service": "AI ScienceVerse Backend",
    "model": "gemini-flash-lite-latest",
    "gemini_ready": true,
    "db": "sqlite",
    "db_path": ".../medical_bot.db",
    "db_stats": {
      "chats": 12,
      "users": 3
    }
  }
  ```

### 2.2 Multi-Agent Chat
* **URL**: `POST /api/chat`
* **Request Body**:
  ```json
  {
    "message": "Explain dark energy",
    "agent": "research",
    "cooperative": false
  }
  ```
* **Response**:
  ```json
  {
    "response": "### Detailed explanation text..."
  }
  ```

### 2.3 Research Explainer
* **URL**: `POST /api/research`
* **Request Body**:
  ```json
  {
    "message": "Quantum Computing",
    "level": "intermediate"
  }
  ```
* **Response**:
  ```json
  {
    "simple": "Simple explanation content...",
    "technical": "Formulaic/mechanic content...",
    "applications": "Real-world instances...",
    "future": "Development projections..."
  }
  ```

### 2.4 Research Paper Assistant
* **URL**: `POST /api/paper-analyzer`
* **Request (Multipart Form-Data)**:
  * `file`: (PDF or TXT file binary)
* **Request (JSON alternative)**:
  ```json
  {
    "paper_text": "Pasted paper text content..."
  }
  ```
* **Response**:
  ```json
  {
    "abstract": "Summary...",
    "contributions": "Bullet point contributions...",
    "methodology": "Mathematical frameworks & details...",
    "results": "Metrics and graphs text...",
    "limitations": "Academic critiques..."
  }
  ```

### 2.5 Study Planner
* **URL**: `POST /api/study-planner`
* **Request Body**:
  ```json
  {
    "subject": "Astrophysics",
    "exam_date": "August 2026",
    "hours_available": "3"
  }
  ```
* **Response**:
  ```json
  {
    "daily": "Daily study routines...",
    "weekly": "Milestones timelines...",
    "revision": "Active recall calendars..."
  }
  ```

### 2.6 Idea Generator
* **URL**: `POST /api/idea-generator`
* **Request Body**:
  ```json
  {
    "domain": "climate",
    "type": "startup"
  }
  ```
* **Response**:
  ```json
  {
    "title": "CarbonSieve AI",
    "problem": "Unscalable direct-air capture models...",
    "solution": "Neural network optimization of porous filters...",
    "score": 92,
    "steps": "1. Lab testing...\n2. Pilot scaling...\n3. VC outreach..."
  }
  ```

---

## 3. Database Configurations

### SQLite Caching Schema
We utilize SQLite via SQLAlchemy to handle user accounts and conversational chat histories.

#### `users` Table:
* `id` (Integer, Primary Key)
* `full_name` (String, Non-Nullable)
* `email` (String, Unique, Non-Nullable)
* `password_hash` (String, Non-Nullable)
* `token` (String, Unique)
* `created_at` (DateTime)

#### `chat_history` Table:
* `id` (Integer, Primary Key)
* `user_msg` (Text, Non-Nullable)
* `ai_reply` (Text, Non-Nullable)
* `is_emergency` (Boolean, default False)
* `created_at` (DateTime)

---

## 4. Prompt Engineering & Parsing

A core architectural feature is the **Bracketed Tag Parsing** pattern. To avoid high latency and parser exceptions from JSON-schema models on slower fallbacks, the server instructs Gemini to write standard text with distinct section markers (e.g. `[SIMPLE]`).

### Python Extraction Logic:
```python
def extract_sections(text, tags):
    sections = {}
    for tag in tags:
        pattern = rf"\[{tag}\](.*?)(?=\[\w+\]|$)"
        match = re.search(pattern, text, re.DOTALL | re.IGNORECASE)
        if match:
            sections[tag.lower()] = match.group(1).strip()
        else:
            sections[tag.lower()] = None
            
    # Fallback to prevent system crash: if zero tags match, dump full output in tag #1
    if all(v is None for v in sections.values()):
        sections[tags[0].lower()] = text
        for tag in tags[1:]:
            sections[tag.lower()] = ""
    else:
        for tag in tags:
            if sections[tag.lower()] is None:
                sections[tag.lower()] = ""
                
    return sections
```
This regex extracts all contents between `[TAG]` and the next bracketed tag or end of string, making the parsing resilient.
