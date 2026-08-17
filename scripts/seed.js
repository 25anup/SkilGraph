const neo4j = require('neo4j-driver');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

// Attempt to load .env from workspace root first, then backend directory
const rootEnvPath = path.join(__dirname, '../.env');
const backendEnvPath = path.join(__dirname, '../backend/.env');

if (fs.existsSync(rootEnvPath)) {
  dotenv.config({ path: rootEnvPath });
  console.log('Loaded environment variables from root .env');
} else if (fs.existsSync(backendEnvPath)) {
  dotenv.config({ path: backendEnvPath });
  console.log('Loaded environment variables from backend .env');
} else {
  dotenv.config();
  console.log('No explicit .env found. Loaded default system environment.');
}

const { COGNODB_URI, COGNODB_USERNAME, COGNODB_PASSWORD } = process.env;

if (!COGNODB_URI || !COGNODB_USERNAME || !COGNODB_PASSWORD) {
  console.error('Error: Missing CognoDB credentials in environment variables.');
  console.error('Ensure COGNODB_URI, COGNODB_USERNAME, and COGNODB_PASSWORD are set.');
  process.exit(1);
}

console.log('Connecting to database at:', COGNODB_URI);

const driver = neo4j.driver(
  COGNODB_URI,
  neo4j.auth.basic(COGNODB_USERNAME, COGNODB_PASSWORD)
);

// Fictional Company Data (8 nodes)
const companies = [
  { id: "COM001", name: "TechNova", industry: "Software & Cloud Services", location: "San Francisco, CA", website: "https://technova.io" },
  { id: "COM002", name: "QuantumSoft", industry: "Fintech", location: "New York, NY", website: "https://quantumsoft.finance" },
  { id: "COM003", name: "BioHealth", industry: "Healthcare & Biotech", location: "Boston, MA", website: "https://biohealth.org" },
  { id: "COM004", name: "AutoDrive", industry: "Automotive & AI", location: "Austin, TX", website: "https://autodrive.ai" },
  { id: "COM005", name: "GreenGrid", industry: "CleanTech & Energy", location: "Seattle, WA", website: "https://greengrid.energy" },
  { id: "COM006", name: "CyberShield", industry: "Cybersecurity", location: "Washington, DC", website: "https://cybershield.com" },
  { id: "COM007", name: "EduSphere", industry: "Edtech", location: "Chicago, IL", website: "https://edusphere.edu" },
  { id: "COM008", name: "LogiChain", industry: "Logistics & Supply Chain", location: "Atlanta, GA", website: "https://logichain.com" }
];

