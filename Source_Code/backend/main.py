"""
AI Medical Assistant Bot — Flask Backend
Database : SQLite via SQLAlchemy (file: medical_bot.db, auto-created on first run)
AI       : Google Gemini (google-genai >= 1.0)

Tables
  chat_history      — symptom chat logs
  emergency_alerts  — red-flag detections
  image_analyses    — image upload logs
  report_summaries  — report summarizer logs

Endpoints
  GET  /                      — health check + DB stats
  GET  /api/history           — paginated chat history
  POST /api/chat              — symptom Q&A with emergency detection
  POST /api/analyze-image     — medical image analysis (multipart/form-data)
  POST /api/summarize-report  — lab report plain-language summary
  GET  /api/quiz              — health literacy quiz questions
"""

import os
import re
import datetime
import uuid
from werkzeug.security import generate_password_hash, check_password_hash
from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from dotenv import load_dotenv
from google import genai
from google.genai import types
from pymongo import MongoClient

load_dotenv()

# ── MongoDB Setup (ScienceVerse) ──────────────────────────────────────────────
MONGODB_URI = os.environ.get("MONGODB_URI")
mongo_db = None
if MONGODB_URI:
    try:
        mongo_client = MongoClient(MONGODB_URI)
        mongo_db = mongo_client['ai-scienceverse']
        print("✅ MongoDB connected successfully!")
    except Exception as e:
        print(f"⚠ MongoDB connection failed: {e}")

# ── App & DB setup ────────────────────────────────────────────────────────────
app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": ["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:3000"]}}, supports_credentials=False)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH  = os.path.join(BASE_DIR, "medical_bot.db")

app.config["SQLALCHEMY_DATABASE_URI"]        = f"sqlite:///{DB_PATH}"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

db = SQLAlchemy(app)

# ── SQLAlchemy Models (tables) ────────────────────────────────────────────────

class User(db.Model):
    __tablename__ = "users"
    id            = db.Column(db.Integer, primary_key=True)
    full_name     = db.Column(db.String(150), nullable=False)
    email         = db.Column(db.String(150), unique=True, nullable=False)
    dob           = db.Column(db.String(20), nullable=True)
    gender        = db.Column(db.String(20), nullable=True)
    blood_type    = db.Column(db.String(10), nullable=True)
    allergies     = db.Column(db.String(255), nullable=True)
    password_hash = db.Column(db.String(255), nullable=False)
    token         = db.Column(db.String(100), unique=True, nullable=True)
    created_at    = db.Column(db.DateTime, default=datetime.datetime.utcnow)

class ChatHistory(db.Model):
    __tablename__ = "chat_history"
    id           = db.Column(db.Integer,  primary_key=True)
    user_msg     = db.Column(db.Text,     nullable=False)
    ai_reply     = db.Column(db.Text,     nullable=False)
    is_emergency = db.Column(db.Boolean,  default=False)
    created_at   = db.Column(db.DateTime, default=datetime.datetime.utcnow)

class EmergencyAlert(db.Model):
    __tablename__ = "emergency_alerts"
    id         = db.Column(db.Integer,  primary_key=True)
    user_msg   = db.Column(db.Text,     nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.datetime.utcnow)

class ImageAnalysis(db.Model):
    __tablename__ = "image_analyses"
    id         = db.Column(db.Integer,  primary_key=True)
    filename   = db.Column(db.String(255))
    mime_type  = db.Column(db.String(100))
    ai_result  = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.datetime.utcnow)

class ReportSummary(db.Model):
    __tablename__ = "report_summaries"
    id          = db.Column(db.Integer,  primary_key=True)
    char_count  = db.Column(db.Integer)
    ai_summary  = db.Column(db.Text)
    created_at  = db.Column(db.DateTime, default=datetime.datetime.utcnow)

# Create all tables on startup
with app.app_context():
    db.create_all()
    print("✨ Started successfully.")

# ── Auth Endpoints ────────────────────────────────────────────────────────────

