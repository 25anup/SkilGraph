const { getSession } = require('../db/neo4j');
const crypto = require('crypto');
const matchingService = require('./matchingService');

/**
 * Helper to ensure a skill node exists without duplicates
 */
async function getOrCreateSkill(session, skillName, category = 'General Skills') {
  const cleanName = skillName.trim();
  const res = await session.run(
    `MATCH (s:Skill) WHERE toLower(s.name) = toLower($cleanName) RETURN s.id AS id, s.name AS name LIMIT 1`,
    { cleanName }
  );

  if (res.records.length > 0) {
    return {
      id: res.records[0].get('id'),
      name: res.records[0].get('name')
    };
  }

  const newId = 'S_' + crypto.randomUUID().slice(0, 8);
  await session.run(
    `CREATE (s:Skill {
       id: $newId,
       name: $cleanName,
       category: $category,
       description: 'Required skill for role'
     })`,
    { newId, cleanName, category }
  );

  return { id: newId, name: cleanName };
}

/**
 * HR creates a new job opening
 */
async function createJob(hrUserId, jobData) {
  const {
    title,
    roleName,
    companyName,
    description,
    experienceMin,
    experienceMax,
    location,
    city,
    country,
    workMode,
    employmentType,
    salaryRange,
    requiredSkills = [],
    preferredSkills = []
  } = jobData;

  if (!title || !companyName) {
    throw { status: 400, message: 'Job title and Company name are required.' };
  }

  const jobId = 'J_' + crypto.randomUUID().slice(0, 8);
  const fullLocation = location || [city, country].filter(Boolean).join(', ') || 'Remote';
  const minExp = parseFloat(experienceMin) || 0.0;
  const maxExp = parseFloat(experienceMax) || (minExp + 3.0);
  const cleanWorkMode = workMode || 'Hybrid';
  const cleanEmpType = employmentType || 'Full-time';

  const session = getSession('WRITE');
  try {
    // 1. Create Job node and link to User (HR)
    await session.run(
      `CREATE (j:Job {
         id: $jobId,
         title: $title,
         roleName: $roleName,
         description: $description,
         experienceMin: toFloat($minExp),
         experienceMax: toFloat($maxExp),
         location: $fullLocation,
         city: $city,
         country: $country,
         workMode: $cleanWorkMode,
         employmentType: $cleanEmpType,
         salaryRange: $salaryRange,
         status: 'Active',
         isDynamic: true,
         createdAt: datetime()
       })
       WITH j
       MATCH (u:User {id: $hrUserId})
       MERGE (u)-[:POSTED_JOB]->(j)`,
      {
        jobId,
        title: title.trim(),
        roleName: (roleName || title).trim(),
        description: description || `Exciting opportunity for a ${title}.`,
        minExp,
        maxExp,
        fullLocation,
        city: city || '',
        country: country || '',
        cleanWorkMode,
        cleanEmpType,
        salaryRange: salaryRange || 'Competitive',
        hrUserId
      }
    );

    // 2. Link or create Company
    const cleanCompany = companyName.trim();
    await session.run(
      `MATCH (j:Job {id: $jobId})
       MERGE (co:Company {name: $cleanCompany})
       ON CREATE SET co.id = 'COM_' + $randId, co.industry = 'Software & Technology', co.location = $fullLocation
       MERGE (j)-[:POSTED_BY]->(co)`,
      { jobId, cleanCompany, fullLocation, randId: crypto.randomUUID().slice(0, 6) }
    );

    // 3. Link JobRole if provided
    if (roleName && roleName.trim()) {
      await session.run(
        `MATCH (j:Job {id: $jobId})
         MERGE (r:JobRole {name: $roleName})
         ON CREATE SET r.id = 'ROLE_' + $randId
         MERGE (j)-[:HAS_ROLE]->(r)`,
        { jobId, roleName: roleName.trim(), randId: crypto.randomUUID().slice(0, 6) }
      );
    }

    // 4. Link Location
    if (city && city.trim()) {
      await session.run(
        `MATCH (j:Job {id: $jobId})
         MERGE (l:Location {name: $city})
         ON CREATE SET l.id = 'LOC_' + $randId
         MERGE (j)-[:LOCATED_IN]->(l)`,
        { jobId, city: city.trim(), randId: crypto.randomUUID().slice(0, 6) }
      );
    }

    // 5. Connect Required Skills
    for (const skillItem of requiredSkills) {
      const skillName = typeof skillItem === 'string' ? skillItem : skillItem.name;
      if (skillName && skillName.trim()) {
        const skill = await getOrCreateSkill(session, skillName);
        await session.run(
          `MATCH (j:Job {id: $jobId})
           MATCH (s:Skill {id: $skillId})
           MERGE (j)-[:REQUIRES]->(s)
           MERGE (j)-[:REQUIRES_SKILL]->(s)`,
          { jobId, skillId: skill.id }
        );
      }
    }

    // 6. Connect Preferred Skills
    for (const skillItem of preferredSkills) {
      const skillName = typeof skillItem === 'string' ? skillItem : skillItem.name;
      if (skillName && skillName.trim()) {
        const skill = await getOrCreateSkill(session, skillName);
        await session.run(
          `MATCH (j:Job {id: $jobId})
           MATCH (s:Skill {id: $skillId})
           MERGE (j)-[:PREFERS_SKILL]->(s)
           MERGE (j)-[:PREFERS]->(s)`,
          { jobId, skillId: skill.id }
        );
      }
    }

    return await getJobDetailsForHr(jobId);
  } finally {
    await session.close();
  }
}

