# AI ScienceVerse — System Architecture Diagram

This document contains the visual architecture diagram specifications for the platform.

---

## 1. Flow Diagram (Mermaid Format)

To generate the high-resolution `Architecture_Diagram.png` for your hackathon submission:
1. Copy the Mermaid code block below.
2. Paste it into the [Mermaid Live Editor](https://mermaid.live).
3. Click **Actions > Download PNG** and save it as `Architecture_Diagram.png` in this directory.

```mermaid
graph TD
    %% Nodes
    User[👤 User Input] --> Dashboard[🪐 AI ScienceVerse Dashboard Router]
    
    %% Router to Agents
    Dashboard --> ResearchAgent[🔍 Research Agent]
    Dashboard --> LearningAgent[🧠 Learning Agent]
    Dashboard --> InnovationAgent[🚀 Innovation Agent]
    Dashboard --> PlanningAgent[📅 Planning Agent]
    Dashboard --> AnalysisAgent[🔬 Analysis Agent]
    
    %% Agents to processors
    ResearchAgent --> ResAssistant[🔬 Research Assistant]
    LearningAgent --> ResAssistant
    
    AnalysisAgent --> PaperAnalyzer[📑 Paper Analyzer]
    AnalysisAgent --> NewsAnalyzer[📰 News Analyzer]
    
    PlanningAgent --> StudyPlanner[📅 Study Planner]
    
    InnovationAgent --> IdeaGen[💡 Idea Generator]
    
    %% Processors to LLM
    ResAssistant --> Gemini[✨ Gemini LLM Core]
    PaperAnalyzer --> Gemini
    NewsAnalyzer --> Gemini
    StudyPlanner --> Gemini
    IdeaGen --> Gemini
    
    %% Cache & DB
    Gemini --> Cache[(📊 Knowledge Cache SQLite/MongoDB)]
    Cache --> Output[✓ Output Synthesis Results]
    
    %% Styling
    classDef default fill:#0f172a,stroke:#334155,stroke-width:1px,color:#cbd5e1;
    classDef highlight fill:#312e81,stroke:#6366f1,stroke-width:2px,color:#e0e7ff;
    classDef success fill:#064e3b,stroke:#10b981,stroke-width:1.5px,color:#d1fae5;
    classDef core fill:#581c87,stroke:#a855f7,stroke-width:2px,color:#f3e8ff;
    
    class User highlight;
    class Dashboard highlight;
    class Gemini core;
    class Output success;
```

---

## 2. Text/ASCII Architecture Layout

```text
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