// Fictional Skill Data (35 nodes)
const skills = [
  { id: "S001", name: "Python", category: "Programming Languages", description: "Versatile programming language widely used in AI, web, and automation." },
  { id: "S002", name: "JavaScript", category: "Programming Languages", description: "Core web language for frontend and backend development." },
  { id: "S003", name: "TypeScript", category: "Programming Languages", description: "Typed superset of JavaScript providing static types." },
  { id: "S004", name: "Java", category: "Programming Languages", description: "Enterprise-grade object-oriented programming language." },
  { id: "S005", name: "Selenium", category: "QA & Testing", description: "Standard web browser automation library." },
  { id: "S006", name: "Playwright", category: "QA & Testing", description: "Modern, fast end-to-end testing library for modern web apps." },
  { id: "S007", name: "PyTest", category: "QA & Testing", description: "Python testing framework for writing clean and readable tests." },
  { id: "S008", name: "Cypress", category: "QA & Testing", description: "Frontend testing framework built for modern web applications." },
  { id: "S009", name: "API Testing", category: "QA & Testing", description: "Validation of API endpoints, protocols, and payloads." },
  { id: "S010", name: "Postman", category: "QA & Testing", description: "Collaboration platform for API development and testing." },
  { id: "S011", name: "Jest", category: "QA & Testing", description: "Delightful JavaScript testing framework with a focus on simplicity." },
  { id: "S012", name: "JUnit", category: "QA & Testing", description: "Standard testing framework for Java application testing." },
  { id: "S013", name: "React", category: "Frontend Development", description: "Popular library for building interactive user interfaces." },
  { id: "S014", name: "Vue", category: "Frontend Development", description: "Progressive framework for building user interfaces." },
  { id: "S015", name: "Next.js", category: "Frontend Development", description: "React meta-framework supporting server-side rendering." },
  { id: "S016", name: "Tailwind CSS", category: "Frontend Development", description: "Utility-first CSS framework for rapid UI styling." },
  { id: "S017", name: "Node.js", category: "Backend Development", description: "JavaScript runtime environment built on Chrome's V8 engine." },
  { id: "S018", name: "Express", category: "Backend Development", description: "Minimalist web framework for Node.js APIs." },
  { id: "S019", name: "NestJS", category: "Backend Development", description: "Progressive Node.js framework for building efficient, scalable backend applications." },
  { id: "S020", name: "Django", category: "Backend Development", description: "High-level Python web framework that encourages rapid development." },
  { id: "S021", name: "FastAPI", category: "Backend Development", description: "Modern, fast web framework for building APIs with Python." },
  { id: "S022", name: "Spring Boot", category: "Backend Development", description: "Java-based framework used to create stand-alone, production-grade Spring applications." },
  { id: "S023", name: "PostgreSQL", category: "Databases", description: "Powerful, open-source object-relational database system." },
  { id: "S024", name: "MongoDB", category: "Databases", description: "Document-based NoSQL database for flexible schemas." },
  { id: "S025", name: "Redis", category: "Databases", description: "In-memory data structure store used as a database, cache, and message broker." },
  { id: "S026", name: "GraphQL", category: "Databases", description: "Query language for APIs and runtime for fulfilling queries with existing data." },
  { id: "S027", name: "Git", category: "DevOps & Cloud", description: "Distributed version control system for tracking changes in source code." },
  { id: "S028", name: "Docker", category: "DevOps & Cloud", description: "Platform for containerizing application builds and deployments." },
  { id: "S029", name: "Kubernetes", category: "DevOps & Cloud", description: "Container orchestration platform for scaling containerized apps." },
  { id: "S030", name: "AWS", category: "DevOps & Cloud", description: "Amazon Web Services cloud platform offering compute, storage, databases, etc." },
  { id: "S031", name: "Azure", category: "DevOps & Cloud", description: "Microsoft cloud computing service for building, testing, and deploying apps." },
  { id: "S032", name: "Google Cloud", category: "DevOps & Cloud", description: "Google's suite of cloud computing services." },
  { id: "S033", name: "Terraform", category: "DevOps & Cloud", description: "Infrastructure as Code software tool to build, change, and version cloud infrastructure." },
  { id: "S034", name: "Jenkins", category: "DevOps & Cloud", description: "Open source automation server for continuous integration and delivery." },
  { id: "S035", name: "GitHub Actions", category: "DevOps & Cloud", description: "Automated workflow runner integrated into GitHub repositories." }
];