/**
 * HR updates an existing job
 */
async function updateJob(hrUserId, jobId, jobData) {
  const {
    title,
    roleName,
    companyName,
    description,
    experienceMin,
    experienceMax,
    location,
    city,
    country,
    workMode,
    employmentType,
    salaryRange,
    status,
    requiredSkills = [],
    preferredSkills = []
  } = jobData;

  const session = getSession('WRITE');
  try {
    const fullLocation = location || [city, country].filter(Boolean).join(', ') || 'Remote';
    const minExp = parseFloat(experienceMin) || 0.0;
    const maxExp = parseFloat(experienceMax) || 5.0;

    await session.run(
      `MATCH (j:Job {id: $jobId})
       SET j.title = COALESCE($title, j.title),
           j.roleName = COALESCE($roleName, j.roleName),
           j.description = COALESCE($description, j.description),
           j.experienceMin = toFloat($minExp),
           j.experienceMax = toFloat($maxExp),
           j.location = $fullLocation,
           j.workMode = COALESCE($workMode, j.workMode),
           j.employmentType = COALESCE($employmentType, j.employmentType),
           j.salaryRange = COALESCE($salaryRange, j.salaryRange),
           j.status = COALESCE($status, j.status),
           j.updatedAt = datetime()`,
      {
        jobId,
        title: title || null,
        roleName: roleName || null,
        description: description || null,
        minExp,
        maxExp,
        fullLocation: fullLocation || null,
        workMode: workMode || null,
        employmentType: employmentType || null,
        salaryRange: salaryRange || null,
        status: status || null
      }
    );

    // If skills are explicitly provided, reset relations and re-link
    if (Array.isArray(requiredSkills)) {
      await session.run(
        `MATCH (j:Job {id: $jobId})-[r:REQUIRES|REQUIRES_SKILL]->() DELETE r`,
        { jobId }
      );
      for (const skillItem of requiredSkills) {
        const skillName = typeof skillItem === 'string' ? skillItem : skillItem.name;
        if (skillName && skillName.trim()) {
          const skill = await getOrCreateSkill(session, skillName);
          await session.run(
            `MATCH (j:Job {id: $jobId})
             MATCH (s:Skill {id: $skillId})
             MERGE (j)-[:REQUIRES]->(s)
             MERGE (j)-[:REQUIRES_SKILL]->(s)`,
            { jobId, skillId: skill.id }
          );
        }
      }
    }

    if (Array.isArray(preferredSkills)) {
      await session.run(
        `MATCH (j:Job {id: $jobId})-[r:PREFERS|PREFERS_SKILL]->() DELETE r`,
        { jobId }
      );
      for (const skillItem of preferredSkills) {
        const skillName = typeof skillItem === 'string' ? skillItem : skillItem.name;
        if (skillName && skillName.trim()) {
          const skill = await getOrCreateSkill(session, skillName);
          await session.run(
            `MATCH (j:Job {id: $jobId})
             MATCH (s:Skill {id: $skillId})
             MERGE (j)-[:PREFERS_SKILL]->(s)
             MERGE (j)-[:PREFERS]->(s)`,
            { jobId, skillId: skill.id }
          );
        }
      }
    }

    return await getJobDetailsForHr(jobId);
  } finally {
    await session.close();
  }
}

/**
 * Close a job opening
 */
async function closeJob(hrUserId, jobId) {
  const session = getSession('WRITE');
  try {
    await session.run(
      `MATCH (j:Job {id: $jobId})
       SET j.status = 'Closed', j.updatedAt = datetime()`,
      { jobId }
    );
    return { success: true, message: 'Job closed successfully.' };
  } finally {
    await session.close();
  }
}

