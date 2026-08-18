const neo4j = require('neo4j-driver');
const dotenv = require('dotenv');
let bcrypt;
try {
  bcrypt = require('bcryptjs');
} catch {
  bcrypt = require('../backend/node_modules/bcryptjs');
}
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

// 1. Fictional Companies (8 nodes)
const companies = [
  { id: "COM001", name: "TechNova", industry: "Software & Cloud Services", location: "San Francisco, CA", website: "https://technova.io" },
  { id: "COM002", name: "QuantumSoft", industry: "Fintech & Banking", location: "New York, NY", website: "https://quantumsoft.finance" },
  { id: "COM003", name: "BioHealth", industry: "Healthcare & Biotech", location: "Boston, MA", website: "https://biohealth.org" },
  { id: "COM004", name: "AutoDrive AI", industry: "Automotive & Autonomous Systems", location: "Austin, TX", website: "https://autodrive.ai" },
  { id: "COM005", name: "GreenGrid Energy", industry: "CleanTech & Smart Grid", location: "Seattle, WA", website: "https://greengrid.energy" },
  { id: "COM006", name: "CyberShield Security", industry: "Cybersecurity & Defense", location: "Washington, DC", website: "https://cybershield.com" },
  { id: "COM007", name: "EduSphere Labs", industry: "Edtech & Online Learning", location: "Chicago, IL", website: "https://edusphere.edu" },
  { id: "COM008", name: "LogiChain Global", industry: "Logistics & Supply Chain", location: "Atlanta, GA", website: "https://logichain.com" }
];

// 2. Fictional Skills (35 nodes)
const skills = [
  { id: "S001", name: "Python", category: "Programming Languages", description: "Versatile programming language widely used in AI, web, and test automation." },
  { id: "S002", name: "JavaScript", category: "Programming Languages", description: "Core web language for frontend and backend development." },
  { id: "S003", name: "TypeScript", category: "Programming Languages", description: "Typed superset of JavaScript providing compile-time safety." },
  { id: "S004", name: "Java", category: "Programming Languages", description: "Enterprise-grade object-oriented programming language." },
  { id: "S005", name: "Selenium", category: "QA & Automation", description: "Industry standard web browser automation framework." },
  { id: "S006", name: "Playwright", category: "QA & Automation", description: "Modern, fast end-to-end testing library for modern web apps." },
  { id: "S007", name: "PyTest", category: "QA & Automation", description: "Python testing framework for writing concise and readable test suites." },
  { id: "S008", name: "Cypress", category: "QA & Automation", description: "Frontend testing framework built for modern single page applications." },
  { id: "S009", name: "API Testing", category: "QA & Automation", description: "Validation of REST and GraphQL API endpoints, protocols, and payloads." },
  { id: "S010", name: "Postman", category: "QA & Automation", description: "Collaboration platform for API development and automated testing." },
  { id: "S011", name: "Jest", category: "QA & Automation", description: "JavaScript testing framework with a focus on simplicity." },
  { id: "S012", name: "JUnit", category: "QA & Automation", description: "Standard testing framework for Java application testing." },
  { id: "S013", name: "React", category: "Frontend Development", description: "Popular library for building declarative, interactive user interfaces." },
  { id: "S014", name: "Vue", category: "Frontend Development", description: "Progressive framework for building performant web user interfaces." },
  { id: "S015", name: "Next.js", category: "Frontend Development", description: "React meta-framework supporting server-side rendering and static sites." },
  { id: "S016", name: "Tailwind CSS", category: "Frontend Development", description: "Utility-first CSS framework for rapid UI styling." },
  { id: "S017", name: "Node.js", category: "Backend Development", description: "JavaScript runtime environment built on Chrome V8 engine." },
  { id: "S018", name: "Express", category: "Backend Development", description: "Fast, unopinionated, minimalist web framework for Node.js." },
  { id: "S019", name: "NestJS", category: "Backend Development", description: "Progressive TypeScript framework for building scalable enterprise APIs." },
  { id: "S020", name: "Django", category: "Backend Development", description: "High-level Python web framework encouraging rapid development." },
  { id: "S021", name: "FastAPI", category: "Backend Development", description: "Modern, high-performance web framework for building APIs with Python." },
  { id: "S022", name: "Spring Boot", category: "Backend Development", description: "Java-based framework for microservices and cloud enterprise backends." },
  { id: "S023", name: "PostgreSQL", category: "Databases", description: "Powerful, open-source object-relational SQL database." },
  { id: "S024", name: "MongoDB", category: "Databases", description: "Document-based NoSQL database for flexible data structures." },
  { id: "S025", name: "Redis", category: "Databases", description: "In-memory data structure store used as a cache and message broker." },
  { id: "S026", name: "GraphQL", category: "Databases", description: "Query language for APIs and runtime for fulfilling queries with graph data." },
  { id: "S027", name: "Git", category: "DevOps & Cloud", description: "Distributed version control system for tracking source code changes." },
  { id: "S028", name: "Docker", category: "DevOps & Cloud", description: "Platform for containerizing application builds and deployments." },
  { id: "S029", name: "Kubernetes", category: "DevOps & Cloud", description: "Container orchestration system for automating application deployment." },
  { id: "S030", name: "AWS", category: "DevOps & Cloud", description: "Amazon Web Services cloud platform offering scalable compute and storage." },
  { id: "S031", name: "Azure", category: "DevOps & Cloud", description: "Microsoft cloud computing service for building, testing, and deploying apps." },
  { id: "S032", name: "Google Cloud", category: "DevOps & Cloud", description: "Google suite of cloud computing and AI services." },
  { id: "S033", name: "Terraform", category: "DevOps & Cloud", description: "Infrastructure as Code tool to build and version cloud infrastructure." },
  { id: "S034", name: "Jenkins", category: "DevOps & Cloud", description: "Open source automation server for continuous integration and delivery." },
  { id: "S035", name: "GitHub Actions", category: "DevOps & Cloud", description: "Automated CI/CD workflow runner integrated into GitHub repositories." }
];