// Fictional Candidate Data (10 nodes)
const candidates = [
  { id: "C001", name: "Anup Tiwari", email: "anup@example.com", experienceYears: 1.5, location: "India", title: "QA Automation Tester" },
  { id: "C002", name: "Priya Singh", email: "priya@example.com", experienceYears: 4.0, location: "India", title: "Senior QA Engineer" },
  { id: "C003", name: "John Doe", email: "john@example.com", experienceYears: 5.0, location: "USA", title: "Senior Frontend Developer" },
  { id: "C004", name: "Jane Smith", email: "jane@example.com", experienceYears: 3.5, location: "Canada", title: "Backend Engineer" },
  { id: "C005", name: "Rahul Sharma", email: "rahul@example.com", experienceYears: 2.0, location: "India", title: "Junior Software Engineer" },
  { id: "C006", name: "Sarah Connor", email: "sarah@example.com", experienceYears: 6.0, location: "USA", title: "DevOps Architect" },
  { id: "C007", name: "Alex Mercer", email: "alex@example.com", experienceYears: 8.0, location: "Germany", title: "Full Stack Lead" },
  { id: "C008", name: "Emma Watson", email: "emma@example.com", experienceYears: 2.5, location: "UK", title: "QA Analyst" },
  { id: "C009", name: "David Chen", email: "david@example.com", experienceYears: 4.5, location: "Singapore", title: "Cloud Engineer" },
  { id: "C010", name: "Sofia Rodriguez", email: "sofia@example.com", experienceYears: 3.0, location: "Spain", title: "Mobile & Web Developer" }
];

// Fictional Job Data (15 nodes)
const jobs = [
  { id: "J001", title: "Automation Tester", description: "Build and execute automated web tests using Selenium and Python.", experienceMin: 1.0, experienceMax: 3.0, location: "India (Hybrid)", employmentType: "Full-time", companyId: "COM001" },
  { id: "J002", title: "Senior Automation Tester", description: "Design scalable automation frameworks with Playwright and coordinate QA pipelines.", experienceMin: 3.0, experienceMax: 6.0, location: "Remote", employmentType: "Full-time", companyId: "COM001" },
  { id: "J003", title: "QA Automation Engineer", description: "Automate API and frontend testing using modern testing methodologies.", experienceMin: 2.0, experienceMax: 5.0, location: "USA (Hybrid)", employmentType: "Full-time", companyId: "COM005" },
  { id: "J004", title: "SDET", description: "Software Development Engineer in Test. Create test architectures and integrate CI/CD pipelines.", experienceMin: 4.0, experienceMax: 8.0, location: "Remote", employmentType: "Full-time", companyId: "COM006" },
  { id: "J005", title: "Software Tester", description: "Conduct manual and entry-level automation testing for web and API applications.", experienceMin: 0.0, experienceMax: 2.0, location: "India (On-site)", employmentType: "Full-time", companyId: "COM007" },
  { id: "J006", title: "Frontend Developer", description: "Build highly responsive user interfaces for SaaS web applications.", experienceMin: 2.0, experienceMax: 5.0, location: "San Francisco, CA", employmentType: "Full-time", companyId: "COM001" },
  { id: "J007", title: "Senior Frontend Engineer", description: "Lead React application design and implement modern client-side rendering with Next.js.", experienceMin: 5.0, experienceMax: 8.0, location: "Remote", employmentType: "Full-time", companyId: "COM002" },
  { id: "J008", title: "Node.js Backend Developer", description: "Create scalable REST APIs using Express and relational databases.", experienceMin: 2.0, experienceMax: 4.0, location: "New York, NY", employmentType: "Full-time", companyId: "COM002" },
  { id: "J009", title: "Full Stack Developer", description: "Develop and deploy complete software applications using modern Javascript technologies.", experienceMin: 3.0, experienceMax: 6.0, location: "Austin, TX (Hybrid)", employmentType: "Full-time", companyId: "COM004" },
  { id: "J010", title: "DevOps Engineer", description: "Manage Kubernetes deployments and automate Infrastructure as Code using Terraform.", experienceMin: 3.0, experienceMax: 5.0, location: "Remote", employmentType: "Full-time", companyId: "COM003" },
  { id: "J011", title: "Cloud Operations Specialist", description: "Optimize multi-cloud performance across AWS and Microsoft Azure deployments.", experienceMin: 2.0, experienceMax: 4.0, location: "Seattle, WA", employmentType: "Full-time", companyId: "COM005" },
  { id: "J012", title: "Java Backend Engineer", description: "Develop high-throughput microservices using Spring Boot and SQL backend databases.", experienceMin: 3.0, experienceMax: 6.0, location: "Boston, MA", employmentType: "Full-time", companyId: "COM003" },
  { id: "J013", title: "Cybersecurity QA Analyst", description: "Perform vulnerability testing, dependency scanning, and automated security suite tests.", experienceMin: 2.0, experienceMax: 5.0, location: "Washington, DC", employmentType: "Full-time", companyId: "COM006" },
  { id: "J014", title: "React Mobile Engineer", description: "Build hybrid applications for iOS and Android using React Native framework.", experienceMin: 3.0, experienceMax: 6.0, location: "Remote", employmentType: "Full-time", companyId: "COM007" },
  { id: "J015", title: "Data Platform Engineer", description: "Optimize backend databases, relational queries, and caching structures.", experienceMin: 4.0, experienceMax: 7.0, location: "Atlanta, GA", employmentType: "Full-time", companyId: "COM008" }
];

