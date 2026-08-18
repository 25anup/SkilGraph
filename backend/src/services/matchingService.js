const { getSession } = require('../db/neo4j');

/**
 * Normalizes text for comparison
 */
function normalize(str) {
  return (str || '').toLowerCase().trim();
}

/**
 * Helper to calculate the multi-factor match score and detailed breakdown
 */
function computeMatchBreakdown({
  candidate,
  job,
  candidateSkills, // [{ id, name, proficiency, yearsExperience }]
  requiredSkills,  // [{ id, name }]
  preferredSkills, // [{ id, name }]
  bridgeRelations  // [{ missingSkill, bridgeSkill }]
}) {
  const candSkillNames = candidateSkills.map(s => s.name);
  const candSkillSet = new Set(candSkillNames.map(normalize));

  // 1. Required Skills (Weight: 50%)
  const matchedRequired = [];
  const missingRequired = [];

  requiredSkills.forEach(req => {
    if (candSkillSet.has(normalize(req.name))) {
      matchedRequired.push(req.name);
    } else {
      missingRequired.push(req.name);
    }
  });

  const totalRequiredCount = requiredSkills.length;
  let requiredScore = 0;
  let directReqScore = 0;
  let bridgeReqScore = 0;

  if (totalRequiredCount === 0) {
    requiredScore = 50; // Neutral if no required skills specified
  } else {
    const directRatio = matchedRequired.length / totalRequiredCount;
    directReqScore = directRatio * 50;

    // Bridge credit: for missing skills that have a related bridge skill candidate possesses
    const validBridges = [];
    const missingBridged = new Set();

    bridgeRelations.forEach(b => {
      if (missingRequired.some(m => normalize(m) === normalize(b.missingSkill)) &&
          candSkillSet.has(normalize(b.bridgeSkill))) {
        validBridges.push(b);
        missingBridged.add(normalize(b.missingSkill));
      }
    });

    // Award up to 25% of the per-skill weight for bridged skills
    const perSkillWeight = 50 / totalRequiredCount;
    bridgeReqScore = missingBridged.size * (perSkillWeight * 0.35);
    requiredScore = Math.min(50, directReqScore + bridgeReqScore);
  }

  // 2. Preferred Skills (Weight: 15%)
  const matchedPreferred = [];
  const missingPreferred = [];

  preferredSkills.forEach(pref => {
    if (candSkillSet.has(normalize(pref.name))) {
      matchedPreferred.push(pref.name);
    } else {
      missingPreferred.push(pref.name);
    }
  });

  let preferredScore = 15; // default full if none specified
  if (preferredSkills.length > 0) {
    const prefRatio = matchedPreferred.length / preferredSkills.length;
    preferredScore = prefRatio * 15;
  }

  // 3. Experience Match (Weight: 15%)
  const candExp = parseFloat(candidate.experienceYears) || 0;
  const minExp = job.experienceMin !== null && job.experienceMin !== undefined ? parseFloat(job.experienceMin) : 0;
  const maxExp = job.experienceMax !== null && job.experienceMax !== undefined ? parseFloat(job.experienceMax) : 99;

  let experienceScore = 15;
  let expMatched = true;
  let expLabel = 'Experience requirement met';

  if (minExp > 0 || maxExp < 99) {
    if (candExp >= minExp && candExp <= maxExp + 2) {
      experienceScore = 15;
      expMatched = true;
      expLabel = `${candExp} yrs fits required range (${minExp}–${maxExp} yrs)`;
    } else if (candExp >= minExp - 1) {
      experienceScore = 10;
      expMatched = true;
      expLabel = `${candExp} yrs is close to minimum (${minExp} yrs)`;
    } else if (candExp < minExp) {
      const ratio = Math.max(0.2, candExp / Math.max(1, minExp));
      experienceScore = Math.round(ratio * 15 * 10) / 10;
      expMatched = false;
      expLabel = `${candExp} yrs is below minimum requirement of ${minExp} yrs`;
    } else {
      experienceScore = 12;
      expMatched = true;
      expLabel = `${candExp} yrs exceeds standard range (${minExp}–${maxExp} yrs)`;
    }
  }

  // 4. Job Role Alignment (Weight: 10%)
  const candRole = normalize(candidate.desiredRole || candidate.title || '');
  const candPreferredRoles = (candidate.preferredRoles || []).map(normalize);
  const jobTitle = normalize(job.title || '');
  const jobRole = normalize(job.roleName || job.title || '');

  let roleScore = 0;
  let roleMatched = false;
  let roleLabel = 'General profile alignment';

  if (candRole && (jobTitle.includes(candRole) || candRole.includes(jobTitle) || jobRole.includes(candRole))) {
    roleScore = 10;
    roleMatched = true;
    roleLabel = `Role perfectly matches desired role (${candidate.desiredRole || candidate.title})`;
  } else if (candPreferredRoles.some(r => jobTitle.includes(r) || jobRole.includes(r) || r.includes(jobTitle))) {
    roleScore = 10;
    roleMatched = true;
    roleLabel = `Role aligns with candidate's preferred roles`;
  } else if (candRole && (jobTitle.split(' ').some(w => w.length > 2 && candRole.includes(w)))) {
    roleScore = 7;
    roleMatched = true;
    roleLabel = `Partial keyword match with candidate specialization`;
  } else {
    roleScore = 4;
    roleMatched = false;
    roleLabel = `Different functional role domain`;
  }

  // 5. Location & Work Mode (Weight: 10%)
  const jobLocation = normalize(job.location || '');
  const jobWorkMode = normalize(job.workMode || '');
  const candLocation = normalize(candidate.location || candidate.city || '');
  const candWorkPref = normalize(candidate.workPreference || '');
  const candPrefLocs = (candidate.preferredLocations || []).map(normalize);

  let locationScore = 10;
  let locationMatched = true;
  let locationLabel = 'Compatible location / work arrangement';

  const isJobRemote = jobLocation.includes('remote') || jobWorkMode.includes('remote');
  const isCandRemote = candWorkPref.includes('remote');

  if (isJobRemote || isCandRemote) {
    locationScore = 10;
    locationMatched = true;
    locationLabel = 'Remote / Flexible work arrangement';
  } else if (candLocation && (jobLocation.includes(candLocation) || candLocation.includes(jobLocation))) {
    locationScore = 10;
    locationMatched = true;
    locationLabel = `Location match (${candidate.location || candidate.city})`;
  } else if (candPrefLocs.some(l => jobLocation.includes(l) || l.includes(jobLocation))) {
    locationScore = 10;
    locationMatched = true;
    locationLabel = `Matches candidate preferred locations`;
  } else if (!candLocation || !jobLocation) {
    locationScore = 8;
    locationMatched = true;
    locationLabel = 'Open location preference';
  } else {
    locationScore = 4;
    locationMatched = false;
    locationLabel = `Location differs (${candidate.location || 'Not set'} vs ${job.location})`;
  }

  // Calculate Total Weighted Percentage (0 - 100)
  const totalScore = Math.min(100, Math.round(requiredScore + preferredScore + experienceScore + roleScore + locationScore));

  let recommendation = 'Low Match';
  if (totalScore >= 85) {
    recommendation = 'Strong Match';
  } else if (totalScore >= 70) {
    recommendation = 'Good Match';
  } else if (totalScore >= 50) {
    recommendation = 'Moderate Match';
  }

  return {
    matchPercentage: totalScore,
    recommendation,
    matchedRequiredSkills: matchedRequired,
    missingRequiredSkills: missingRequired,
    matchedPreferredSkills: matchedPreferred,
    missingPreferredSkills: missingPreferred,
    bridges: bridgeRelations.filter(b => missingRequired.includes(b.missingSkill)),
    experienceMatch: {
      matched: expMatched,
      candidateYears: candExp,
      requiredMin: minExp,
      requiredMax: maxExp,
      score: Math.round(experienceScore),
      label: expLabel
    },
    roleMatch: {
      matched: roleMatched,
      candidateRole: candidate.desiredRole || candidate.title || 'Generalist',
      jobRole: job.roleName || job.title,
      score: Math.round(roleScore),
      label: roleLabel
    },
    locationMatch: {
      matched: locationMatched,
      candidateLocation: candidate.location || candidate.city || 'Flexible',
      jobLocation: job.location || 'Unspecified',
      workMode: job.workMode || 'Hybrid / On-site',
      score: Math.round(locationScore),
      label: locationLabel
    },
    scoringBreakdown: {
      requiredSkillsScore: Math.round(requiredScore * 10) / 10,
      preferredSkillsScore: Math.round(preferredScore * 10) / 10,
      experienceScore: Math.round(experienceScore * 10) / 10,
      roleScore: Math.round(roleScore * 10) / 10,
      locationScore: Math.round(locationScore * 10) / 10,
      totalScore
    }
  };
}