@app.route("/api/auth/register", methods=["POST"])
def register():
    data = request.get_json(force=True, silent=True)
    if not data or not data.get("email") or not data.get("password") or not data.get("full_name"):
        return jsonify({"error": "Full Name, Email, and password required"}), 400
        
    email = data["email"].strip().lower()
    full_name = data["full_name"].strip()
    password = data["password"].strip()
    dob = data.get("dob", "").strip()
    gender = data.get("gender", "").strip()
    blood_type = data.get("blood_type", "").strip()
    allergies = data.get("allergies", "").strip()
    
    if User.query.filter_by(email=email).first():
        return jsonify({"error": "Email is already registered"}), 400
        
    pw_hash = generate_password_hash(password)
    user_token = str(uuid.uuid4())
    
    new_user = User(
        full_name=full_name, email=email, dob=dob, 
        gender=gender, blood_type=blood_type, allergies=allergies,
        password_hash=pw_hash, token=user_token
    )
    db.session.add(new_user)
    db.session.commit()
    
    return jsonify({"token": user_token, "name": full_name, "email": email}), 201

@app.route("/api/auth/login", methods=["POST"])
def login():
    data = request.get_json(force=True, silent=True)
    if not data or not data.get("email") or not data.get("password"):
        return jsonify({"error": "Email and password required"}), 400
        
    email = data["email"].strip().lower()
    password = data["password"].strip()
    
    user = User.query.filter_by(email=email).first()
    if not user or not check_password_hash(user.password_hash, password):
        return jsonify({"error": "Invalid email or password"}), 401
        
    user.token = str(uuid.uuid4())
    db.session.commit()
    
    return jsonify({"token": user.token, "name": user.full_name, "email": user.email}), 200

# ── API Endpoints ──────────────────────────────────────────────────────────────
PORT       = int(os.environ.get("PORT", 5000))
GEMINI_KEY = os.environ.get("GEMINI_API_KEY", "").strip()

gemini_client = None
gemini_ready  = False
MODEL_PRIMARY   = "gemini-flash-lite-latest"
MODEL_FALLBACKS = ["gemini-3.1-flash-lite", "gemini-2.5-flash-lite", "gemini-3.1-flash-lite-preview", "gemini-2.5-flash"]

if GEMINI_KEY:
    try:
        gemini_client = genai.Client(api_key=GEMINI_KEY)
        gemini_ready  = True
        print(f"✅ Gemini ready — primary model: {MODEL_PRIMARY}")
    except Exception as exc:
        print(f"⚠  Gemini init failed: {exc}")
else:
    print("⚠  GEMINI_API_KEY not set — fallback responses will be used")

# ── Shared constants ──────────────────────────────────────────────────────────
DISCLAIMER = (
    "\n\n---\n"
    "⚠️ *This response is for educational purposes only and does not constitute "
    "medical advice. Always consult a licensed healthcare professional for "
    "diagnosis and treatment.*"
)

RED_FLAGS = [
    "chest pain", "heart attack", "can't breathe", "cannot breathe",
    "difficulty breathing", "not breathing", "cardiac arrest",
    "stroke", "unconscious", "unresponsive", "collapsed",
    "severe bleeding", "overdose", "suicide", "poisoning",
    "anaphylaxis", "seizure", "paralysis", "sudden blindness",
    "coughing blood", "vomiting blood",
]

# ── Helpers ───────────────────────────────────────────────────────────────────

def has_red_flag(text: str) -> bool:
    t = text.lower()
    return any(kw in t for kw in RED_FLAGS)

def gemini_text(prompt: str) -> str:
    """Call Gemini for text, falling back through models on quota/overload."""
    for model in [MODEL_PRIMARY] + MODEL_FALLBACKS:
        try:
            r = gemini_client.models.generate_content(
                model=model,
                contents=prompt,
                config=types.GenerateContentConfig(
                    temperature=0.4,
                    max_output_tokens=1024,
                ),
            )
            return r.text
        except Exception as exc:
            err = str(exc)
            if any(x in err for x in ("RESOURCE_EXHAUSTED", "429", "503", "UNAVAILABLE")):
                print(f"⚠  {model} unavailable, trying next model…")
                continue
            raise
    raise Exception("All Gemini models are currently unavailable. Please try again shortly.")