/**
 * Fetch detailed job info for HR
 */
async function getJobDetailsForHr(jobId) {
  const session = getSession('READ');
  try {
    const result = await session.run(
      `MATCH (j:Job {id: $jobId})
       OPTIONAL MATCH (j)-[:POSTED_BY]->(co:Company)
       OPTIONAL MATCH (j)-[:REQUIRES|REQUIRES_SKILL]->(rs:Skill)
       OPTIONAL MATCH (j)-[:PREFERS|PREFERS_SKILL]->(ps:Skill)
       OPTIONAL MATCH (c:Candidate)-[app:APPLIED_TO]->(j)
       RETURN j, co, 
              collect(DISTINCT rs.name) AS requiredSkills, 
              collect(DISTINCT ps.name) AS preferredSkills,
              count(DISTINCT app) AS applicationCount`,
      { jobId }
    );

    if (result.records.length === 0) return null;
    const r = result.records[0];
    const j = r.get('j').properties;
    const co = r.get('co') ? r.get('co').properties : { name: 'Company' };

    return {
      id: j.id,
      title: j.title,
      roleName: j.roleName || j.title,
      description: j.description,
      experienceMin: j.experienceMin !== null ? parseFloat(j.experienceMin) : 0,
      experienceMax: j.experienceMax !== null ? parseFloat(j.experienceMax) : 5,
      location: j.location,
      workMode: j.workMode || 'Hybrid',
      employmentType: j.employmentType || 'Full-time',
      salaryRange: j.salaryRange || 'Competitive',
      status: j.status || 'Active',
      companyName: co.name,
      companyId: co.id,
      requiredSkills: r.get('requiredSkills') || [],
      preferredSkills: r.get('preferredSkills') || [],
      applicationCount: r.get('applicationCount') ? r.get('applicationCount').toNumber() : 0
    };
  } finally {
    await session.close();
  }
}

/**
 * Fetch all jobs for HR dashboard (including application counts and best match counts)
 */
async function getHrJobs(hrUserId) {
  const session = getSession('READ');
  try {
    // Match jobs posted by this user OR all jobs if user is general HR
    const result = await session.run(
      `MATCH (j:Job)
       OPTIONAL MATCH (j)-[:POSTED_BY]->(co:Company)
       OPTIONAL MATCH (j)-[:REQUIRES|REQUIRES_SKILL]->(rs:Skill)
       OPTIONAL MATCH (j)-[:PREFERS|PREFERS_SKILL]->(ps:Skill)
       OPTIONAL MATCH (c:Candidate)-[app:APPLIED_TO]->(j)
       RETURN j, co, 
              collect(DISTINCT rs.name) AS requiredSkills, 
              collect(DISTINCT ps.name) AS preferredSkills,
              count(DISTINCT app) AS applicationCount
       ORDER BY j.createdAt DESC, j.title ASC`
    );

    return result.records.map(r => {
      const j = r.get('j').properties;
      const co = r.get('co') ? r.get('co').properties : { name: 'Direct' };
      return {
        id: j.id,
        title: j.title,
        roleName: j.roleName || j.title,
        description: j.description,
        experienceMin: j.experienceMin !== null ? parseFloat(j.experienceMin) : 0,
        experienceMax: j.experienceMax !== null ? parseFloat(j.experienceMax) : 5,
        location: j.location,
        workMode: j.workMode || 'Hybrid',
        employmentType: j.employmentType || 'Full-time',
        salaryRange: j.salaryRange || 'Competitive',
        status: j.status || 'Active',
        companyName: co.name,
        companyId: co.id,
        requiredSkills: r.get('requiredSkills') || [],
        preferredSkills: r.get('preferredSkills') || [],
        applicationCount: r.get('applicationCount') ? r.get('applicationCount').toNumber() : 0
      };
    });
  } finally {
    await session.close();
  }
}

/**
 * Get applications for a specific job
 */
async function getJobApplications(jobId) {
  const session = getSession('READ');
  try {
    const result = await session.run(
      `MATCH (c:Candidate)-[app:APPLIED_TO]->(j:Job {id: $jobId})
       OPTIONAL MATCH (c)-[hs:HAS_SKILL]->(s:Skill)
       RETURN c, app, collect(DISTINCT s.name) AS candidateSkills
       ORDER BY app.appliedAt DESC`,
      { jobId }
    );

    const applications = [];
    for (const r of result.records) {
      const c = r.get('c').properties;
      const app = r.get('app').properties;
      const candSkills = r.get('candidateSkills') || [];

      // Calculate real-time match breakdown
      const match = await matchingService.calculateCandidateJobMatch(c.id, jobId);

      applications.push({
        applicationId: app.applicationId,
        status: app.status || 'Applied',
        appliedAt: app.appliedAtStr || app.appliedAt || new Date().toISOString(),
        coverNote: app.coverNote || '',
        candidate: {
          id: c.id,
          name: c.name,
          email: c.email,
          phone: c.phone || '',
          title: c.title || c.desiredRole,
          location: c.location || c.city || 'Remote',
          experienceYears: c.experienceYears !== null ? parseFloat(c.experienceYears) : 0,
          skills: candSkills
        },
        match: match || { matchPercentage: 0, recommendation: 'Pending' }
      });
    }

    return applications;
  } finally {
    await session.close();
  }
}

