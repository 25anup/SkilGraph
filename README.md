# SkillGraph

SkillGraph is a graph-based job and skill recommendation system designed to help candidates explore jobs based on their skills and understand which skills they are missing for a particular role. It is built as a complete, production-ready full-stack application backed by **CognoDB Cloud** (utilizing the openCypher query language over Bolt, accessed using the official Neo4j JavaScript driver).

---

## 1. Overview
SkillGraph solves the complex problem of talent acquisition and skill-alignment. Traditional relational search models matching candidates to jobs often rely on simple direct keyword matches (e.g., "Python"). SkillGraph uses a graph representation of the relationship network between candidates, skills, technology stacks, companies, and jobs to:
- Evaluate candidate fit percentages dynamically.
- Uncover skill gap overlaps.
- Traverse the graph to suggest adjacent or related skills (e.g., advising a candidate who knows `Selenium` that learning `Playwright` makes them eligible for automated testing roles).
- Display professional co-worker referral networks.

---

## 2. Problem Statement
In recruiting, looking at skills as isolated tags creates a rigid keyword matching problem:
- **Keyword limitations**: If a job requires `Playwright` and a candidate has `Selenium` and `Cypress`, a traditional keyword search returns a 0% match.
- **Relational ignorance**: Traditional databases struggle to efficiently traverse multi-hop connections, such as finding other candidates who share similar skills or determining which technologies a company uses across all its posted jobs.

SkillGraph models these connections as a network graph to compute recommendations and analyze skill gaps.

---

## 3. Why a Graph Database?
Graph databases make highly connected traversal natural and expressive.
In our model:
- Candidates have skills: `(Candidate)-[:HAS_SKILL]->(Skill)`
- Jobs require skills: `(Job)-[:REQUIRES]->(Skill)`
- Skills are related to other skills: `(Skill)-[:RELATED_TO]->(Skill)`

### Concrete Relationship Traversal Example:
Suppose candidate **Anup Tiwari** has the skill `Selenium`. A job posting for **Senior Automation Tester** requires the skill `Playwright`. Anup does not have `Playwright`, so he lacks a direct skill requirement.
A relational database would require multiple heavy table joins (`Candidates` -> `CandidateSkills` -> `Skills` -> `RelatedSkills` -> `RequiredSkills` -> `Jobs`) to discover that:
`Anup` → `HAS_SKILL` → `Selenium` → `RELATED_TO` → `Playwright` → `REQUIRED_BY` → `Senior Automation Tester`

In CognoDB (openCypher), this multi-hop traversal is expressed naturally in a single query:
```cypher
MATCH (c:Candidate {id: $candidateId})
  -[:HAS_SKILL]->(s:Skill)
  -[:RELATED_TO*1..2]-(related:Skill)
  <-[:REQUIRES]-(j:Job)
RETURN j, s, related
```
Using graph traversals allows the application to explain not only direct matches, but also to recommend "bridge" skills that close the gap.

---

## 4. Graph Data Model
SkillGraph defines five core nodes and their associated relationships.

### Diagram (Mermaid)
```mermaid
graph TD
    Candidate["Candidate<br/>(id, name, email, expYears, location, title)"]
    Skill["Skill<br/>(id, name, category, description)"]
    Job["Job<br/>(id, title, desc, expMin, expMax, location, type)"]
    Company["Company<br/>(id, name, industry, location, website)"]
    Technology["Technology<br/>(id, name, category)"]

    Candidate -->|HAS_SKILL| Skill
    Job -->|REQUIRES| Skill
    Job -->|POSTED_BY| Company
    Skill -->|RELATED_TO| Skill
    Candidate -->|INTERESTED_IN| Job
    Candidate -->|WORKED_WITH| Candidate
    Company -->|USES_TECHNOLOGY| Technology
    Technology -->|RELATED_TO| Skill
```

### Nodes & Properties:
1. **`Candidate`**: `{ id, name, email, experienceYears, location, title }`
2. **`Skill`**: `{ id, name, category, description }`
3. **`Job`**: `{ id, title, description, experienceMin, experienceMax, location, employmentType }`
4. **`Company`**: `{ id, name, industry, location, website }`
5. **`Technology`**: `{ id, name, category }`

### Relationships:
- **`HAS_SKILL`** (`Candidate -> Skill`): Skills possessed by a candidate.
- **`REQUIRES`** (`Job -> Skill`): Skills required for a job posting.
- **`POSTED_BY`** (`Job -> Company`): Links a job to the employer.
- **`RELATED_TO`** (`Skill -> Skill`): Fictional mappings of related/adjacent skills (e.g. `Selenium ↔ Playwright`).
- **`INTERESTED_IN`** (`Candidate -> Job`): Jobs candidates are tracking.
- **`WORKED_WITH`** (`Candidate -> Candidate`): Networking relationships representing past coworkers.
- **`USES_TECHNOLOGY`** (`Company -> Technology`): Specific tools utilized by companies.
- **`RELATED_TO`** (`Technology -> Skill`): Associates specific tools with generic capabilities (e.g., `Selenium Webdriver -> Selenium`).

---

## 5. System Architecture
SkillGraph is built using a clean, separated full-stack architecture:

```
[React Frontend] (Vite + Tailwind CSS)
       │
       │ HTTP/REST API
       ▼
[Node.js + Express Backend]
       │
       │ neo4j-driver (Bolt protocol)
       ▼
[CognoDB Cloud] (Managed Graph Database)
```