// 3. Exactly 10 Candidates (C001 - C010)
const candidates = [
  {
    id: "C001",
    name: "Anup Tiwari",
    email: "anup@example.com",
    phone: "+91 98201 11223",
    experienceYears: 1.5,
    location: "Mumbai, India",
    city: "Mumbai",
    country: "India",
    title: "QA Automation Tester",
    desiredRole: "SDET",
    summary: "Dedicated QA Automation Engineer specializing in Python, Selenium, and PyTest test suites with API automation skills.",
    company: "Freelance / Tech Consultant",
    workPreference: "Remote / Hybrid"
  },
  {
    id: "C002",
    name: "Priya Singh",
    email: "priya@example.com",
    phone: "+91 98112 33445",
    experienceYears: 4.0,
    location: "Bengaluru, India",
    city: "Bengaluru",
    country: "India",
    title: "Senior QA Engineer",
    desiredRole: "Senior Automation Tester",
    summary: "Lead automation specialist with extensive Playwright, Cypress, and CI/CD pipeline automation experience.",
    company: "Infosys",
    workPreference: "Hybrid"
  },
  {
    id: "C003",
    name: "John Doe",
    email: "john@example.com",
    phone: "+1 (415) 555-0192",
    experienceYears: 5.0,
    location: "San Francisco, CA",
    city: "San Francisco",
    country: "USA",
    title: "Senior Frontend Developer",
    desiredRole: "Senior Frontend Engineer",
    summary: "Frontend architect with 5 years crafting scalable React, Next.js, and TypeScript single-page web applications.",
    company: "Stripe",
    workPreference: "Remote"
  },
  {
    id: "C004",
    name: "Jane Smith",
    email: "jane@example.com",
    phone: "+1 (416) 555-0143",
    experienceYears: 3.5,
    location: "Toronto, Canada",
    city: "Toronto",
    country: "Canada",
    title: "Backend Engineer",
    desiredRole: "Node.js Backend Developer",
    summary: "Backend engineer focused on microservice architectures, Express REST APIs, PostgreSQL, and Redis caching.",
    company: "Shopify",
    workPreference: "Remote / Hybrid"
  },
  {
    id: "C005",
    name: "Rahul Sharma",
    email: "rahul@example.com",
    phone: "+91 97334 55667",
    experienceYears: 2.0,
    location: "Pune, India",
    city: "Pune",
    country: "India",
    title: "Junior Full Stack Engineer",
    desiredRole: "Full Stack Developer",
    summary: "Full stack developer proficient across modern JavaScript, React, Node.js, and Python scripting.",
    company: "TCS",
    workPreference: "Hybrid"
  },
  {
    id: "C006",
    name: "Sarah Connor",
    email: "sarah@example.com",
    phone: "+1 (202) 555-0188",
    experienceYears: 6.0,
    location: "Austin, TX",
    city: "Austin",
    country: "USA",
    title: "DevOps Architect",
    desiredRole: "DevOps Engineer",
    summary: "Cloud and container orchestration specialist with deep expertise in Kubernetes, Docker, Terraform, and AWS.",
    company: "Red Hat",
    workPreference: "Remote"
  },
  {
    id: "C007",
    name: "Alex Mercer",
    email: "alex@example.com",
    phone: "+49 30 12345678",
    experienceYears: 8.0,
    location: "Berlin, Germany",
    city: "Berlin",
    country: "Germany",
    title: "Full Stack Lead",
    desiredRole: "Full Stack Developer",
    summary: "Experienced technical lead skilled in TypeScript, React, Node.js, and cloud native architectures.",
    company: "Zalando",
    workPreference: "Hybrid"
  },
  {
    id: "C008",
    name: "Emma Watson",
    email: "emma@example.com",
    phone: "+44 20 7946 0991",
    experienceYears: 2.5,
    location: "London, UK",
    city: "London",
    country: "UK",
    title: "QA Analyst",
    desiredRole: "Software Tester",
    summary: "Quality analyst proficient in manual & automated web testing, Postman API collections, and Jest unit tests.",
    company: "Revolut",
    workPreference: "Hybrid"
  },
  {
    id: "C009",
    name: "David Chen",
    email: "david@example.com",
    phone: "+65 6789 0123",
    experienceYears: 4.5,
    location: "Singapore",
    city: "Singapore",
    country: "Singapore",
    title: "Cloud Operations Specialist",
    desiredRole: "Cloud Engineer",
    summary: "Multi-cloud engineer certified in AWS & Azure with Terraform automation and container monitoring.",
    company: "Grab",
    workPreference: "On-site"
  },
  {
    id: "C010",
    name: "Sofia Rodriguez",
    email: "sofia@example.com",
    phone: "+34 91 123 4567",
    experienceYears: 3.0,
    location: "Madrid, Spain",
    city: "Madrid",
    country: "Spain",
    title: "Frontend Developer",
    desiredRole: "Frontend Developer",
    summary: "Creative UI engineer with expert knowledge of JavaScript, React, Tailwind CSS, and user experience design.",
    company: "Cabify",
    workPreference: "Remote / Hybrid"
  }
];