def gemini_vision(prompt: str, image_bytes: bytes, mime_type: str) -> str:
    """Call Gemini Vision, falling back through models on quota/overload."""
    for model in [MODEL_PRIMARY] + MODEL_FALLBACKS:
        try:
            r = gemini_client.models.generate_content(
                model=model,
                contents=[
                    types.Part.from_bytes(data=image_bytes, mime_type=mime_type),
                    prompt,
                ],
                config=types.GenerateContentConfig(
                    temperature=0.3,
                    max_output_tokens=768,
                ),
            )
            return r.text
        except Exception as exc:
            err = str(exc)
            if any(x in err for x in ("RESOURCE_EXHAUSTED", "429", "503", "UNAVAILABLE")):
                print(f"⚠  Vision {model} unavailable, trying next…")
                continue
            raise
def extract_sections(text, tags):
    """Helper to parse a text block and extract section contents based on bracketed tags (e.g. [SIMPLE])."""
    sections = {}
    for tag in tags:
        pattern = rf"\[{tag}\](.*?)(?=\[\w+\]|$)"
        match = re.search(pattern, text, re.DOTALL | re.IGNORECASE)
        if match:
            sections[tag.lower()] = match.group(1).strip()
        else:
            sections[tag.lower()] = None
            
    # If all tags failed to match, put everything in the first tag
    if all(v is None for v in sections.values()):
        sections[tags[0].lower()] = text
        for tag in tags[1:]:
            sections[tag.lower()] = ""
    else:
        # Fill any missing tags with empty strings
        for tag in tags:
            if sections[tag.lower()] is None:
                sections[tag.lower()] = ""
                
    return sections

def gemini_file(prompt: str, file_bytes: bytes, mime_type: str) -> str:
    """Call Gemini with a file part (like a PDF), falling back through models on quota/overload."""
    for model in [MODEL_PRIMARY] + MODEL_FALLBACKS:
        try:
            r = gemini_client.models.generate_content(
                model=model,
                contents=[
                    types.Part.from_bytes(data=file_bytes, mime_type=mime_type),
                    prompt,
                ],
                config=types.GenerateContentConfig(
                    temperature=0.3,
                    max_output_tokens=2048,
                ),
            )
            return r.text
        except Exception as exc:
            err = str(exc)
            if any(x in err for x in ("RESOURCE_EXHAUSTED", "429", "503", "UNAVAILABLE")):
                print(f"⚠  File {model} unavailable, trying next…")
                continue
            raise
    raise Exception("All Gemini models are currently unavailable. Please try again shortly.")

def handle_gemini_error(exc: Exception):
    """Return a JSON response for known Gemini error types."""
    err = str(exc)
    if "API_KEY_INVALID" in err or "API key not valid" in err:
        return jsonify({"error": "⚠️ Invalid Gemini API key. Update GEMINI_API_KEY in your .env file.\nGet a key at: https://aistudio.google.com/app/apikey"}), 401
    if "RESOURCE_EXHAUSTED" in err or "429" in err:
        return jsonify({"error": "⚠️ Gemini API quota exceeded. Please wait a few minutes and try again."}), 429
    if "unavailable" in err.lower():
        return jsonify({"error": "⚠️ Gemini models are temporarily overloaded. Please try again in a moment."}), 503
    return jsonify({"error": f"AI error: {err}"}), 502

# ── Routes ────────────────────────────────────────────────────────────────────

SCIENCE_FOOTER = (
    "\n\n---\n"
    "🚀 *Generated by AI ScienceVerse agent network. For learning and research purposes.*"
)

@app.route("/", methods=["GET"])
def health_check():
    stats = {
        "chats":      ChatHistory.query.count(),
        "users":      User.query.count(),
    }
    return jsonify({
        "status":        "ok",
        "service":       "AI ScienceVerse Backend",
        "model":         MODEL_PRIMARY,
        "gemini_ready":  gemini_ready,
        "db":            "sqlite",
        "db_path":       DB_PATH,
        "db_stats":      stats,
    })


