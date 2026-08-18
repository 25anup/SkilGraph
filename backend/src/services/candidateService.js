const { getSession } = require('../db/neo4j');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

// Load stored Cypher queries for backward compatibility
const candidateSkillsQueryPath = path.join(__dirname, '../../../cypher/candidate-skills.cypher');
const similarCandidatesQueryPath = path.join(__dirname, '../../../cypher/similar-candidates.cypher');

const candidateSkillsQuery = fs.readFileSync(candidateSkillsQueryPath, 'utf8');
const similarCandidatesQuery = fs.readFileSync(similarCandidatesQueryPath, 'utf8');

async function getAllCandidates() {
  const session = getSession('READ');
  try {
    const result = await session.run(
      `MATCH (c:Candidate)
       OPTIONAL MATCH (c)-[:HAS_SKILL]->(s:Skill)
       RETURN c.id AS id, c.name AS name, c.email AS email, c.experienceYears AS experienceYears, 
              c.location AS location, c.city AS city, c.country AS country, c.title AS title, 
              c.desiredRole AS desiredRole, c.summary AS summary, count(DISTINCT s) AS skillCount
       ORDER BY c.name ASC`
    );
    return result.records.map(record => ({
      id: record.get('id'),
      name: record.get('name'),
      email: record.get('email'),
      experienceYears: record.get('experienceYears') !== null ? parseFloat(record.get('experienceYears')) : 0,
      location: record.get('location') || record.get('city') || 'Not specified',
      city: record.get('city'),
      country: record.get('country'),
      title: record.get('title') || record.get('desiredRole') || 'Candidate',
      desiredRole: record.get('desiredRole'),
      summary: record.get('summary'),
      skillCount: record.get('skillCount') ? record.get('skillCount').toNumber() : 0
    }));
  } finally {
    await session.close();
  }
}

async function getCandidateById(candidateId) {
  const session = getSession('READ');
  try {
    const result = await session.run(
      `MATCH (c:Candidate {id: $candidateId})
       OPTIONAL MATCH (c)-[hs:HAS_SKILL]->(s:Skill)
       RETURN c, collect({
         id: s.id,
         name: s.name,
         category: s.category,
         description: s.description,
         proficiency: hs.proficiency,
         yearsExperience: hs.yearsExperience
       }) AS skills`,
      { candidateId }
    );
    if (result.records.length === 0) return null;
    const record = result.records[0];
    const c = record.get('c').properties;
    const rawSkills = record.get('skills') || [];
    const skills = rawSkills.filter(s => s && s.id && s.name);

    return {
      id: c.id,
      name: c.name || '',
      email: c.email || '',
      phone: c.phone || '',
      location: c.location || '',
      city: c.city || '',
      country: c.country || '',
      title: c.title || '',
      experienceYears: c.experienceYears !== null && c.experienceYears !== undefined ? parseFloat(c.experienceYears) : 0,
      summary: c.summary || '',
      company: c.company || '',
      desiredRole: c.desiredRole || '',
      preferredRoles: Array.isArray(c.preferredRoles) ? c.preferredRoles : [],
      preferredLocations: Array.isArray(c.preferredLocations) ? c.preferredLocations : [],
      workPreference: c.workPreference || 'Remote / Hybrid',
      expectedSalary: c.expectedSalary || '',
      linkedin: c.linkedin || '',
      github: c.github || '',
      portfolio: c.portfolio || '',
      skills
    };
  } finally {
    await session.close();
  }
}

async function getCandidateSkills(candidateId) {
  const session = getSession('READ');
  try {
    const result = await session.run(
      `MATCH (c:Candidate {id: $candidateId})-[hs:HAS_SKILL]->(s:Skill)
       RETURN s.id AS id, s.name AS name, s.category AS category, s.description AS description,
              hs.proficiency AS proficiency, hs.yearsExperience AS yearsExperience
       ORDER BY s.name ASC`,
      { candidateId }
    );
    return result.records.map(record => ({
      id: record.get('id'),
      name: record.get('name'),
      category: record.get('category'),
      description: record.get('description'),
      proficiency: record.get('proficiency') || 'Intermediate',
      yearsExperience: record.get('yearsExperience') !== null && record.get('yearsExperience') !== undefined ? parseFloat(record.get('yearsExperience')) : 1.0
    }));
  } finally {
    await session.close();
  }
}