// 4. Exactly 10 Jobs (J001 - J010)
const jobs = [
  {
    id: "J001",
    title: "Automation Tester",
    roleName: "Automation Tester",
    description: "Build and execute automated web tests using Selenium and Python. Integrate tests into Git pipelines.",
    experienceMin: 1.0,
    experienceMax: 3.0,
    location: "Mumbai, India",
    city: "Mumbai",
    country: "India",
    workMode: "Hybrid",
    employmentType: "Full-time",
    salaryRange: "₹8L - ₹14L",
    companyId: "COM001",
    requiredSkills: ["S001", "S005", "S007", "S027"], // Python, Selenium, PyTest, Git
    preferredSkills: ["S006", "S009"] // Playwright, API Testing
  },
  {
    id: "J002",
    title: "Senior Automation Tester",
    roleName: "Senior Automation Tester",
    description: "Design scalable automation frameworks with Playwright and coordinate QA pipelines across agile squads.",
    experienceMin: 3.0,
    experienceMax: 6.0,
    location: "Remote",
    city: "Remote",
    country: "Global",
    workMode: "Remote",
    employmentType: "Full-time",
    salaryRange: "$90,000 - $130,000",
    companyId: "COM001",
    requiredSkills: ["S002", "S006", "S009", "S027", "S034"], // JS, Playwright, API Testing, Git, Jenkins
    preferredSkills: ["S008", "S028"] // Cypress, Docker
  },
  {
    id: "J003",
    title: "QA Automation Engineer",
    roleName: "QA Automation Engineer",
    description: "Automate API and frontend testing using Cypress, Postman, and GitHub Actions CI pipelines.",
    experienceMin: 2.0,
    experienceMax: 5.0,
    location: "Seattle, WA",
    city: "Seattle",
    country: "USA",
    workMode: "Hybrid",
    employmentType: "Full-time",
    salaryRange: "$85,000 - $120,000",
    companyId: "COM005",
    requiredSkills: ["S002", "S008", "S009", "S010", "S035"], // JS, Cypress, API Testing, Postman, GH Actions
    preferredSkills: ["S006", "S028"] // Playwright, Docker
  },
  {
    id: "J004",
    title: "SDET",
    roleName: "Software Development Engineer in Test",
    description: "Software Development Engineer in Test. Create test architectures, automated frameworks, and Dockerized test suites.",
    experienceMin: 2.0,
    experienceMax: 5.0,
    location: "Remote",
    city: "Remote",
    country: "Global",
    workMode: "Remote",
    employmentType: "Full-time",
    salaryRange: "$110,000 - $150,000",
    companyId: "COM006",
    requiredSkills: ["S001", "S005", "S007", "S009", "S027"], // Python, Selenium, PyTest, API Testing, Git
    preferredSkills: ["S006", "S028"] // Playwright, Docker
  },
  {
    id: "J005",
    title: "Software Tester",
    roleName: "Software Tester",
    description: "Conduct manual and entry-level automation testing for web and API applications using Postman and JavaScript.",
    experienceMin: 0.0,
    experienceMax: 2.0,
    location: "Chicago, IL",
    city: "Chicago",
    country: "USA",
    workMode: "On-site",
    employmentType: "Full-time",
    salaryRange: "$55,000 - $75,000",
    companyId: "COM007",
    requiredSkills: ["S002", "S010", "S027"], // JS, Postman, Git
    preferredSkills: ["S005", "S009"] // Selenium, API Testing
  },
  {
    id: "J006",
    title: "Frontend Developer",
    roleName: "Frontend Developer",
    description: "Build highly responsive user interfaces for SaaS web applications using React, Tailwind CSS, and Jest.",
    experienceMin: 2.0,
    experienceMax: 5.0,
    location: "San Francisco, CA",
    city: "San Francisco",
    country: "USA",
    workMode: "Hybrid",
    employmentType: "Full-time",
    salaryRange: "$100,000 - $140,000",
    companyId: "COM001",
    requiredSkills: ["S002", "S003", "S013", "S016", "S011"], // JS, TS, React, Tailwind, Jest
    preferredSkills: ["S015", "S026"] // Next.js, GraphQL
  },
  {
    id: "J007",
    title: "Senior Frontend Engineer",
    roleName: "Senior Frontend Engineer",
    description: "Lead React application design and implement modern client-side rendering with Next.js and TypeScript.",
    experienceMin: 4.0,
    experienceMax: 8.0,
    location: "Remote",
    city: "Remote",
    country: "Global",
    workMode: "Remote",
    employmentType: "Full-time",
    salaryRange: "$130,000 - $175,000",
    companyId: "COM002",
    requiredSkills: ["S013", "S003", "S015", "S016", "S011", "S027"], // React, TS, Next, Tailwind, Jest, Git
    preferredSkills: ["S026", "S028"] // GraphQL, Docker
  },
  {
    id: "J008",
    title: "Node.js Backend Developer",
    roleName: "Node.js Backend Developer",
    description: "Create scalable REST APIs using Express, PostgreSQL, Redis, and relational database migrations.",
    experienceMin: 2.0,
    experienceMax: 5.0,
    location: "New York, NY",
    city: "New York",
    country: "USA",
    workMode: "Hybrid",
    employmentType: "Full-time",
    salaryRange: "$110,000 - $145,000",
    companyId: "COM002",
    requiredSkills: ["S017", "S018", "S023", "S025", "S027"], // Node, Express, Postgres, Redis, Git
    preferredSkills: ["S028", "S030"] // Docker, AWS
  },
  {
    id: "J009",
    title: "Full Stack Developer",
    roleName: "Full Stack Developer",
    description: "Develop and deploy complete software applications using modern Javascript technologies (React, Node.js, Mongo, Docker).",
    experienceMin: 3.0,
    experienceMax: 6.0,
    location: "Austin, TX",
    city: "Austin",
    country: "USA",
    workMode: "Hybrid",
    employmentType: "Full-time",
    salaryRange: "$105,000 - $140,000",
    companyId: "COM004",
    requiredSkills: ["S013", "S017", "S018", "S024", "S028", "S027"], // React, Node, Express, Mongo, Docker, Git
    preferredSkills: ["S003", "S030"] // TypeScript, AWS
  },
  {
    id: "J010",
    title: "DevOps Engineer",
    roleName: "DevOps Engineer",
    description: "Manage Kubernetes deployments, multi-cloud clusters, and automate Infrastructure as Code using Terraform and GitHub Actions.",
    experienceMin: 3.0,
    experienceMax: 6.0,
    location: "Remote",
    city: "Remote",
    country: "Global",
    workMode: "Remote",
    employmentType: "Full-time",
    salaryRange: "$125,000 - $165,000",
    companyId: "COM003",
    requiredSkills: ["S028", "S029", "S030", "S033", "S035"], // Docker, Kubernetes, AWS, Terraform, GH Actions
    preferredSkills: ["S001", "S034"] // Python, Jenkins
  }
];

