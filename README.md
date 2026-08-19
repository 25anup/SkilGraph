# SkillGraph 🚀
### Graph-Powered Talent & Skill Intelligence Engine

[![Live Demo](https://img.shields.io/badge/Live%20Demo-skil--graph.vercel.app-blue?style=for-the-badge&logo=vercel)](https://skil-graph.vercel.app)
[![GitHub Repository](https://img.shields.io/badge/GitHub-25anup%2FSkilGraph-181717?style=for-the-badge&logo=github)](https://github.com/25anup/SkilGraph)
[![Database](https://img.shields.io/badge/Database-CognoDB%20Cloud-00C7B7?style=for-the-badge&logo=neo4j)](https://cognodb.com/)
[![Query Language](https://img.shields.io/badge/Query%20Language-openCypher%20%2F%20Bolt-438eff?style=for-the-badge)](https://opencypher.org/)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

---

## 📌 Quick Links
- 🌐 **Live Hosted Demo**: [https://skil-graph.vercel.app](https://skil-graph.vercel.app)
- 📂 **GitHub Repository**: [https://github.com/25anup/SkilGraph](https://github.com/25anup/SkilGraph)
-  Demo Credentials [Candidate:shivam@gmail.com (password:@Anup240)]
                    [HR: uv@gmail.com (password: @Anup240)]
         

---

## 1. Overview & Use Case

**SkillGraph** is a full-stack talent acquisition and career navigation platform powered by a **cloud-native Graph Database (CognoDB)** using openCypher over the Bolt protocol. 

### The Problem: Why Keyword Search Fails in Hiring
Traditional recruitment platforms and applicant tracking systems (ATS) rely on simple string matching, keyword filters, and flat SQL tables. This introduces critical flaws:
1. **The Strict Keyword Trap**: If a job opening requires `Playwright`, a candidate possessing `Selenium` and `Cypress` receives a 0% match score in traditional keyword systems, even though they possess 90% of the foundational test automation skill graph.
2. **Opaque Skill Gaps**: Candidates receive binary rejection emails without understanding *which* skills caused the gap or *what adjacent skills* would bridge that gap.
3. **Complex Relationship Blindness**: Relational databases cannot efficiently traverse multi-hop connections—such as identifying peer candidate networks, adjacent technological stacks, or company-wide skill demands.

### The SkillGraph Solution
SkillGraph transforms hiring data into an interconnected knowledge graph where **Candidates**, **Skills**, **Jobs**, **Companies**, and **Recruiters** are modeled as nodes with weighted semantic relationships. 

- 🎯 **Dynamic Fit Calculation**: Computes exact percentage match scores in real time based on required vs. possessed graph paths.
- 🌉 **Multi-Hop Bridge Discovery**: Discovers adjacent skills (`(Skill)-[:RELATED_TO*1..2]-(Skill)`) to recommend actionable learning pathways that bridge candidate gaps.
- 👔 **Dual-Portal Workflow**: Dedicated interactive portals for **Candidates** (job discovery, fit breakdowns, applications) and **HR Recruiters** (job posting, graph-ranked talent discovery, candidate pipeline management).
- 🤝 **Peer Networking**: Uncovers similar candidate profiles sharing skill subgraphs for collaboration and referral clustering.

---

## 2. Why a Graph Database?

Graph databases are purpose-built to model and traverse connected data efficiently through **Index-Free Adjacency** (every node directly points to its adjacent connected nodes).

### Relational Database (RDBMS) vs. Graph Database (CognoDB)

| Feature | Relational Database (SQL / RDBMS) | Graph Database (CognoDB / openCypher) |
| :--- | :--- | :--- |
| **Data Representation** | Rigid tables, foreign keys, and junction tables (`CandidateSkills`, `JobSkills`, `SkillRelations`). | Nodes and first-class directed Relationships (`(c)-[:HAS_SKILL]->(s)`). |
| **Multi-Hop Traversal** | Requires exponential recursive `JOIN`s that degrade query performance exponentially as depth increases. | Direct pointer-chasing traversal with $O(1)$ relationship hops, executing in sub-milliseconds. |
| **Skill Bridge Traversal** | 5 to 7 table `JOIN`s needed to connect Candidate $\to$ Skills $\to$ Related Skills $\to$ Job Skills $\to$ Jobs. | Single clean openCypher path traversal: `(c)-[:HAS_SKILL]->(s)-[:RELATED_TO*1..2]-(req)<-[:REQUIRES]-(j)`. |
| **Schema Evolution** | Costly schema migrations with table locks and complex constraints. | Flexible schema allowing effortless addition of new relationships (`APPLIED_TO`, `WORKED_WITH`, `USES_TECH`). |

### Concrete Scenario: Multi-Hop Skill Gap & Bridge Discovery

Suppose candidate **Anup Tiwari** has `Selenium`. A job posting for **Senior Automation Engineer** at *TechNova* requires `Playwright`. 

In an RDBMS, answering *"Can Anup bridge this gap using existing skills?"* requires joining `Candidates`, `CandidateSkills`, `Skills`, `SkillRelatedMap`, `JobSkills`, `Jobs`, and `Companies`.

In **CognoDB (openCypher)**, this is expressed declaratively in a single query:

```cypher
MATCH (c:Candidate {id: $candidateId})
MATCH (j:Job {id: $jobId})-[:REQUIRES]->(req:Skill)
OPTIONAL MATCH (c)-[:HAS_SKILL]->(hasSkill:Skill)-[:RELATED_TO*1..2]-(req)
RETURN req.name AS requiredSkill,
       hasSkill.name AS bridgeSkill,
       CASE WHEN (c)-[:HAS_SKILL]->(req) THEN 'DIRECT_MATCH' 
            WHEN hasSkill IS NOT NULL THEN 'BRIDGE_AVAILABLE' 
            ELSE 'MISSING' END AS status
```

---

## 3. Graph Data Model & Ontology

SkillGraph models the talent ecosystem using 6 core entity labels and 7 primary relationship types.

### Mermaid Data Model Diagram

```mermaid
graph TD
    %% Node Definitions
    Candidate["<b>Candidate</b><br/>• id: String<br/>• name: String<br/>• email: String<br/>• experienceYears: Float<br/>• location: String<br/>• title: String"]
    Skill["<b>Skill</b><br/>• id: String<br/>• name: String<br/>• category: String<br/>• description: String"]
    Job["<b>Job</b><br/>• id: String<br/>• title: String<br/>• description: String<br/>• experienceMin: Int<br/>• experienceMax: Int<br/>• location: String<br/>• employmentType: String<br/>• salaryRange: String"]
    Company["<b>Company</b><br/>• id: String<br/>• name: String<br/>• industry: String<br/>• location: String<br/>• website: String"]
    HR["<b>HR / Recruiter</b><br/>• id: String<br/>• name: String<br/>• email: String<br/>• companyName: String"]
    Technology["<b>Technology</b><br/>• id: String<br/>• name: String<br/>• category: String"]

    %% Relationships
    Candidate -->|HAS_SKILL| Skill
    Job -->|REQUIRES| Skill
    Job -->|POSTED_BY| Company
    Skill <-->|RELATED_TO| Skill
    Candidate -->|INTERESTED_IN| Job
    Candidate -->|APPLIED_TO| Job
    Candidate <-->|WORKED_WITH| Candidate
    HR -->|REPRESENTS| Company
    HR -->|MANAGES_JOB| Job
    Company -->|USES_TECHNOLOGY| Technology
    Technology -->|RELATED_TO| Skill
```

### Entity Nodes & Schema

| Node Label | Key Properties | Description |
| :--- | :--- | :--- |
| **`Candidate`** | `id`, `name`, `email`, `experienceYears`, `location`, `title`, `phone`, `bio` | Job seekers and professionals in the talent network. |
| **`Skill`** | `id`, `name`, `category`, `description` | Granular technical capabilities (e.g., *React, Node.js, Python, Selenium, AWS*). |
| **`Job`** | `id`, `title`, `description`, `experienceMin`, `experienceMax`, `location`, `employmentType`, `salaryRange` | Active job postings published by companies and recruiters. |
| **`Company`** | `id`, `name`, `industry`, `location`, `website` | Hiring organizations offering career opportunities. |
| **`HR`** | `id`, `name`, `email`, `companyName`, `password` | Recruiter accounts managing job postings and applicant pipelines. |
| **`Technology`** | `id`, `name`, `category` | High-level toolchains and tech stacks associated with companies. |

### Relationship Types

| Relationship | Direction | Description |
| :--- | :--- | :--- |
| **`HAS_SKILL`** | `(Candidate) -> (Skill)` | Connects a candidate to skills they currently possess. |
| **`REQUIRES`** | `(Job) -> (Skill)` | Defines the mandatory technical skills required for a job. |
| **`POSTED_BY`** | `(Job) -> (Company)` | Associates a job opening with its hiring organization. |
| **`RELATED_TO`** | `(Skill) <-> (Skill)` | Bidirectional semantic relation linking complementary or adjacent skills (e.g., `Selenium ↔ Playwright`, `React ↔ Next.js`). |
| **`APPLIED_TO`** | `(Candidate) -> (Job)` | Tracks candidates who applied for an active opening. |
| **`WORKED_WITH`** | `(Candidate) <-> (Candidate)` | Represents professional alumni networks and peer co-workers. |
| **`MANAGES_JOB`** | `(HR) -> (Job)` | Associates a recruiter with the jobs they actively manage. |

---

## 4. Core openCypher Queries Explained

The application utilizes optimized openCypher queries located in the `/cypher` directory and executed through the backend service layer:

### 1. Candidate Job Recommendations & Dynamic Fit Percentage
**Location:** `/cypher/recommendations.cypher`  
**Purpose:** Finds jobs recommended for a candidate, ranks them by fit percentage, and extracts direct matching skills, missing skills, and bridge skills.

```cypher
MATCH (c:Candidate {id: $candidateId})
MATCH (j:Job)-[:POSTED_BY]->(co:Company)
MATCH (j)-[:REQUIRES]->(req:Skill)
WITH c, j, co, collect(req) AS reqSkills, count(req) AS totalRequired

// Find direct skills candidate has
OPTIONAL MATCH (c)-[:HAS_SKILL]->(hasDirect:Skill)
WITH c, j, co, reqSkills, totalRequired, collect(hasDirect) AS directSkills

// Identify matching and missing skills
WITH c, j, co, reqSkills, totalRequired, directSkills,
     [s IN reqSkills WHERE s IN directSkills] AS matchingSkills,
     [s IN reqSkills WHERE NOT s IN directSkills] AS missingSkills

// Find bridge skills (candidate skills related to missing required skills)
UNWIND (CASE WHEN size(missingSkills) > 0 THEN missingSkills ELSE [null] END) AS missing
OPTIONAL MATCH (c)-[:HAS_SKILL]->(hasRel:Skill)-[:RELATED_TO*1..2]-(missing)
WHERE missing IS NOT NULL AND hasRel IS NOT NULL AND NOT hasRel IN matchingSkills
WITH j, co, totalRequired, matchingSkills, missingSkills,
     collect(DISTINCT {missingSkill: missing.name, bridgeSkill: hasRel.name}) AS bridgesRaw

WITH j.id AS jobId, j.title AS title, co.name AS company, totalRequired,
     [s IN matchingSkills | s.name] AS matchingSkills,
     [s IN missingSkills | s.name] AS missingSkills,
     [b IN bridgesRaw WHERE b.bridgeSkill IS NOT NULL | b] AS bridges

// Compute Match Score Percentage
WITH jobId, title, company, totalRequired, matchingSkills, missingSkills, bridges,
     CASE WHEN totalRequired > 0 THEN (size(matchingSkills) * 100) / totalRequired ELSE 0 END AS matchPercentage

RETURN jobId, title, company, matchPercentage, matchingSkills, missingSkills, bridges
ORDER BY matchPercentage DESC, title ASC
```

---

### 2. Recruiter Talent Matching & Candidate Ranking
**Location:** `backend/src/routes/jobRoutes.js`  
**Purpose:** Enables HR recruiters to discover and rank the best-matching candidates for any open job posting based on skill overlap.

```cypher
MATCH (j:Job {id: $jobId})-[:REQUIRES]->(req:Skill)
WITH j, collect(req) AS reqSkills, count(req) AS totalRequired

MATCH (c:Candidate)
OPTIONAL MATCH (c)-[:HAS_SKILL]->(candSkill:Skill)
WITH j, reqSkills, totalRequired, c, collect(candSkill) AS candidateSkills

WITH j, reqSkills, totalRequired, c, candidateSkills,
     [s IN reqSkills WHERE s IN candidateSkills] AS matchingSkills,
     [s IN reqSkills WHERE NOT s IN candidateSkills] AS missingSkills

WITH c.id AS candidateId, c.name AS name, c.title AS title, c.email AS email,
     c.experienceYears AS experienceYears, c.location AS location,
     totalRequired,
     [s IN matchingSkills | s.name] AS matchingSkills,
     [s IN missingSkills | s.name] AS missingSkills,
     CASE WHEN totalRequired > 0 THEN (size(matchingSkills) * 100) / totalRequired ELSE 0 END AS matchScore

WHERE matchScore > 0
RETURN candidateId, name, title, email, experienceYears, location, matchScore, matchingSkills, missingSkills
ORDER BY matchScore DESC, name ASC
```

---

### 3. Detailed Skill Gap & Bridge Analysis
**Location:** `/cypher/skill-gap.cypher`  
**Purpose:** Analyzes the skill gap between a specific candidate and a target job, discovering multi-hop `[:RELATED_TO*1..2]` bridge paths for missing requirements.

```cypher
MATCH (c:Candidate {id: $candidateId})
MATCH (j:Job {id: $jobId})-[:POSTED_BY]->(co:Company)
MATCH (j)-[:REQUIRES]->(req:Skill)
WITH c, j, co, collect(req) AS reqSkills, count(req) AS totalRequired

OPTIONAL MATCH (c)-[:HAS_SKILL]->(hasDirect:Skill)
WITH c, j, co, reqSkills, totalRequired, collect(hasDirect) AS directSkills

WITH c, j, co, reqSkills, totalRequired, directSkills,
     [s IN reqSkills WHERE s IN directSkills] AS matchingSkills,
     [s IN reqSkills WHERE NOT s IN directSkills] AS missingSkills

UNWIND (CASE WHEN size(missingSkills) > 0 THEN missingSkills ELSE [null] END) AS missing
OPTIONAL MATCH (c)-[:HAS_SKILL]->(hasRel:Skill)-[:RELATED_TO*1..2]-(missing)
WHERE missing IS NOT NULL AND hasRel IS NOT NULL AND NOT hasRel IN matchingSkills
WITH c, j, co, totalRequired, matchingSkills, missingSkills,
     collect(DISTINCT {missingSkill: missing.name, bridgeSkill: hasRel.name}) AS bridgesRaw

WITH c.name AS candidateName, j.title AS jobTitle, co.name AS companyName, totalRequired,
     [s IN matchingSkills | s.name] AS matchingSkills,
     [s IN missingSkills | s.name] AS missingSkills,
     [b IN bridgesRaw WHERE b.bridgeSkill IS NOT NULL | b] AS bridges

WITH candidateName, jobTitle, companyName, matchingSkills, missingSkills, bridges,
     CASE WHEN totalRequired > 0 THEN (size(matchingSkills) * 100) / totalRequired ELSE 0 END AS matchPercentage

RETURN candidateName, jobTitle, companyName, matchPercentage, matchingSkills, missingSkills, bridges
```

---

### 4. Similar Candidate Peer Discovery (Graph Co-occurrence)
**Location:** `/cypher/similar-candidates.cypher`  
**Purpose:** Finds candidates with overlapping skill profiles for peer networking, cohort analysis, and team staffing.

```cypher
MATCH (c:Candidate {id: $candidateId})-[:HAS_SKILL]->(s:Skill)<-[:HAS_SKILL]-(other:Candidate)
WHERE c <> other
RETURN other.id AS id, 
       other.name AS name, 
       other.title AS title, 
       count(s) AS sharedSkillsCount, 
       collect(s.name) AS sharedSkills
ORDER BY sharedSkillsCount DESC, other.name ASC
LIMIT 5
```

---

### 5. Multi-Hop Related Skills Exploration
**Location:** `/cypher/related-skills.cypher`  
**Purpose:** Traverses 1 to 2 hops of the skill ontology network to uncover related technologies for upskilling.

```cypher
MATCH (s:Skill {id: $skillId})-[:RELATED_TO*1..2]-(related:Skill)
WHERE s <> related
RETURN DISTINCT related.id AS id, 
                related.name AS name, 
                related.category AS category, 
                related.description AS description
LIMIT 10
```

---

## 5. Setup & Run Instructions

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- **Git**

---

### Step 1: Create a CognoDB Cloud Instance

1. Navigate to the **[CognoDB Cloud Console](https://console.cognodb.com/)** and sign up for a free account.
2. Click **Create Database** (Select the free/starter tier).
3. **Important**: Copy the generated **password** immediately and store it securely (it is only displayed once upon instance creation).
4. Note your **Bolt URI** (e.g., `bolt+s://db-d7280054.databases.cognodb.com:7687`) and default username (`cognodb`).

---

### Step 2: Clone Repository & Install Dependencies

```bash
# Clone the repository
git clone https://github.com/25anup/SkilGraph.git
cd SkilGraph

# Run one-step setup for root, backend, and frontend
npm run setup
```

---

### Step 3: Configure Environment Variables

Create a `.env` file in the root directory (and inside `backend/` if running services separately):

```env
# CognoDB Graph Database Configuration
COGNODB_URI=bolt+s://your-cogno-db-url:7687
COGNODB_USERNAME=cognodb
COGNODB_PASSWORD=your_secure_password_here

# Backend Server Configuration
PORT=5000

# Frontend Development Configuration
VITE_API_URL=http://localhost:5000/api
```

> **Note:** `.env` is listed in `.gitignore` to prevent leaking production secrets to version control.

---

### Step 4: Seed the Graph Database

Populate your CognoDB cloud database with sample companies, 35+ skills, 10 candidates, job postings, and full relationship graphs:

```bash
npm run seed
```

*The seed script will connect via Bolt, clear any prior schema nodes cleanly, inject nodes/relationships, and output a detailed confirmation summary.*

---

### Step 5: Start the Full-Stack Application

Run both the Express API backend and Vite React frontend concurrently:

```bash
npm run dev
```

- 🖥️ **Frontend Client**: [http://localhost:5173](http://localhost:5173)
- 🔌 **Backend API**: [http://localhost:5000](http://localhost:5000)
- 🩺 **Health Check**: [http://localhost:5000/api/health](http://localhost:5000/api/health)

---

## 6. User Interface Walkthrough & Screenshots

SkillGraph features a dark-mode glassmorphic UI built with React and Tailwind CSS.

### 1. Candidate Portal — Recommended Job Openings & Match Breakdown
Candidates view real-time ranked job recommendations matching their skill graph with interactive **Fit Score badges**, missing requirements, and bridge suggestions.

![Candidate Portal - Recommended Jobs](./screenshots/dashboard.png)

---

### 2. Recruiter & Hiring Portal — Talent Pipeline & Match Scores
HR recruiters can create new job openings and instantly inspect top-matching candidates scored by skill overlap.

![Recruiter & Hiring Portal](./screenshots/candidate-details.png)

---

### 3. Candidates Directory & Graph Network
Search and explore candidate profiles, their direct skill sets, and peer connections.

![Candidates Directory](./screenshots/candidates.png)

---

### 4. Job Details & Interactive Skill Gap Analyzer
Inspect job requirements, matching skills in green, and missing skills with suggested bridging technologies.

![Job Details & Skill Gap Analyzer](./screenshots/job-details.png)

---

### 5. Visual Skill Gap & Path Explorer
Visual graph representation showing multi-hop paths connecting a candidate's existing skills to target job requirements.

![Visual Skill Gap Explorer](./screenshots/skill-gap.png)

---

## 7. Walkthrough Screen Recording & Live Demo

- 🌐 **Live Deployed Application**: **[https://skil-graph.vercel.app](https://skil-graph.vercel.app)**
- 📁 **GitHub Source Code**: **[https://github.com/25anup/SkilGraph](https://github.com/25anup/SkilGraph)**
- 🎥 **Video Demo Walkthrough**: 
  - Watch the full product walkthrough demonstrating candidate registration, recruiter job posting, live graph recommendations, and skill gap bridging:
  - **[Click here to view the Loom / Video Demo](#)** *(or see the repository `/screenshots` directory)*

---

## 8. System Architecture & Tech Stack

```
┌────────────────────────────────────────────────────────┐
│                   React 18 Frontend                    │
│   (Vite • Tailwind CSS • Lucide Icons • Axios • Auth)  │
└───────────────────────────┬────────────────────────────┘
                            │ HTTP / REST (JSON)
                            ▼
┌────────────────────────────────────────────────────────┐
│                  Express.js Backend                    │
│   (Node.js • REST Routes • Session Auth • CORS)        │
└───────────────────────────┬────────────────────────────┘
                            │ Bolt Protocol (neo4j-driver)
                            ▼
┌────────────────────────────────────────────────────────┐
│                 CognoDB Cloud Instance                 │
│   (openCypher Engine • Index-Free Adjacency Graph)     │
└────────────────────────────────────────────────────────┘
```

- **Frontend**: React 18, Vite, Tailwind CSS, Lucide React Icons, Axios
- **Backend**: Node.js, Express.js, `neo4j-driver` (v5), bcryptjs, jsonwebtoken, dotenv, CORS
- **Database**: **CognoDB Cloud** (openCypher / Neo4j compatible managed graph database)
- **Deployment**: Vercel (Frontend Client) & Cloud Backend

---

## 9. API Reference Summary

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/health` | `GET` | Verifies backend connectivity with CognoDB instance. |
| `/api/candidates` | `GET` | Retrieves all candidate profiles with their skills. |
| `/api/candidates/:id` | `GET` | Fetches a candidate's complete profile and skill network. |
| `/api/candidates/:id/recommendations` | `GET` | Executes openCypher recommendation query for ranked jobs. |
| `/api/candidates/:id/similar` | `GET` | Returns peer candidates sharing skill subgraphs. |
| `/api/candidates/:id/skill-gap/:jobId` | `GET` | Computes direct matches, missing skills, and bridge pathways. |
| `/api/jobs` | `GET`, `POST` | Fetches all active job postings or creates a new job. |
| `/api/jobs/:id/matches` | `GET` | Returns candidates ranked by fit score for an open job. |
| `/api/skills` | `GET` | Retrieves all skills categorized in the ontology. |
| `/api/skills/:id/related` | `GET` | Returns multi-hop adjacent skills within 1–2 graph hops. |
| `/api/auth/register-candidate` | `POST` | Registers a new candidate account. |
| `/api/auth/register-hr` | `POST` | Registers a new recruiter/HR hiring account. |
| `/api/auth/login` | `POST` | Authenticates candidate or recruiter session. |

---

## 10. License

This project is open-source and available under the [MIT License](LICENSE).