/**
 * Update application status (Applied -> Under Review -> Shortlisted -> Interview -> Rejected -> Hired)
 */
async function updateApplicationStatus(applicationId, status) {
  const validStatuses = ['Applied', 'Under Review', 'Shortlisted', 'Interview', 'Rejected', 'Hired'];
  if (!validStatuses.includes(status)) {
    throw { status: 400, message: `Invalid status. Must be one of: ${validStatuses.join(', ')}` };
  }

  const session = getSession('WRITE');
  try {
    const result = await session.run(
      `MATCH (c:Candidate)-[app:APPLIED_TO {applicationId: $applicationId}]->(j:Job)
       SET app.status = $status, app.updatedAt = datetime()
       RETURN app.applicationId AS applicationId, app.status AS status, c.name AS candidateName, j.title AS jobTitle`,
      { applicationId, status }
    );

    if (result.records.length === 0) {
      throw { status: 404, message: 'Application not found.' };
    }

    const r = result.records[0];
    return {
      applicationId: r.get('applicationId'),
      status: r.get('status'),
      candidateName: r.get('candidateName'),
      jobTitle: r.get('jobTitle'),
      message: `Status updated to ${status}`
    };
  } finally {
    await session.close();
  }
}

/**
 * Dynamic candidate search for HR (by name, skill, role, location, experience)
 */
async function searchCandidates({ query, skill, role, location, minExperience }) {
  const session = getSession('READ');
  try {
    const cleanQuery = (query || '').toLowerCase().trim();
    const cleanSkill = (skill || '').toLowerCase().trim();
    const cleanRole = (role || '').toLowerCase().trim();
    const cleanLoc = (location || '').toLowerCase().trim();
    const minExp = parseFloat(minExperience) || 0;

    const cypher = `
      MATCH (c:Candidate)
      OPTIONAL MATCH (c)-[hs:HAS_SKILL]->(s:Skill)
      WITH c, collect({
        id: s.id,
        name: s.name,
        category: s.category,
        proficiency: hs.proficiency,
        yearsExperience: hs.yearsExperience
      }) AS skills
      WHERE ($cleanQuery = '' OR toLower(c.name) CONTAINS $cleanQuery OR toLower(c.title) CONTAINS $cleanQuery OR toLower(c.summary) CONTAINS $cleanQuery)
        AND ($cleanSkill = '' OR any(sk IN skills WHERE toLower(sk.name) CONTAINS $cleanSkill))
        AND ($cleanRole = '' OR toLower(c.desiredRole) CONTAINS $cleanRole OR toLower(c.title) CONTAINS $cleanRole)
        AND ($cleanLoc = '' OR toLower(c.location) CONTAINS $cleanLoc OR toLower(c.city) CONTAINS $cleanLoc)
        AND (c.experienceYears >= $minExp)
      RETURN c, skills
      ORDER BY c.name ASC
    `;

    const result = await session.run(cypher, {
      cleanQuery,
      cleanSkill,
      cleanRole,
      cleanLoc,
      minExp
    });

    return result.records.map(r => {
      const c = r.get('c').properties;
      const rawSkills = r.get('skills') || [];
      const skills = rawSkills.filter(s => s && s.id && s.name);

      return {
        id: c.id,
        name: c.name,
        email: c.email,
        phone: c.phone || '',
        title: c.title || c.desiredRole || 'Candidate',
        desiredRole: c.desiredRole,
        location: c.location || c.city || 'Remote',
        experienceYears: c.experienceYears !== null ? parseFloat(c.experienceYears) : 0,
        summary: c.summary,
        skillsCount: skills.length,
        skills
      };
    });
  } finally {
    await session.close();
  }
}

module.exports = {
  createJob,
  updateJob,
  closeJob,
  getJobDetailsForHr,
  getHrJobs,
  getBestCandidatesForJob: matchingService.getBestCandidatesForJob,
  getJobApplications,
  updateApplicationStatus,
  searchCandidates
};