// Candidate Skills Relationships with Proficiency & Experience
const candidateSkills = [
  // C001 (Anup): Python, Selenium, PyTest, API Testing, Git
  { candidateId: "C001", skills: [
    { id: "S001", prof: "Expert", exp: 2.0 },
    { id: "S005", prof: "Advanced", exp: 1.5 },
    { id: "S007", prof: "Advanced", exp: 1.5 },
    { id: "S009", prof: "Advanced", exp: 1.0 },
    { id: "S027", prof: "Intermediate", exp: 2.0 }
  ]},
  // C002 (Priya): JS, Playwright, Cypress, API Testing, Postman, Git, Jenkins, GH Actions
  { candidateId: "C002", skills: [
    { id: "S002", prof: "Expert", exp: 4.0 },
    { id: "S006", prof: "Advanced", exp: 3.0 },
    { id: "S008", prof: "Advanced", exp: 3.0 },
    { id: "S009", prof: "Advanced", exp: 4.0 },
    { id: "S010", prof: "Expert", exp: 4.0 },
    { id: "S027", prof: "Advanced", exp: 4.0 },
    { id: "S034", prof: "Intermediate", exp: 2.0 },
    { id: "S035", prof: "Advanced", exp: 2.5 }
  ]},
  // C003 (John): JS, TS, React, Next, Tailwind, Jest, Git
  { candidateId: "C003", skills: [
    { id: "S002", prof: "Expert", exp: 5.0 },
    { id: "S003", prof: "Expert", exp: 4.5 },
    { id: "S013", prof: "Expert", exp: 5.0 },
    { id: "S015", prof: "Advanced", exp: 3.5 },
    { id: "S016", prof: "Expert", exp: 4.0 },
    { id: "S011", prof: "Advanced", exp: 4.0 },
    { id: "S027", prof: "Advanced", exp: 5.0 }
  ]},
  // C004 (Jane): Node, Express, Postgres, Mongo, Redis, Docker, Git, AWS
  { candidateId: "C004", skills: [
    { id: "S017", prof: "Expert", exp: 3.5 },
    { id: "S018", prof: "Expert", exp: 3.5 },
    { id: "S023", prof: "Advanced", exp: 3.0 },
    { id: "S024", prof: "Advanced", exp: 3.0 },
    { id: "S025", prof: "Advanced", exp: 2.5 },
    { id: "S028", prof: "Intermediate", exp: 2.0 },
    { id: "S027", prof: "Advanced", exp: 3.5 },
    { id: "S030", prof: "Intermediate", exp: 2.0 }
  ]},
  // C005 (Rahul): Python, JS, React, Node, Express, Git
  { candidateId: "C005", skills: [
    { id: "S001", prof: "Intermediate", exp: 2.0 },
    { id: "S002", prof: "Advanced", exp: 2.0 },
    { id: "S013", prof: "Intermediate", exp: 1.5 },
    { id: "S017", prof: "Intermediate", exp: 1.5 },
    { id: "S018", prof: "Intermediate", exp: 1.5 },
    { id: "S027", prof: "Intermediate", exp: 2.0 }
  ]},
  // C006 (Sarah): Docker, Kubernetes, AWS, Terraform, Jenkins, GH Actions, GCP, Git
  { candidateId: "C006", skills: [
    { id: "S028", prof: "Expert", exp: 6.0 },
    { id: "S029", prof: "Expert", exp: 5.5 },
    { id: "S030", prof: "Expert", exp: 6.0 },
    { id: "S033", prof: "Advanced", exp: 4.0 },
    { id: "S034", prof: "Advanced", exp: 5.0 },
    { id: "S035", prof: "Expert", exp: 4.0 },
    { id: "S032", prof: "Intermediate", exp: 3.0 },
    { id: "S027", prof: "Expert", exp: 6.0 }
  ]},
  // C007 (Alex): TS, React, Node, Express, Postgres, AWS, Docker, Git, Redis
  { candidateId: "C007", skills: [
    { id: "S003", prof: "Expert", exp: 8.0 },
    { id: "S013", prof: "Expert", exp: 7.0 },
    { id: "S017", prof: "Expert", exp: 8.0 },
    { id: "S018", prof: "Expert", exp: 7.0 },
    { id: "S023", prof: "Expert", exp: 6.0 },
    { id: "S030", prof: "Advanced", exp: 5.0 },
    { id: "S028", prof: "Advanced", exp: 5.0 },
    { id: "S027", prof: "Expert", exp: 8.0 },
    { id: "S025", prof: "Advanced", exp: 4.0 }
  ]},
  // C008 (Emma): JS, API Testing, Postman, Jest, Git
  { candidateId: "C008", skills: [
    { id: "S002", prof: "Advanced", exp: 2.5 },
    { id: "S009", prof: "Advanced", exp: 2.5 },
    { id: "S010", prof: "Advanced", exp: 2.5 },
    { id: "S011", prof: "Intermediate", exp: 2.0 },
    { id: "S027", prof: "Intermediate", exp: 2.5 }
  ]},
  // C009 (David): AWS, Azure, Terraform, Docker, Kubernetes, Git
  { candidateId: "C009", skills: [
    { id: "S030", prof: "Expert", exp: 4.5 },
    { id: "S031", prof: "Advanced", exp: 3.5 },
    { id: "S033", prof: "Advanced", exp: 3.0 },
    { id: "S028", prof: "Advanced", exp: 4.0 },
    { id: "S029", prof: "Intermediate", exp: 2.5 },
    { id: "S027", prof: "Advanced", exp: 4.5 }
  ]},
  // C010 (Sofia): JS, React, Tailwind, Git, Node
  { candidateId: "C010", skills: [
    { id: "S002", prof: "Advanced", exp: 3.0 },
    { id: "S013", prof: "Advanced", exp: 3.0 },
    { id: "S016", prof: "Expert", exp: 3.0 },
    { id: "S027", prof: "Intermediate", exp: 3.0 },
    { id: "S017", prof: "Intermediate", exp: 2.0 }
  ]}
];

