import os
from dotenv import load_dotenv
from pymongo import MongoClient

# Load environment variables
dotenv_path = os.path.join(os.path.dirname(__file__), ".env")
load_dotenv(dotenv_path)

MONGODB_URI = os.environ.get("MONGODB_URI")

if not MONGODB_URI:
    print("Error: MONGODB_URI not found in .env file.")
    exit(1)

def seed_database():
    try:
        print("Connecting to MongoDB...")
        client = MongoClient(MONGODB_URI)
        db = client['ai-scienceverse']
        collection = db['questions']
        
        # Clear existing questions to avoid duplicates on re-runs
        collection.delete_many({})
        print("Cleared existing questions.")

        # High-quality Science FAQ questions
        questions = [
            {
                "id": 1,
                "category": "Quantum Physics",
                "text": "What is the phenomenon where two particles remain connected and instantaneously affect each other regardless of distance?",
                "options": ["Quantum Superposition", "Quantum Entanglement", "Quantum Tunneling", "Quantum Decoherence"],
                "answer": "Quantum Entanglement",
                "feedback": "Correct! Quantum entanglement is a physical phenomenon that occurs when a pair or group of particles are generated, interact, or share spatial proximity in a way such that the quantum state of each particle cannot be described independently of the state of the others."
            },
            {
                "id": 2,
                "category": "Genetics",
                "text": "What does the 'CRISPR' technology primarily do in biotechnology?",
                "options": ["Protein Synthesis", "Gene Editing", "Cellular Respiration", "DNA Sequencing"],
                "answer": "Gene Editing",
                "feedback": "Exactly! CRISPR (Clustered Regularly Interspaced Short Palindromic Repeats) is a technology that research scientists use to selectively modify the DNA of living organisms."
            },
            {
                "id": 3,
                "category": "Astrophysics",
                "text": "What is the boundary surrounding a black hole beyond which no light or radiation can escape?",
                "options": ["Singularity", "Accretion Disk", "Event Horizon", "Schwarzschild Radius"],
                "answer": "Event Horizon",
                "feedback": "Spot on! The Event Horizon is the defining boundary of a black hole where the escape velocity exceeds the speed of light."
            },
            {
                "id": 4,
                "category": "Chemistry",
                "text": "Which chemical bond is formed by the sharing of electron pairs between atoms?",
                "options": ["Ionic Bond", "Covalent Bond", "Hydrogen Bond", "Metallic Bond"],
                "answer": "Covalent Bond",
                "feedback": "Correct! A covalent bond is a chemical bond that involves the sharing of electron pairs between atoms. These electron pairs are known as shared pairs or bonding pairs."
            },
            {
                "id": 5,
                "category": "Computer Science",
                "text": "In Machine Learning, what type of neural network is primarily used for computer vision tasks?",
                "options": ["Recurrent Neural Network (RNN)", "Convolutional Neural Network (CNN)", "Transformer Network", "Generative Adversarial Network (GAN)"],
                "answer": "Convolutional Neural Network (CNN)",
                "feedback": "Right! Convolutional Neural Networks (CNNs) are specialized for processing structured grid data like images by using convolutional layers."
            },
            {
                "id": 6,
                "category": "Climate Science",
                "text": "Which greenhouse gas is primarily released by livestock agriculture and landfills, and is much more potent than CO2 short-term?",
                "options": ["Nitrous Oxide", "Methane", "Water Vapor", "Ozone"],
                "answer": "Methane",
                "feedback": "Correct! Methane (CH4) is a powerful greenhouse gas with a global warming potential over 80 times that of carbon dioxide over a 20-year period."
            },
            {
                "id": 7,
                "category": "Thermodynamics",
                "text": "Which law of thermodynamics states that the entropy of an isolated system always increases over time?",
                "options": ["Zeroth Law", "First Law", "Second Law", "Third Law"],
                "answer": "Second Law",
                "feedback": "Excellent! The Second Law of Thermodynamics states that the total entropy of an isolated system can never decrease over time; it can only remain constant or increase."
            },
            {
                "id": 8,
                "category": "Geology",
                "text": "What geological theory explains the movement of Earth's lithospheric plates?",
                "options": ["Continental Drift", "Plate Tectonics", "Seafloor Spreading", "Volcanism"],
                "answer": "Plate Tectonics",
                "feedback": "Correct! Plate tectonics is the widely accepted scientific theory that Earth's outer shell is divided into several plates that glide over the mantle."
            },
            {
                "id": 9,
                "category": "Mathematics",
                "text": "Which mathematical sequence starts with 0 and 1, and each subsequent number is the sum of the previous two?",
                "options": ["Prime Sequence", "Fibonacci Sequence", "Arithmetic Progression", "Geometric Progression"],
                "answer": "Fibonacci Sequence",
                "feedback": "Right! The Fibonacci Sequence is defined by F(n) = F(n-1) + F(n-2), starting with 0 and 1."
            },
            {
                "id": 10,
                "category": "AI",
                "text": "What is the core mechanism in Transformer models that allows them to weigh the importance of different words in a sentence?",
                "options": ["Backpropagation", "Gradient Descent", "Self-Attention", "Activation Functions"],
                "answer": "Self-Attention",
                "feedback": "Correct! Self-attention (or scaled dot-product attention) allows the model to capture dependencies between words regardless of their distance in the text."
            }
        ]

        result = collection.insert_many(questions)
        print(f"Successfully seeded {len(result.inserted_ids)} questions into the database!")

    except Exception as e:
        print(f"An error occurred while seeding the database: {e}")

if __name__ == "__main__":
    seed_database()