/**
 * Calculates match between a specific candidate and a specific job
 */
async function calculateCandidateJobMatch(candidateId, jobId) {
  const session = getSession('READ');
  try {
    // 1. Fetch Candidate with skills
    const candResult = await session.run(
      `MATCH (c:Candidate {id: $candidateId})
       OPTIONAL MATCH (c)-[hs:HAS_SKILL]->(s:Skill)
       RETURN c, collect({
         id: s.id,
         name: s.name,
         category: s.category,
         proficiency: hs.proficiency,
         yearsExperience: hs.yearsExperience
       }) AS skills`,
      { candidateId }
    );

    if (candResult.records.length === 0) return null;
    const candRecord = candResult.records[0];
    const candidateProps = candRecord.get('c').properties;
    const rawCandSkills = candRecord.get('skills') || [];
    const candidateSkills = rawCandSkills.filter(s => s.id && s.name);

    // 2. Fetch Job with Required and Preferred skills, Company, and Role
    const jobResult = await session.run(
      `MATCH (j:Job {id: $jobId})
       OPTIONAL MATCH (j)-[:POSTED_BY]->(co:Company)
       OPTIONAL MATCH (j)-[:REQUIRES|REQUIRES_SKILL]->(rs:Skill)
       OPTIONAL MATCH (j)-[:PREFERS|PREFERS_SKILL]->(ps:Skill)
       RETURN j, co, collect(DISTINCT rs) AS reqSkills, collect(DISTINCT ps) AS prefSkills`,
      { jobId }
    );

    if (jobResult.records.length === 0) return null;
    const jobRecord = jobResult.records[0];
    const jobProps = jobRecord.get('j').properties;
    const companyProps = jobRecord.get('co') ? jobRecord.get('co').properties : { name: 'Direct Hire' };
    const rawReqSkills = jobRecord.get('reqSkills') || [];
    const rawPrefSkills = jobRecord.get('prefSkills') || [];

    const requiredSkills = rawReqSkills.filter(s => s && s.properties).map(s => ({
      id: s.properties.id,
      name: s.properties.name
    }));

    const preferredSkills = rawPrefSkills.filter(s => s && s.properties).map(s => ({
      id: s.properties.id,
      name: s.properties.name
    }));

    // 3. Query Multi-hop Bridge Skills (:RELATED_TO*1..2)
    const bridgeResult = await session.run(
      `MATCH (c:Candidate {id: $candidateId})-[:HAS_SKILL]->(hasRel:Skill)-[:RELATED_TO*1..2]-(missing:Skill)
       MATCH (j:Job {id: $jobId})-[:REQUIRES|REQUIRES_SKILL]->(missing)
       WHERE NOT (c)-[:HAS_SKILL]->(missing)
       RETURN DISTINCT missing.name AS missingSkill, hasRel.name AS bridgeSkill`,
      { candidateId, jobId }
    );

    const bridgeRelations = bridgeResult.records.map(r => ({
      missingSkill: r.get('missingSkill'),
      bridgeSkill: r.get('bridgeSkill')
    }));

    const breakdown = computeMatchBreakdown({
      candidate: candidateProps,
      job: { ...jobProps, companyName: companyProps.name },
      candidateSkills,
      requiredSkills,
      preferredSkills,
      bridgeRelations
    });

    return {
      candidateId: candidateProps.id,
      candidateName: candidateProps.name,
      candidateTitle: candidateProps.title || candidateProps.desiredRole,
      jobId: jobProps.id,
      jobTitle: jobProps.title,
      companyName: companyProps.name,
      ...breakdown
    };
  } finally {
    await session.close();
  }
}

