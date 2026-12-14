import os
from pymongo import MongoClient

env_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".env")
env_vars = {}
with open(env_path, 'r', encoding='utf-8', errors='ignore') as f:
    for line in f:
        if '=' in line:
            k, v = line.strip().split('=', 1)
            env_vars[k.strip()] = v.strip()

MONGODB_URI = env_vars.get("MONGODB_URI")
if not MONGODB_URI:
    print("Error parsing MONGODB_URI")
    exit(1)

try:
    client = MongoClient(MONGODB_URI, serverSelectionTimeoutMS=5000)
    db = client['ai-scienceverse']
    collection = db['questions']

    mini_questions = [
        {
            "id": "mini-1", "category": "Quick Facts",
            "text": "What is a normal body temperature?",
            "feedback": "A normal body temperature is typically around 98.6°F (37°C), but it can normally range from 97°F (36.1°C) to 99°F (37.2°C)."
        },
        {
            "id": "mini-2", "category": "Quick Facts",
            "text": "How much water should I drink daily?",
            "feedback": "A general guideline is 8 glasses (64 ounces) a day, but individual needs vary based on age, weight, and activity level."
        },
        {
            "id": "mini-3", "category": "Quick Facts",
            "text": "What are the common symptoms of dehydration?",
            "feedback": "Common symptoms include excessive thirst, dry mouth, dark-colored urine, fatigue, and dizziness."
        },
        {
            "id": "mini-4", "category": "Quick Facts",
            "text": "What is the 20-20-20 rule for eye strain?",
            "feedback": "To prevent digital eye strain, every 20 minutes, look at something 20 feet away for 20 seconds."
        },
        {
            "id": "mini-5", "category": "Quick Facts",
            "text": "How often should adults get a physical exam?",
            "feedback": "Healthy adults in their 20s or 30s should generally have a physical exam every 2-3 years, and annually after age 50."
        }
    ]

    res = collection.insert_many(mini_questions)
    print(f"Successfully inserted {len(res.inserted_ids)} mini questions into the MongoDB database!")
except Exception as e:
    print(f"MongoDB Error: {e}")