// Skill Related Graph Connections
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

async function seed() {
  const session = driver.session();
  try {
    console.log('=============================================');
    console.log('STARTING SEEDING OF COGNODB GRAPH DATA');
    console.log('=============================================\n');

    console.log('Clearing existing data from database...');
    await session.run('MATCH (n) DETACH DELETE n');
    console.log('✓ Database cleared.');

    // Common password hash for password123
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('password123', salt);

    // 1. Create Companies (8 nodes)
    console.log('\n1. Seeding Companies (8 nodes)...');
    for (const comp of companies) {
      await session.run(
        `CREATE (c:Company {
           id: $id,
           name: $name,
           industry: $industry,
           location: $location,
           website: $website
         })`,
        comp
      );
    }
    console.log(`✓ Created ${companies.length} Companies.`);

    // 2. Create Skills (35 nodes)
    console.log('\n2. Seeding Skills (35 nodes)...');
    for (const s of skills) {
      await session.run(
        `CREATE (sk:Skill {
           id: $id,
           name: $name,
           category: $category,
           description: $description
         })`,
        s
      );
    }
    console.log(`✓ Created ${skills.length} Skills.`);

    // 3. Connect Related Skills (:RELATED_TO)
    console.log('\n3. Connecting Related Skills (:RELATED_TO)...');
    for (const pair of skillRelations) {
      await session.run(
        `MATCH (s1:Skill {id: $s1Id})
         MATCH (s2:Skill {id: $s2Id})
         MERGE (s1)-[:RELATED_TO]->(s2)
         MERGE (s2)-[:RELATED_TO]->(s1)`,
        { s1Id: pair[0], s2Id: pair[1] }
      );
    }
    console.log(`✓ Created ${skillRelations.length} bidirectional skill relationships.`);

    // 4. Create Exactly 10 Candidates + User Auth Nodes
    console.log('\n4. Seeding Exactly 10 Candidates (C001 - C010) with Auth...');
    for (const cand of candidates) {
      const userId = 'USR_' + cand.id;
      await session.run(
        `CREATE (u:User {
           id: $userId,
           email: $email,
           passwordHash: $passwordHash,
           role: 'candidate',
           name: $name,
           createdAt: datetime()
         })
         CREATE (c:Candidate {
           id: $id,
           name: $name,
           email: $email,
           phone: $phone,
           experienceYears: toFloat($experienceYears),
           location: $location,
           city: $city,
           country: $country,
           title: $title,
           desiredRole: $desiredRole,
           summary: $summary,
           company: $company,
           workPreference: $workPreference,
           isDynamic: false,
           createdAt: datetime()
         })
         CREATE (u)-[:HAS_PROFILE]->(c)
         WITH c
         MERGE (r:JobRole {name: $desiredRole})
         MERGE (c)-[:INTERESTED_IN]->(r)
         WITH c
         MERGE (loc:Location {name: $city})
         MERGE (c)-[:PREFERS_LOCATION]->(loc)`,
        {
          ...cand,
          userId,
          passwordHash
        }
      );
    }
    console.log(`✓ Created ${candidates.length} Candidate profiles with Auth logins (password: password123).`);

    // 5. Connect Candidate Skills (:HAS_SKILL with proficiency and experience)
    console.log('\n5. Connecting Candidates to Skills with Proficiency & Experience...');
    for (const cs of candidateSkills) {
      for (const skill of cs.skills) {
        await session.run(
          `MATCH (c:Candidate {id: $candidateId})
           MATCH (s:Skill {id: $skillId})
           CREATE (c)-[:HAS_SKILL {
             proficiency: $prof,
             yearsExperience: toFloat($exp)
           }]->(s)`,
          {
            candidateId: cs.candidateId,
            skillId: skill.id,
            prof: skill.prof,
            exp: skill.exp
          }
        );
      }
    }
    console.log(`✓ Connected candidates to their respective skills.`);

    // 6. Create Exactly 10 Jobs (J001 - J010) and connect to Companies, Roles, Locations & Skills
    console.log('\n6. Seeding Exactly 10 Jobs (J001 - J010)...');
    for (const j of jobs) {
      await session.run(
        `CREATE (jb:Job {
           id: $id,
           title: $title,
           roleName: $roleName,
           description: $description,
           experienceMin: toFloat($experienceMin),
           experienceMax: toFloat($experienceMax),
           location: $location,
           city: $city,
           country: $country,
           workMode: $workMode,
           employmentType: $employmentType,
           salaryRange: $salaryRange,
           status: 'Active',
           createdAt: datetime()
         })
         WITH jb
         MATCH (c:Company {id: $companyId})
         CREATE (jb)-[:POSTED_BY]->(c)
         WITH jb
         MERGE (r:JobRole {name: $roleName})
         CREATE (jb)-[:HAS_ROLE]->(r)
         WITH jb
         MERGE (loc:Location {name: $city})
         CREATE (jb)-[:LOCATED_IN]->(loc)`,
        {
          id: j.id,
          title: j.title,
          roleName: j.roleName,
          description: j.description,
          experienceMin: j.experienceMin,
          experienceMax: j.experienceMax,
          location: j.location,
          city: j.city,
          country: j.country,
          workMode: j.workMode,
          employmentType: j.employmentType,
          salaryRange: j.salaryRange,
          companyId: j.companyId
        }
      );

      // Connect Required Skills
      for (const reqSkillId of j.requiredSkills) {
        await session.run(
          `MATCH (jb:Job {id: $jobId})
           MATCH (s:Skill {id: $skillId})
           CREATE (jb)-[:REQUIRES]->(s)
           CREATE (jb)-[:REQUIRES_SKILL]->(s)`,
          { jobId: j.id, skillId: reqSkillId }
        );
      }

      // Connect Preferred Skills
      for (const prefSkillId of j.preferredSkills) {
        await session.run(
          `MATCH (jb:Job {id: $jobId})
           MATCH (s:Skill {id: $skillId})
           CREATE (jb)-[:PREFERS]->(s)
           CREATE (jb)-[:PREFERS_SKILL]->(s)`,
          { jobId: j.id, skillId: prefSkillId }
        );
      }
    }
    console.log(`✓ Created ${jobs.length} Jobs with Required and Preferred skills.`);

    // 7. Create Demo HR Recruiter User Node
    console.log('\n7. Creating Demo HR Recruiter Account...');
    await session.run(
      `CREATE (u:User {
         id: 'HR_DEMO',
         email: 'hr@technova.io',
         passwordHash: $passwordHash,
         role: 'hr',
         name: 'Sarah Jenkins (TechNova)',
         companyName: 'TechNova',
         createdAt: datetime()
       })
       WITH u
       MATCH (c:Company {id: 'COM001'})
       CREATE (u)-[:REPRESENTS_COMPANY]->(c)`,
      { passwordHash }
    );
    console.log('✓ Demo HR account created: hr@technova.io (password: password123)');

    console.log('\n=============================================');
    console.log('SEEDING COMPLETED SUCCESSFULLY!');
    console.log('Summary:');
    console.log(' - 10 Candidates (C001 - C010)');
    console.log(' - 10 Jobs (J001 - J010)');
    console.log(' - 8 Companies');
    console.log(' - 35 Skills with Multi-Hop Related Bridge Links');
    console.log(' - Demo Candidate logins: anup@example.com, priya@example.com (password: password123)');
    console.log(' - Demo HR login: hr@technova.io (password: password123)');
    console.log('=============================================\n');
  } catch (error) {
    console.error('Error during seeding database:', error);
  } finally {
    await session.close();
    await driver.close();
    console.log('CognoDB database connection closed.');
  }
}

seed();