// Fictional Technology Data (10 nodes)
const technologies = [
  { id: "T001", name: "Selenium Webdriver", category: "Testing" },
  { id: "T002", name: "Playwright Runner", category: "Testing" },
  { id: "T003", name: "React Native", category: "Mobile Development" },
  { id: "T004", name: "Cypress Dashboard", category: "Testing" },
  { id: "T005", name: "AWS EC2", category: "Cloud Compute" },
  { id: "T006", name: "AWS EKS", category: "Container Orchestration" },
  { id: "T007", name: "Docker Desktop", category: "Containers" },
  { id: "T008", name: "GitLab CI", category: "CI/CD" },
  { id: "T009", name: "Spring Framework", category: "Frameworks" },
  { id: "T010", name: "Express.js Engine", category: "Frameworks" }
];

// Relationships Mappings
const candidateSkills = [
  { candidateId: "C001", skills: ["S001", "S005", "S007", "S009", "S027"] }, // Anup: Python, Selenium, PyTest, API Testing, Git
  { candidateId: "C002", skills: ["S002", "S006", "S008", "S009", "S010", "S027", "S034", "S035"] }, // Priya: JS, Playwright, Cypress, API Testing, Postman, Git, Jenkins, GH Actions
  { candidateId: "C003", skills: ["S002", "S003", "S013", "S015", "S016", "S011", "S027"] }, // John: JS, TS, React, Next, Tailwind, Jest, Git
  { candidateId: "C004", skills: ["S017", "S018", "S023", "S024", "S025", "S028", "S027", "S030"] }, // Jane: Node, Express, Postgres, Mongo, Redis, Docker, Git, AWS
  { candidateId: "C005", skills: ["S001", "S002", "S013", "S017", "S018", "S027"] }, // Rahul: Python, JS, React, Node, Express, Git
  { candidateId: "C006", skills: ["S028", "S029", "S030", "S033", "S034", "S035", "S032", "S027"] }, // Sarah: Docker, Kubernetes, AWS, Terraform, Jenkins, GH Actions, GCP, Git
  { candidateId: "C007", skills: ["S003", "S013", "S017", "S018", "S023", "S030", "S028", "S027", "S025"] }, // Alex: TS, React, Node, Express, Postgres, AWS, Docker, Git, Redis
  { candidateId: "C008", skills: ["S002", "S009", "S010", "S011", "S027"] }, // Emma: JS, API Testing, Postman, Jest, Git
  { candidateId: "C009", skills: ["S030", "S031", "S033", "S028", "S029", "S027"] }, // David: AWS, Azure, Terraform, Docker, Kubernetes, Git
  { candidateId: "C010", skills: ["S002", "S013", "S016", "S027", "S017"] } // Sofia: JS, React, Tailwind, Git, Node
];