async function updateCandidateProfile(candidateId, profileData) {
  const session = getSession('WRITE');
  try {
    const {
      name,
      phone,
      location,
      city,
      country,
      title,
      experienceYears,
      summary,
      company,
      desiredRole,
      preferredRoles,
      preferredLocations,
      workPreference,
      expectedSalary,
      linkedin,
      github,
      portfolio
    } = profileData;

    const fullLocation = location || [city, country].filter(Boolean).join(', ') || 'Remote';
    const expNum = parseFloat(experienceYears) || 0;
    const prefRolesArray = Array.isArray(preferredRoles) ? preferredRoles : (preferredRoles ? [preferredRoles] : []);
    const prefLocsArray = Array.isArray(preferredLocations) ? preferredLocations : (preferredLocations ? [preferredLocations] : []);

    await session.run(
      `MATCH (c:Candidate {id: $candidateId})
       SET c.name = COALESCE($name, c.name),
           c.phone = $phone,
           c.location = $fullLocation,
           c.city = $city,
           c.country = $country,
           c.title = COALESCE($title, c.title),
           c.experienceYears = toFloat($expNum),
           c.summary = $summary,
           c.company = $company,
           c.desiredRole = $desiredRole,
           c.preferredRoles = $prefRolesArray,
           c.preferredLocations = $prefLocsArray,
           c.workPreference = $workPreference,
           c.expectedSalary = $expectedSalary,
           c.linkedin = $linkedin,
           c.github = $github,
           c.portfolio = $portfolio,
           c.updatedAt = datetime()
       WITH c
       // Link Desired Role node if present
       FOREACH (roleName IN CASE WHEN $desiredRole IS NOT NULL AND $desiredRole <> '' THEN [$desiredRole] ELSE [] END |
         MERGE (r:JobRole {name: roleName})
         ON CREATE SET r.id = 'ROLE_' + $roleRandId
         MERGE (c)-[:INTERESTED_IN]->(r)
       )
       // Link Preferred Location node if present
       FOREACH (locName IN CASE WHEN $city IS NOT NULL AND $city <> '' THEN [$city] ELSE [] END |
         MERGE (l:Location {name: locName})
         ON CREATE SET l.id = 'LOC_' + $locRandId
         MERGE (c)-[:PREFERS_LOCATION]->(l)
       )`,
      {
        candidateId,
        name: name ? name.trim() : null,
        phone: phone || '',
        fullLocation,
        city: city || '',
        country: country || '',
        title: title || desiredRole || '',
        expNum,
        summary: summary || '',
        company: company || '',
        desiredRole: desiredRole || '',
        prefRolesArray,
        prefLocsArray,
        workPreference: workPreference || 'Remote / Hybrid',
        expectedSalary: expectedSalary || '',
        linkedin: linkedin || '',
        github: github || '',
        portfolio: portfolio || '',
        roleRandId: crypto.randomUUID().slice(0, 6),
        locRandId: crypto.randomUUID().slice(0, 6)
      }
    );

    return await getCandidateById(candidateId);
  } finally {
    await session.close();
  }
}

async function addCandidateSkill(candidateId, { skillName, proficiency, yearsExperience, category, description }) {
  if (!skillName || !skillName.trim()) {
    throw { status: 400, message: 'Skill name is required.' };
  }

  const cleanName = skillName.trim();
  const prof = proficiency || 'Intermediate';
  const years = parseFloat(yearsExperience) || 1.0;
  const cat = category || 'General Skills';
  const desc = description || `Proficiency in ${cleanName}`;

  const session = getSession('WRITE');
  try {
    // 1. Look for existing skill node case-insensitively or create new
    const skillCheck = await session.run(
      `MATCH (s:Skill) WHERE toLower(s.name) = toLower($cleanName) RETURN s.id AS id, s.name AS name LIMIT 1`,
      { cleanName }
    );

    let skillId;
    let actualName = cleanName;

    if (skillCheck.records.length > 0) {
      skillId = skillCheck.records[0].get('id');
      actualName = skillCheck.records[0].get('name');
    } else {
      skillId = 'S_' + crypto.randomUUID().slice(0, 8);
      await session.run(
        `CREATE (s:Skill {
           id: $skillId,
           name: $actualName,
           category: $cat,
           description: $desc
         })`,
        { skillId, actualName, cat, desc }
      );
    }

    // 2. Connect candidate to skill with proficiency and experience
    await session.run(
      `MATCH (c:Candidate {id: $candidateId})
       MATCH (s:Skill {id: $skillId})
       MERGE (c)-[hs:HAS_SKILL]->(s)
       SET hs.proficiency = $prof,
           hs.yearsExperience = toFloat($years)`,
      { candidateId, skillId, prof, years }
    );

    return {
      id: skillId,
      name: actualName,
      category: cat,
      description: desc,
      proficiency: prof,
      yearsExperience: years
    };
  } finally {
    await session.close();
  }
}