@app.route("/api/history", methods=["GET"])
def get_history():
    """Paginated chat history from SQLite."""
    page     = request.args.get("page",  1,   type=int)
    per_page = request.args.get("limit", 20,  type=int)
    per_page = min(per_page, 100)   # cap at 100

    rows = (ChatHistory.query
            .order_by(ChatHistory.created_at.desc())
            .paginate(page=page, per_page=per_page, error_out=False))

    return jsonify({
        "total": rows.total,
        "page":  rows.page,
        "pages": rows.pages,
        "items": [
            {
                "id":           r.id,
                "user_msg":     r.user_msg,
                "ai_reply":     r.ai_reply,
                "is_emergency": r.is_emergency,
                "created_at":   r.created_at.isoformat(),
            }
            for r in rows.items
        ],
    })


@app.route("/api/chat", methods=["POST"])
def multi_agent_chat():
    data = request.get_json(force=True, silent=True)
    if not data or "message" not in data:
        return jsonify({"error": "No message provided"}), 400

    user_msg = str(data["message"]).strip()
    if not user_msg:
        return jsonify({"error": "Empty message"}), 400

    agent_type = str(data.get("agent", "research")).lower().strip()
    cooperative = bool(data.get("cooperative", False))

    user_msg_clean = user_msg.lower().strip()

    # Try exact match from FAQ DB first (only for non-cooperative)
    if not cooperative and mongo_db is not None:
        try:
            faq_match = mongo_db.questions.find_one({"text": {"$regex": f"^{user_msg_clean}$", "$options": "i"}})
            if faq_match:
                reply = faq_match["feedback"] + "\n\n*(Retrieved from Knowledge Base DB)*"
                db.session.add(ChatHistory(user_msg=user_msg, ai_reply=reply, is_emergency=False))
                db.session.commit()
                return jsonify({"response": reply})
        except Exception:
            pass

    if gemini_client:
        try:
            if cooperative:
                prompt = (
                    "You are representing a collaborative team of AI ScienceVerse Agents: the Research Agent, the Learning Agent, and the Innovation Agent.\n"
                    f"The user is asking: \"{user_msg}\"\n\n"
                    "Please provide a collaborative response where each agent contributes sequentially from their distinct perspective.\n"
                    "Format the output exactly as:\n"
                    "### 🔍 Research Agent\n"
                    "[Synthesized scientific facts and summary of the concept]\n\n"
                    "### 🧠 Learning Agent\n"
                    "[Simple explanation, analogy, or conceptual breakdown for a beginner]\n\n"
                    "### 🚀 Innovation Agent\n"
                    "[A startup idea, patent concept, or futuristic research project inspired by this concept]"
                )
            else:
                # Persona definitions
                personas = {
                    "research": (
                        "You are the AI ScienceVerse Research Agent.\n"
                        "Your job is to search, synthesize, and summarize scientific information.\n"
                        "Provide deep, factual, and well-structured, evidence-based answers with possible academic directions."
                    ),
                    "learning": (
                        "You are the AI ScienceVerse Learning Agent.\n"
                        "Your job is to explain complex scientific concepts simply and intuitively.\n"
                        "Use creative analogies, breakdowns, and beginner-friendly formatting to make learning accessible."
                    ),
                    "innovation": (
                        "You are the AI ScienceVerse Innovation Agent.\n"
                        "Your job is to brainstorm and generate ideas, patent concepts, startup proposals, and research hypotheses.\n"
                        "Be creative, forward-thinking, and describe implementation feasibility."
                    ),
                    "planning": (
                        "You are the AI ScienceVerse Planning Agent.\n"
                        "Your job is to create study plans, schedules, and learning roadmaps.\n"
                        "Help students structure their learning journey with timelines and target milestones."
                    ),
                    "analysis": (
                        "You are the AI ScienceVerse Analysis Agent.\n"
                        "Your job is to critique and analyze scientific papers, news, and methodology.\n"
                        "Evaluate validity, empirical findings, and limitations in a balanced academic tone."
                    )
                }
                system_instruction = personas.get(agent_type, personas["research"])
                prompt = (
                    f"{system_instruction}\n\n"
                    f"User: {user_msg}"
                )

            reply = gemini_text(prompt) + SCIENCE_FOOTER
            db.session.add(ChatHistory(user_msg=user_msg, ai_reply=reply, is_emergency=False))
            db.session.commit()
            return jsonify({"response": reply})
        except Exception as exc:
            return handle_gemini_error(exc)

    return jsonify({"response": "Fallback: AI ScienceVerse platform offline. Please check GEMINI_API_KEY in .env."})