- **Frontend**: Responsible for client-side rendering, layout layout responsiveness, visual match scores, empty states, and database failure screens. It communicates with the backend via JSON APIs.
- **Backend**: Responsible for managing database sessions, parameterized Cypher execution, logging, response formatting, and error middleware translation (returning HTTP 503 if the database is unreachable).
- **CognoDB**: Cloud-managed instance executing openCypher queries over the Bolt protocol.

---

## 6. Stored Cypher Queries
The repository maintains production Cypher queries inside the `/cypher` directory:

### 1. Fetch Candidate Skills (`/cypher/candidate-skills.cypher`)
Gets the direct skills list for a profile.
- **Parameters**: `$candidateId`
```cypher
MATCH (c:Candidate {id: $candidateId})-[:HAS_SKILL]->(s:Skill)
RETURN s.id AS id, s.name AS name, s.category AS category, s.description AS description
```

### 2. Job Recommendations with Match Scores (`/cypher/recommendations.cypher`)
Recommends jobs ranked by fit. Direct matching skills are counted. For missing requirements, the query traverses `[:RELATED_TO*1..2]` to identify if the candidate possesses a bridge skill.
- **Parameters**: `$candidateId`
- **Why it's relationally awkward**: This would require recursive joins or multiple separate queries in relational SQL databases, whereas graph databases traverse it in a single pass.

### 3. Skill Gap Analysis (`/cypher/skill-gap.cypher`)
Checks a specific candidate profile against a job description. Returns matching skills, missing skills, and any candidate-owned related skills to bridge the gap.
- **Parameters**: `$candidateId`, `$jobId`

### 4. Find Similar Candidates (`/cypher/similar-candidates.cypher`)
Identifies peer candidates based on common skills, sorted by count.
- **Parameters**: `$candidateId`
```cypher
MATCH (c:Candidate {id: $candidateId})-[:HAS_SKILL]->(s:Skill)<-[:HAS_SKILL]-(other:Candidate)
WHERE c <> other
RETURN other.id AS id, other.name AS name, other.title AS title, count(s) AS sharedSkillsCount, collect(s.name) AS sharedSkills
ORDER BY sharedSkillsCount DESC, other.name ASC
LIMIT 5
```

### 5. Find Related Skills (`/cypher/related-skills.cypher`)
Discovers related skills within 1–2 hops for exploration.
- **Parameters**: `$skillId`

---

## 7. Setup & Run Instructions

Follow these steps to run the complete environment locally:

### Step 1: Clone the Repository
```bash
git clone <repository_url>
cd <repository_folder>
```

### Step 2: Install Dependencies
Run the root setup command to install dependencies for the root coordinator, backend server, and React client:
```bash
npm run setup
```

### Step 3: Setup CognoDB Database Instance
1. Go to the [CognoDB Cloud Console](https://console.cognoDB.com/) and register for a free account.
2. Create a database instance (C0 free instance).
3. **IMPORTANT**: Copy the auto-generated password immediately when it is displayed, as it will not be shown again.
4. Copy the Bolt connection URI (e.g. `bolt+s://db-xxxx.cogno.cloud:7687`).

### Step 4: Environment Configuration
Create a `.env` file in the root directory (or inside the `backend/` directory) and populate it with your connection credentials:
```env
COGNODB_URI=bolt+s://your-cogno-db-url:7687
COGNODB_USERNAME=cognodb
COGNODB_PASSWORD=your_secure_password_here
PORT=5000
```
*(Add `.env` to `.gitignore` so your database secrets are never committed).*

### Step 5: Seed the Database
Populate your CognoDB instance with candidates, skills, jobs, companies, and relationships:
```bash
npm run seed
```
*(The script will print progress logs and close connections cleanly when done).*

### Step 6: Start the Application
Run both the Express API backend and Vite dev server concurrently from the root directory:
```bash
npm run dev
```
Open `http://localhost:5173` to explore the dashboard.

---

## 8. Walkthrough Screenshots & Demo
- **Live Demo**: [PLACEHOLDER UNTIL DEPLOYED]
- **GitHub**: [REPOSITORY URL]

Below are screenshots of the dashboard interface (available in the `/screenshots` directory):

### Dashboard Overview
![Dashboard Overview](file:///c:/Users/admin/Desktop/Assignment/screenshots/dashboard.png)
*Provides statistics, quick explore candidate selector, and popular skills.*

### Candidates Directory
![Candidates Directory](file:///c:/Users/admin/Desktop/Assignment/screenshots/candidates.png)
*List of candidate profiles with details.*

### Candidate Analytics Details
![Candidate Profile](file:///c:/Users/admin/Desktop/Assignment/screenshots/candidate-details.png)
*Displays candidate skills, ranked job recommendations, and similar candidate peer networking.*

### Job Details & Skill Gap Analyzer
![Job Details & Skill Gap](file:///c:/Users/admin/Desktop/Assignment/screenshots/job-details.png)
*Displays required, matching, and missing skills.*

### Visual Skill Gap Explorer
![Visual Skill Gap](file:///c:/Users/admin/Desktop/Assignment/screenshots/skill-gap.png)
*Visual explorer showing the multi-hop path connecting the candidate's skills to the target role.*
