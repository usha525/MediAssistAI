import os
from pymongo import MongoClient

# Parse .env manually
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

client = MongoClient(MONGODB_URI)
db = client['ai-scienceverse']
collection = db['questions']
collection.delete_many({})

questions = [
    {
        "id": 1, "category": "Anatomy",
        "text": "Which organ filters waste from the blood and produces urine?",
        "options": ["Liver", "Kidney", "Pancreas", "Spleen"],
        "answer": "Kidney",
        "feedback": "Correct! The kidneys filter ~200 L of blood per day, removing waste as urine."
    },
    {
        "id": 2, "category": "Diabetes",
        "text": "A fasting blood glucose of 126 mg/dL or higher on two tests indicates:",
        "options": ["Normal", "Prediabetes", "Type 2 Diabetes", "Hypoglycemia"],
        "answer": "Type 2 Diabetes",
        "feedback": "Exactly! Per ADA guidelines, fasting glucose >= 126 mg/dL on two occasions confirms diabetes."
    },
    {
        "id": 3, "category": "Cardiology",
        "text": "What is the normal adult resting heart rate?",
        "options": ["40-59 bpm", "60-100 bpm", "101-120 bpm", "120-160 bpm"],
        "answer": "60-100 bpm",
        "feedback": "Spot on! 60-100 bpm is normal. Well-trained athletes may have resting rates in the 40s."
    },
    {
        "id": 4, "category": "First Aid",
        "text": "What is the immediate first-aid response for a severe burn?",
        "options": ["Apply ice", "Apply butter", "Run cool water over it", "Wrap tightly in a dry blanket"],
        "answer": "Run cool water over it",
        "feedback": "Correct! Run cool (not ice cold) water over the burn for 10-20 minutes to cool the tissue."
    },
    {
        "id": 5, "category": "Vital Signs",
        "text": "What is considered a normal, healthy blood pressure reading for adults?",
        "options": ["140/90 mmHg", "120/80 mmHg or lower", "160/100 mmHg", "90/60 mmHg exactly"],
        "answer": "120/80 mmHg or lower",
        "feedback": "Right! A reading of less than 120/80 mmHg is considered normal blood pressure."
    },
    {
        "id": 6, "category": "Infectious Disease",
        "text": "Antibiotics are effective against which type of pathogen?",
        "options": ["Viruses", "Fungi", "Bacteria", "Prions"],
        "answer": "Bacteria",
        "feedback": "Correct! Antibiotics specifically target bacterial infections, not viral infections like the flu."
    },
    {
        "id": 7, "category": "Neurology",
        "text": "What does the acronym 'FAST' stand for in stroke recognition?",
        "options": ["Face, Arms, Speech, Time", "Fever, Ache, Shivers, Temperature", "Fast, Accurate, Swift, Timely", "Faint, Alert, Stable, Treated"],
        "answer": "Face, Arms, Speech, Time",
        "feedback": "Excellent! Face drooping, Arm weakness, Speech difficulty, Time to call 911."
    },
    {
        "id": 8, "category": "Pulmonology",
        "text": "Asthma primarily affects which part of the respiratory system?",
        "options": ["Alveoli", "Trachea", "Bronchi and bronchioles", "Diaphragm"],
        "answer": "Bronchi and bronchioles",
        "feedback": "Correct! Asthma causes inflammation and narrowing of the bronchi and bronchioles."
    },
    {
        "id": 9, "category": "Nutrition",
        "text": "Which vitamin is crucial for blood clotting?",
        "options": ["Vitamin A", "Vitamin C", "Vitamin D", "Vitamin K"],
        "answer": "Vitamin K",
        "feedback": "Right! Vitamin K plays a key role in helping the blood clot, preventing excessive bleeding."
    },
    {
        "id": 10, "category": "Immunology",
        "text": "What cells are the primary target of the HIV virus?",
        "options": ["Red blood cells", "CD4 T cells (White blood cells)", "Platelets", "Nerve cells"],
        "answer": "CD4 T cells (White blood cells)",
        "feedback": "Correct! HIV specifically infects and destroys CD4 T cells, weakening the immune system."
    }
]

res = collection.insert_many(questions)
print(f"Successfully inserted {len(res.inserted_ids)} Medical FAQ questions!")