@app.route("/api/research", methods=["POST"])
def research_assistant():
    data = request.get_json(force=True, silent=True)
    if not data or not data.get("message"):
        return jsonify({"error": "Concept description is required."}), 400

    concept = str(data["message"]).strip()
    level = str(data.get("level", "intermediate")).strip().lower()

    if gemini_client:
        try:
            prompt = (
                f"You are an expert scientific communicator. Analyze the concept of \"{concept}\" and explain it for a {level} level reader.\n"
                "You must format your output into six distinct sections.\n"
                "Use the exact tags [SUMMARY], [FINDINGS], [SIMPLE], [TECHNICAL], [APPLICATIONS], and [FUTURE] to separate the sections.\n\n"
                "[SUMMARY]\n"
                "Provide a concise research summary of this scientific concept (3-5 sentences).\n\n"
                "[FINDINGS]\n"
                "Provide bullet points of the key findings, discoveries, or established facts regarding this concept.\n\n"
                "[SIMPLE]\n"
                "Provide a simple, clear explanation suitable for a beginner, using intuitive analogies.\n\n"
                "[TECHNICAL]\n"
                "Provide a technically detailed explanation. Include details suitable for an academic context, such as mechanisms, key equations, or theoretical principles.\n\n"
                "[APPLICATIONS]\n"
                "Describe 2-3 current, concrete real-world applications of this concept.\n\n"
                "[FUTURE]\n"
                "Discuss the future scope, potential breakthroughs, and open questions in the next decade."
            )
            result_text = gemini_text(prompt)
            sections = extract_sections(result_text, ["SUMMARY", "FINDINGS", "SIMPLE", "TECHNICAL", "APPLICATIONS", "FUTURE"])
            return jsonify(sections)
        except Exception as exc:
            return handle_gemini_error(exc)
            
    return jsonify({"error": "Gemini client offline."}), 503


@app.route("/api/news-analyzer", methods=["POST"])
def news_analyzer():
    data = request.get_json(force=True, silent=True)
    if not data or not data.get("news_text"):
        return jsonify({"error": "News content text is required."}), 400

    news_text = str(data["news_text"]).strip()

    if gemini_client:
        try:
            prompt = (
                "Analyze the following science news article. Extract and format the analysis into five sections, using the tags [HEADLINE], [SUMMARY], [TECHNOLOGIES], [IMPACT], and [PREDICTIONS].\n\n"
                "[HEADLINE]\n"
                "A compelling, professional headline.\n\n"
                "[SUMMARY]\n"
                "A concise executive summary of the news (3-5 sentences).\n\n"
                "[TECHNOLOGIES]\n"
                "Bullet points of key technologies, scientific methods, or innovations mentioned or underlying the news.\n\n"
                "[IMPACT]\n"
                "A paragraph detailing the short-term and long-term impact of this discovery/development on society, industry, or the planet.\n\n"
                "[PREDICTIONS]\n"
                "2-3 future predictions or timelines based on this news.\n\n"
                f"Article content:\n{news_text}"
            )
            result_text = gemini_text(prompt)
            sections = extract_sections(result_text, ["HEADLINE", "SUMMARY", "TECHNOLOGIES", "IMPACT", "PREDICTIONS"])
            return jsonify(sections)
        except Exception as exc:
            return handle_gemini_error(exc)

    return jsonify({"error": "Gemini client offline."}), 503