const jobRequires = [
  { jobId: "J001", skills: ["S001", "S005", "S007", "S027"] }, // Python, Selenium, PyTest, Git
  { jobId: "J002", skills: ["S002", "S006", "S009", "S027", "S034"] }, // JS, Playwright, API Testing, Git, Jenkins
  { jobId: "J003", skills: ["S002", "S008", "S009", "S010", "S035"] }, // JS, Cypress, API Testing, Postman, GH Actions
  { jobId: "J004", skills: ["S001", "S005", "S006", "S028", "S035", "S027"] }, // Python, Selenium, Playwright, Docker, GH Actions, Git
  { jobId: "J005", skills: ["S002", "S010", "S027"] }, // JS, Postman, Git
  { jobId: "J006", skills: ["S002", "S003", "S013", "S016", "S011"] }, // JS, TS, React, Tailwind, Jest
  { jobId: "J007", skills: ["S013", "S003", "S015", "S016", "S011", "S027"] }, // React, TS, Next, Tailwind, Jest, Git
  { jobId: "J008", skills: ["S017", "S018", "S023", "S025", "S027"] }, // Node, Express, Postgres, Redis, Git
  { jobId: "J009", skills: ["S013", "S017", "S018", "S024", "S028", "S027"] }, // React, Node, Express, Mongo, Docker, Git
  { jobId: "J010", skills: ["S028", "S029", "S030", "S033", "S035"] }, // Docker, Kubernetes, AWS, Terraform, GH Actions
  { jobId: "J011", skills: ["S030", "S031", "S028", "S027"] }, // AWS, Azure, Docker, Git
  { jobId: "J012", skills: ["S004", "S022", "S023", "S028", "S027"] }, // Java, Spring Boot, Postgres, Docker, Git
  { jobId: "J013", skills: ["S001", "S009", "S010", "S027", "S028"] }, // Python, API Testing, Postman, Git, Docker
  { jobId: "J014", skills: ["S013", "S002", "S027", "S011"] }, // React, JS, Git, Jest
  { jobId: "J015", skills: ["S001", "S017", "S023", "S025", "S028"] } // Python, Node, Postgres, Redis, Docker
];

const skillRelations = [
  ["S005", "S006"], // Selenium <-> Playwright
  ["S006", "S008"], // Playwright <-> Cypress
  ["S001", "S007"], // Python <-> PyTest
  ["S002", "S003"], // JavaScript <-> TypeScript
  ["S013", "S014"], // React <-> Vue
  ["S013", "S015"], // React <-> Next.js
  ["S002", "S013"], // JavaScript <-> React
  ["S017", "S018"], // Node.js <-> Express
  ["S018", "S019"], // Express <-> NestJS
  ["S009", "S010"], // API Testing <-> Postman
  ["S011", "S008"], // Jest <-> Cypress
  ["S012", "S004"], // JUnit <-> Java
  ["S004", "S022"], // Java <-> Spring Boot
  ["S023", "S024"], // PostgreSQL <-> MongoDB
  ["S030", "S031"], // AWS <-> Azure
  ["S030", "S032"], // AWS <-> Google Cloud
  ["S028", "S029"], // Docker <-> Kubernetes
  ["S028", "S033"], // Docker <-> Terraform
  ["S034", "S035"]  // Jenkins <-> GitHub Actions
];

const companyTech = [
  { companyId: "COM001", techs: ["T001", "T002", "T007"] }, // TechNova uses Selenium Webdriver, Playwright Runner, Docker Desktop
  { companyId: "COM002", techs: ["T009", "T005", "T007"] }, // QuantumSoft uses Spring, AWS EC2, Docker Desktop
  { companyId: "COM003", techs: ["T009", "T006", "T007"] }, // BioHealth uses Spring, AWS EKS, Docker Desktop
  { companyId: "COM004", techs: ["T003", "T007", "T010"] }, // AutoDrive uses React Native, Docker Desktop, Express Engine
  { companyId: "COM005", techs: ["T004", "T005", "T008"] }, // GreenGrid uses Cypress Dashboard, AWS EC2, GitLab CI
  { companyId: "COM006", techs: ["T006", "T007", "T008"] }, // CyberShield uses AWS EKS, Docker Desktop, GitLab CI
  { companyId: "COM007", techs: ["T003", "T005", "T001"] }, // EduSphere uses React Native, AWS EC2, Selenium Webdriver
  { companyId: "COM008", techs: ["T007", "T005", "T010"] }  // LogiChain uses Docker Desktop, AWS EC2, Express Engine
];