/**
 * Get recommended jobs for a candidate (sorted by match percentage DESC)
 */
async function getRecommendedJobsForCandidate(candidateId) {
  const session = getSession('READ');
  try {
    // Fetch candidate
    const candResult = await session.run(
      `MATCH (c:Candidate {id: $candidateId})
       OPTIONAL MATCH (c)-[hs:HAS_SKILL]->(s:Skill)
       RETURN c, collect({
         id: s.id,
         name: s.name,
         category: s.category,
         proficiency: hs.proficiency,
         yearsExperience: hs.yearsExperience
       }) AS skills`,
      { candidateId }
    );

    if (candResult.records.length === 0) return [];
    const candRecord = candResult.records[0];
    const candidateProps = candRecord.get('c').properties;
    const rawCandSkills = candRecord.get('skills') || [];
    const candidateSkills = rawCandSkills.filter(s => s.id && s.name);

    // Fetch all active jobs with required/preferred skills and company
    const jobsResult = await session.run(
      `MATCH (j:Job)
       WHERE j.status IS NULL OR j.status = 'Active' OR j.status = 'active'
       OPTIONAL MATCH (j)-[:POSTED_BY]->(co:Company)
       OPTIONAL MATCH (j)-[:REQUIRES|REQUIRES_SKILL]->(rs:Skill)
       OPTIONAL MATCH (j)-[:PREFERS|PREFERS_SKILL]->(ps:Skill)
       RETURN j, co, collect(DISTINCT rs) AS reqSkills, collect(DISTINCT ps) AS prefSkills`
    );

    // Fetch all bridge relationships for candidate
    const bridgeResult = await session.run(
      `MATCH (c:Candidate {id: $candidateId})-[:HAS_SKILL]->(hasRel:Skill)-[:RELATED_TO*1..2]-(missing:Skill)
       RETURN DISTINCT missing.name AS missingSkill, hasRel.name AS bridgeSkill`,
      { candidateId }
    );

    const allBridges = bridgeResult.records.map(r => ({
      missingSkill: r.get('missingSkill'),
      bridgeSkill: r.get('bridgeSkill')
    }));

    const recommendations = [];

    for (const record of jobsResult.records) {
      const jobProps = record.get('j').properties;
      const companyProps = record.get('co') ? record.get('co').properties : { name: 'Direct Hire' };
      const rawReqSkills = record.get('reqSkills') || [];
      const rawPrefSkills = record.get('prefSkills') || [];

      const requiredSkills = rawReqSkills.filter(s => s && s.properties).map(s => ({
        id: s.properties.id,
        name: s.properties.name
      }));

      const preferredSkills = rawPrefSkills.filter(s => s && s.properties).map(s => ({
        id: s.properties.id,
        name: s.properties.name
      }));

      const breakdown = computeMatchBreakdown({
        candidate: candidateProps,
        job: { ...jobProps, companyName: companyProps.name },
        candidateSkills,
        requiredSkills,
        preferredSkills,
        bridgeRelations: allBridges
      });

      recommendations.push({
        jobId: jobProps.id,
        title: jobProps.title,
        description: jobProps.description,
        location: jobProps.location,
        workMode: jobProps.workMode,
        employmentType: jobProps.employmentType,
        experienceMin: jobProps.experienceMin,
        experienceMax: jobProps.experienceMax,
        salaryRange: jobProps.salaryRange,
        company: companyProps.name,
        companyId: companyProps.id,
        requiredSkills: requiredSkills.map(s => s.name),
        preferredSkills: preferredSkills.map(s => s.name),
        ...breakdown
      });
    }

    // Sort by match percentage DESC, then title ASC
    return recommendations.sort((a, b) => b.matchPercentage - a.matchPercentage || a.title.localeCompare(b.title));
  } finally {
    await session.close();
  }
}