async function removeCandidateSkill(candidateId, skillId) {
  const session = getSession('WRITE');
  try {
    await session.run(
      `MATCH (c:Candidate {id: $candidateId})-[hs:HAS_SKILL]->(s:Skill)
       WHERE s.id = $skillId OR toLower(s.name) = toLower($skillId)
       DELETE hs`,
      { candidateId, skillId }
    );
    return { success: true, message: 'Skill removed from candidate profile.' };
  } finally {
    await session.close();
  }
}

async function updateCandidateSkill(candidateId, skillId, { proficiency, yearsExperience }) {
  const session = getSession('WRITE');
  try {
    const prof = proficiency || 'Intermediate';
    const years = parseFloat(yearsExperience) || 1.0;

    await session.run(
      `MATCH (c:Candidate {id: $candidateId})-[hs:HAS_SKILL]->(s:Skill)
       WHERE s.id = $skillId OR toLower(s.name) = toLower($skillId)
       SET hs.proficiency = $prof,
           hs.yearsExperience = toFloat($years)`,
      { candidateId, skillId, prof, years }
    );

    return { id: skillId, proficiency: prof, yearsExperience: years };
  } finally {
    await session.close();
  }
}

async function applyToJob(candidateId, jobId, { coverNote } = {}) {
  const session = getSession('WRITE');
  try {
    // Check if job exists
    const jobCheck = await session.run(
      `MATCH (j:Job {id: $jobId}) RETURN j.id AS id, j.title AS title`,
      { jobId }
    );

    if (jobCheck.records.length === 0) {
      throw { status: 404, message: 'Job opening not found.' };
    }

    // Check if already applied
    const appCheck = await session.run(
      `MATCH (c:Candidate {id: $candidateId})-[app:APPLIED_TO]->(j:Job {id: $jobId})
       RETURN app.applicationId AS applicationId, app.status AS status`,
      { candidateId, jobId }
    );

    if (appCheck.records.length > 0) {
      throw { status: 409, message: 'You have already submitted an application for this position.' };
    }

    const applicationId = 'APP_' + crypto.randomUUID().slice(0, 8);
    const appliedAt = new Date().toISOString();

    await session.run(
      `MATCH (c:Candidate {id: $candidateId})
       MATCH (j:Job {id: $jobId})
       CREATE (c)-[app:APPLIED_TO {
         applicationId: $applicationId,
         appliedAt: datetime(),
         appliedAtStr: $appliedAt,
         status: 'Applied',
         coverNote: $coverNote
       }]->(j)`,
      {
        candidateId,
        jobId,
        applicationId,
        appliedAt,
        coverNote: coverNote || ''
      }
    );

    return {
      applicationId,
      jobId,
      status: 'Applied',
      appliedAt,
      message: 'Application submitted successfully!'
    };
  } finally {
    await session.close();
  }
}

async function getCandidateApplications(candidateId) {
  const session = getSession('READ');
  try {
    const result = await session.run(
      `MATCH (c:Candidate {id: $candidateId})-[app:APPLIED_TO]->(j:Job)
       OPTIONAL MATCH (j)-[:POSTED_BY]->(co:Company)
       RETURN app.applicationId AS applicationId, app.status AS status, 
              app.appliedAtStr AS appliedAt, app.coverNote AS coverNote,
              j.id AS jobId, j.title AS jobTitle, j.location AS location, 
              j.employmentType AS employmentType, co.name AS companyName
       ORDER BY app.appliedAt DESC`,
      { candidateId }
    );

    return result.records.map(r => ({
      applicationId: r.get('applicationId'),
      status: r.get('status') || 'Applied',
      appliedAt: r.get('appliedAt') || new Date().toISOString(),
      coverNote: r.get('coverNote') || '',
      jobId: r.get('jobId'),
      jobTitle: r.get('jobTitle'),
      location: r.get('location') || 'Remote',
      employmentType: r.get('employmentType') || 'Full-time',
      companyName: r.get('companyName') || 'Company'
    }));
  } finally {
    await session.close();
  }
}

async function getSimilarCandidates(candidateId) {
  const session = getSession('READ');
  try {
    const result = await session.run(similarCandidatesQuery, { candidateId });
    return result.records.map(record => ({
      id: record.get('id'),
      name: record.get('name'),
      title: record.get('title'),
      sharedSkillsCount: record.get('sharedSkillsCount').toNumber(),
      sharedSkills: record.get('sharedSkills')
    }));
  } finally {
    await session.close();
  }
}

module.exports = {
  getAllCandidates,
  getCandidateById,
  getCandidateSkills,
  updateCandidateProfile,
  addCandidateSkill,
  removeCandidateSkill,
  updateCandidateSkill,
  applyToJob,
  getCandidateApplications,
  getSimilarCandidates
};