@app.route("/api/paper-analyzer", methods=["POST"])
def paper_analyzer():
    # Can receive a PDF file or text
    paper_text = ""
    file_bytes = None
    mime_type = None

    if "file" in request.files:
        uploaded_file = request.files["file"]
        file_bytes = uploaded_file.read()
        mime_type = uploaded_file.content_type or "application/pdf"
    else:
        data = request.get_json(force=True, silent=True)
        if data and data.get("paper_text"):
            paper_text = str(data["paper_text"]).strip()

    if not file_bytes and not paper_text:
        return jsonify({"error": "Either file upload or paper_text is required."}), 400

    if gemini_client:
        try:
            prompt = (
                "Analyze the research paper provided. Extract and format the analysis into five sections, using the tags [ABSTRACT], [CONTRIBUTIONS], [METHODOLOGY], [RESULTS], and [LIMITATIONS].\n\n"
                "[ABSTRACT]\n"
                "A 3-4 sentence plain-language abstract summary of the paper.\n\n"
                "[CONTRIBUTIONS]\n"
                "Bullet points listing the primary scientific contributions and novelty of the research.\n\n"
                "[METHODOLOGY]\n"
                "A summary of the methodology, experiments, or mathematical frameworks used by the researchers.\n\n"
                "[RESULTS]\n"
                "A summary of the core results, performance metrics, or empirical findings.\n\n"
                "[LIMITATIONS]\n"
                "A critique of the limitations, potential biases, or gaps identified in the research."
            )
            if file_bytes:
                result_text = gemini_file(prompt, file_bytes, mime_type)
            else:
                full_prompt = f"{prompt}\n\nPaper Content:\n{paper_text}"
                result_text = gemini_text(full_prompt)

            sections = extract_sections(result_text, ["ABSTRACT", "CONTRIBUTIONS", "METHODOLOGY", "RESULTS", "LIMITATIONS"])
            return jsonify(sections)
        except Exception as exc:
            return handle_gemini_error(exc)

    return jsonify({"error": "Gemini client offline."}), 503


@app.route("/api/study-planner", methods=["POST"])
def study_planner():
    data = request.get_json(force=True, silent=True)
    if not data or not data.get("subject"):
        return jsonify({"error": "Subject is required."}), 400

    subject = str(data["subject"]).strip()
    exam_date = str(data.get("exam_date", "next month")).strip()
    hours_available = str(data.get("hours_available", "2")).strip()

    if gemini_client:
        try:
            prompt = (
                f"Generate a highly structured study plan for a student learning \"{subject}\".\n"
                f"The target exam or completion date is {exam_date}.\n"
                f"The student has {hours_available} hours available to study per session/day.\n\n"
                "Format the output into three sections using the tags [DAILY], [WEEKLY], and [REVISION].\n\n"
                "[DAILY]\n"
                "A daily study routine guideline (e.g. subject sessions, practice methods, flashcard reviews).\n\n"
                "[WEEKLY]\n"
                "A chronological weekly schedule of milestones and topics to cover from now until the target date.\n\n"
                "[REVISION]\n"
                "A detailed revision schedule, test-taking strategies, and active recall practices for the final days before the target date."
            )
            result_text = gemini_text(prompt)
            sections = extract_sections(result_text, ["DAILY", "WEEKLY", "REVISION"])
            return jsonify(sections)
        except Exception as exc:
            return handle_gemini_error(exc)

    return jsonify({"error": "Gemini client offline."}), 503


@app.route("/api/idea-generator", methods=["POST"])
def idea_generator():
    data = request.get_json(force=True, silent=True)
    if not data or not data.get("domain"):
        return jsonify({"error": "Domain is required."}), 400

    domain = str(data["domain"]).strip()
    idea_type = str(data.get("type", "startup")).strip().lower()

    if gemini_client:
        try:
            prompt = (
                f"Generate a breakthrough innovative scientific/technological idea in the domain of \"{domain}\".\n"
                f"The category of the idea should be: \"{idea_type}\" (e.g., startup, patent, or research idea).\n\n"
                "Format the output into five sections using the tags [TITLE], [PROBLEM], [SOLUTION], [SCORE], and [STEPS].\n\n"
                "[TITLE]\n"
                "A catchy, professional title for the invention, startup, or research project.\n\n"
                "[PROBLEM]\n"
                "A clear statement of the specific problem being addressed, including societal, environmental, or economic relevance.\n\n"
                "[SOLUTION]\n"
                "A detailed description of the technology-driven solution, explaining how it works and why it is innovative.\n\n"
                "[SCORE]\n"
                "Give a single numeric value between 1 and 100 representing the Innovation Score. Do not include any text, just the number (e.g., 87).\n\n"
                "[STEPS]\n"
                "Numbered steps outlining the implementation plan, from prototyping to deployment or publication."
            )
            result_text = gemini_text(prompt)
            sections = extract_sections(result_text, ["TITLE", "PROBLEM", "SOLUTION", "SCORE", "STEPS"])
            
            # Make sure score is an integer
            score_text = sections.get("score", "75")
            try:
                score_val = int(re.sub(r"\D", "", score_text))
            except ValueError:
                score_val = 75
            sections["score"] = score_val
            
            return jsonify(sections)
        except Exception as exc:
            return handle_gemini_error(exc)

    return jsonify({"error": "Gemini client offline."}), 503