const techSkills = [
  { techId: "T001", skillId: "S005" }, // Selenium Webdriver -> Selenium
  { techId: "T002", skillId: "S006" }, // Playwright Runner -> Playwright
  { techId: "T003", skillId: "S013" }, // React Native -> React
  { techId: "T004", skillId: "S008" }, // Cypress Dashboard -> Cypress
  { techId: "T005", skillId: "S030" }, // AWS EC2 -> AWS
  { techId: "T006", skillId: "S029" }, // AWS EKS -> Kubernetes
  { techId: "T007", skillId: "S028" }, // Docker Desktop -> Docker
  { techId: "T008", skillId: "S035" }, // GitLab CI -> GitHub Actions
  { techId: "T009", skillId: "S022" }, // Spring Framework -> Spring Boot
  { techId: "T010", skillId: "S018" }  // Express.js Engine -> Express
];

const candidateNetworking = [
  ["C001", "C002"], // Anup worked with Priya
  ["C001", "C005"], // Anup worked with Rahul
  ["C003", "C004"], // John worked with Jane
  ["C003", "C007"], // John worked with Alex
  ["C004", "C007"], // Jane worked with Alex
  ["C006", "C009"]  // Sarah worked with David
];

const candidateInterests = [
  { candidateId: "C001", jobId: "J001" },
  { candidateId: "C001", jobId: "J005" },
  { candidateId: "C002", jobId: "J002" },
  { candidateId: "C002", jobId: "J003" },
  { candidateId: "C003", jobId: "J006" },
  { candidateId: "C004", jobId: "J008" },
  { candidateId: "C007", jobId: "J009" }
];