/**
 * Get best matching candidates for a job (sorted by match percentage DESC)
 */
async function getBestCandidatesForJob(jobId) {
  const session = getSession('READ');
  try {
    // 1. Fetch Job
    const jobResult = await session.run(
      `MATCH (j:Job {id: $jobId})
       OPTIONAL MATCH (j)-[:POSTED_BY]->(co:Company)
       OPTIONAL MATCH (j)-[:REQUIRES|REQUIRES_SKILL]->(rs:Skill)
       OPTIONAL MATCH (j)-[:PREFERS|PREFERS_SKILL]->(ps:Skill)
       RETURN j, co, collect(DISTINCT rs) AS reqSkills, collect(DISTINCT ps) AS prefSkills`,
      { jobId }
    );

    if (jobResult.records.length === 0) return [];
    const jobRecord = jobResult.records[0];
    const jobProps = jobRecord.get('j').properties;
    const companyProps = jobRecord.get('co') ? jobRecord.get('co').properties : { name: 'Direct Hire' };
    const rawReqSkills = jobRecord.get('reqSkills') || [];
    const rawPrefSkills = jobRecord.get('prefSkills') || [];

    const requiredSkills = rawReqSkills.filter(s => s && s.properties).map(s => ({
      id: s.properties.id,
      name: s.properties.name
    }));

    const preferredSkills = rawPrefSkills.filter(s => s && s.properties).map(s => ({
      id: s.properties.id,
      name: s.properties.name
    }));

    // 2. Fetch all candidates with skills
    const candResult = await session.run(
      `MATCH (c:Candidate)
       OPTIONAL MATCH (c)-[hs:HAS_SKILL]->(s:Skill)
       RETURN c, collect({
         id: s.id,
         name: s.name,
         category: s.category,
         proficiency: hs.proficiency,
         yearsExperience: hs.yearsExperience
       }) AS skills`
    );

    // 3. Fetch bridge relations for all candidates against this job's required skills
    const bridgeResult = await session.run(
      `MATCH (c:Candidate)-[:HAS_SKILL]->(hasRel:Skill)-[:RELATED_TO*1..2]-(missing:Skill)
       MATCH (j:Job {id: $jobId})-[:REQUIRES|REQUIRES_SKILL]->(missing)
       WHERE NOT (c)-[:HAS_SKILL]->(missing)
       RETURN c.id AS candidateId, missing.name AS missingSkill, hasRel.name AS bridgeSkill`,
      { jobId }
    );

    const bridgeMap = new Map();
    bridgeResult.records.forEach(r => {
      const cid = r.get('candidateId');
      if (!bridgeMap.has(cid)) bridgeMap.set(cid, []);
      bridgeMap.get(cid).push({
        missingSkill: r.get('missingSkill'),
        bridgeSkill: r.get('bridgeSkill')
      });
    });

    const candidateMatches = [];

    for (const record of candResult.records) {
      const candidateProps = record.get('c').properties;
      const rawCandSkills = record.get('skills') || [];
      const candidateSkills = rawCandSkills.filter(s => s.id && s.name);
      const bridges = bridgeMap.get(candidateProps.id) || [];

      const breakdown = computeMatchBreakdown({
        candidate: candidateProps,
        job: { ...jobProps, companyName: companyProps.name },
        candidateSkills,
        requiredSkills,
        preferredSkills,
        bridgeRelations: bridges
      });

      candidateMatches.push({
        candidateId: candidateProps.id,
        name: candidateProps.name,
        email: candidateProps.email,
        title: candidateProps.title || candidateProps.desiredRole || 'Candidate',
        location: candidateProps.location || candidateProps.city || 'Not specified',
        experienceYears: candidateProps.experienceYears || 0,
        skillsCount: candidateSkills.length,
        candidateSkills: candidateSkills.map(s => s.name),
        ...breakdown
      });
    }

    // Sort by match percentage DESC, then name ASC
    return candidateMatches.sort((a, b) => b.matchPercentage - a.matchPercentage || a.name.localeCompare(b.name));
  } finally {
    await session.close();
  }
}

module.exports = {
  calculateCandidateJobMatch,
  getRecommendedJobsForCandidate,
  getBestCandidatesForJob,
  computeMatchBreakdown
};