@app.route("/api/faq/save", methods=["POST"])
def save_faq():
    """Save a chat question and answer directly into the MongoDB FAQ database."""
    data = request.get_json(force=True, silent=True)
    if not data or not data.get("question") or not data.get("answer"):
        return jsonify({"error": "Missing question or answer."}), 400
    
    if mongo_db is not None:
        try:
            new_faq = {
                "id": f"chat-{int(datetime.datetime.utcnow().timestamp())}",
                "category": "Community Q&A",
                "text": str(data["question"]).strip(),
                "feedback": str(data["answer"]).strip()
            }
            mongo_db.questions.insert_one(new_faq)
            return jsonify({"status": "success", "message": "Saved to FAQ DB!"})
        except Exception as e:
            return jsonify({"error": f"Failed to save to DB: {e}"}), 500
    
    return jsonify({"error": "MongoDB not connected."}), 500


@app.route("/api/quiz", methods=["GET"])
def get_quiz():
    # Try fetching from MongoDB first
    if mongo_db is not None:
        try:
            questions = list(mongo_db.questions.find({}, {"_id": 0}))
            if questions:
                return jsonify({"questions": questions})
        except Exception as e:
            print(f"MongoDB fetch error: {e}")

    # Fallback to hardcoded list of scientific literacy questions if DB fails or is empty
    return jsonify({
        "questions": [
            {
                "id": 1, "category": "Physics",
                "text": "What is the speed of light in a vacuum?",
                "options": ["300,000 km/s", "150,000 km/s", "1,000,000 km/s", "299,792 km/s"],
                "answer": "299,792 km/s",
                "feedback": "Correct! The speed of light in a vacuum is exactly 299,792,458 m/s (approx. 300,000 km/s)."
            },
            {
                "id": 2, "category": "Astronomy",
                "text": "Which planet in our solar system is known for its prominent rings?",
                "options": ["Jupiter", "Saturn", "Neptune", "Uranus"],
                "answer": "Saturn",
                "feedback": "Correct! Saturn has the most extensive and visible ring system, composed mostly of ice particles and rocky debris."
            },
            {
                "id": 3, "category": "Biology",
                "text": "What is the primary function of ribosomes in a cell?",
                "options": ["Energy production", "Protein synthesis", "DNA replication", "Waste disposal"],
                "answer": "Protein synthesis",
                "feedback": "Correct! Ribosomes translate messenger RNA (mRNA) into polypeptide chains to synthesize proteins."
            },
            {
                "id": 4, "category": "Chemistry",
                "text": "What is the pH level of pure water at room temperature?",
                "options": ["5", "7", "9", "14"],
                "answer": "7",
                "feedback": "Correct! Pure water is neutral, with a pH of exactly 7."
            },
            {
                "id": 5, "category": "Computer Science",
                "text": "Which paradigm focuses on declaring 'what' should be done rather than 'how'?",
                "options": ["Imperative", "Declarative", "Procedural", "Object-Oriented"],
                "answer": "Declarative",
                "feedback": "Correct! Declarative programming (like SQL or HTML) specifies the desired result without detailing step-by-step control flow."
            }
        ]
    })


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=PORT, debug=True)