async function seed() {
  const session = driver.session();
  try {
    console.log('Clearing existing data...');
    await session.run('MATCH (n) DETACH DELETE n');
    console.log('Existing nodes and relationships deleted successfully.');

    // 1. Create Companies
    console.log('Seeding Companies...');
    for (const comp of companies) {
      await session.run(
        `MERGE (c:Company {id: $id})
         SET c.name = $name, c.industry = $industry, c.location = $location, c.website = $website`,
        comp
      );
    }
    console.log(`Created ${companies.length} Companies.`);

    // 2. Create Skills
    console.log('Seeding Skills...');
    for (const s of skills) {
      await session.run(
        `MERGE (sk:Skill {id: $id})
         SET sk.name = $name, sk.category = $category, sk.description = $description`,
        s
      );
    }
    console.log(`Created ${skills.length} Skills.`);

    // 3. Create Candidates
    console.log('Seeding Candidates...');
    for (const cand of candidates) {
      await session.run(
        `MERGE (c:Candidate {id: $id})
         SET c.name = $name, c.email = $email, c.experienceYears = toFloat($experienceYears), c.location = $location, c.title = $title`,
        cand
      );
    }
    console.log(`Created ${candidates.length} Candidates.`);

    // 4. Create Jobs and connect to Companies
    console.log('Seeding Jobs and POSTED_BY relationships...');
    for (const j of jobs) {
      await session.run(
        `MERGE (jb:Job {id: $id})
         SET jb.title = $title, jb.description = $description, jb.experienceMin = toFloat($experienceMin), jb.experienceMax = toFloat($experienceMax), jb.location = $location, jb.employmentType = $employmentType
         WITH jb
         MATCH (c:Company {id: $companyId})
         MERGE (jb)-[:POSTED_BY]->(c)`,
        j
      );
    }
    console.log(`Created ${jobs.length} Jobs and linked them to posting companies.`);

    // 5. Create Technologies
    console.log('Seeding Technologies...');
    for (const tech of technologies) {
      await session.run(
        `MERGE (t:Technology {id: $id})
         SET t.name = $name, t.category = $category`,
        tech
      );
    }
    console.log(`Created ${technologies.length} Technologies.`);

    // 6. Create Candidate -[:HAS_SKILL]-> Skill
    console.log('Connecting Candidates to Skills...');
    for (const cs of candidateSkills) {
      for (const skillId of cs.skills) {
        await session.run(
          `MATCH (c:Candidate {id: $candidateId})
           MATCH (s:Skill {id: $skillId})
           MERGE (c)-[:HAS_SKILL]->(s)`,
          { candidateId: cs.candidateId, skillId }
        );
      }
    }
    console.log('Candidate skill associations created.');

    // 7. Create Job -[:REQUIRES]-> Skill
    console.log('Connecting Jobs to Required Skills...');
    for (const jr of jobRequires) {
      for (const skillId of jr.skills) {
        await session.run(
          `MATCH (j:Job {id: $jobId})
           MATCH (s:Skill {id: $skillId})
           MERGE (j)-[:REQUIRES]->(s)`,
          { jobId: jr.jobId, skillId }
        );
      }
    }
    console.log('Job skill requirements created.');

    // 8. Create Skill -[:RELATED_TO]-> Skill
    console.log('Connecting Related Skills...');
    for (const pair of skillRelations) {
      await session.run(
        `MATCH (s1:Skill {id: $s1Id})
         MATCH (s2:Skill {id: $s2Id})
         MERGE (s1)-[:RELATED_TO]->(s2)`,
        { s1Id: pair[0], s2Id: pair[1] }
      );
    }
    console.log('Skill-to-skill relationships created.');

    // 9. Create Company -[:USES_TECHNOLOGY]-> Technology
    console.log('Connecting Companies to Technologies used...');
    for (const ct of companyTech) {
      for (const techId of ct.techs) {
        await session.run(
          `MATCH (c:Company {id: $companyId})
           MATCH (t:Technology {id: $techId})
           MERGE (c)-[:USES_TECHNOLOGY]->(t)`,
          { companyId: ct.companyId, techId }
        );
      }
    }
    console.log('Company technology profiles created.');

    // 10. Create Technology -[:RELATED_TO]-> Skill
    console.log('Connecting Technologies to Skills...');
    for (const ts of techSkills) {
      await session.run(
        `MATCH (t:Technology {id: $techId})
         MATCH (s:Skill {id: $skillId})
         MERGE (t)-[:RELATED_TO]->(s)`,
        ts
      );
    }
    console.log('Technology-to-skill links created.');

    // 11. Create Candidate -[:WORKED_WITH]-> Candidate
    console.log('Connecting Candidates to past Co-workers...');
    for (const pair of candidateNetworking) {
      await session.run(
        `MATCH (c1:Candidate {id: $c1Id})
         MATCH (c2:Candidate {id: $c2Id})
         MERGE (c1)-[:WORKED_WITH]->(c2)`,
        { c1Id: pair[0], c2Id: pair[1] }
      );
    }
    console.log('Candidate referral network established.');

    // 12. Create Candidate -[:INTERESTED_IN]-> Job
    console.log('Connecting Candidates to Interested Jobs...');
    for (const ci of candidateInterests) {
      await session.run(
        `MATCH (c:Candidate {id: $candidateId})
         MATCH (j:Job {id: $jobId})
         MERGE (c)-[:INTERESTED_IN]->(j)`,
        ci
      );
    }
    console.log('Candidate job interest links created.');

    console.log('\n--- Seeding Completed Successfully! ---');
  } catch (error) {
    console.error('Error during seeding database:', error);
  } finally {
    await session.close();
    await driver.close();
    console.log('Database connections closed.');
  }
}

seed();
