const { getSession } = require('../db/neo4j');

async function getAllJobs() {
  const session = getSession('READ');
  try {
    const result = await session.run(
      `MATCH (j:Job)-[:POSTED_BY]->(c:Company)
       OPTIONAL MATCH (j)-[:REQUIRES]->(s:Skill)
       RETURN j.id AS id, j.title AS title, j.description AS description, 
              j.experienceMin AS experienceMin, j.experienceMax AS experienceMax, 
              j.location AS location, j.employmentType AS employmentType, 
              c.name AS companyName, c.id AS companyId, collect(s.name) AS requiredSkills
       ORDER BY j.title ASC`
    );
    return result.records.map(record => ({
      id: record.get('id'),
      title: record.get('title'),
      description: record.get('description'),
      experienceMin: record.get('experienceMin'),
      experienceMax: record.get('experienceMax'),
      location: record.get('location'),
      employmentType: record.get('employmentType'),
      companyName: record.get('companyName'),
      companyId: record.get('companyId'),
      requiredSkills: record.get('requiredSkills')
    }));
  } finally {
    await session.close();
  }
}

async function getJobById(jobId) {
  const session = getSession('READ');
  try {
    const result = await session.run(
      `MATCH (j:Job {id: $jobId})-[:POSTED_BY]->(c:Company)
       OPTIONAL MATCH (j)-[:REQUIRES]->(s:Skill)
       RETURN j.id AS id, j.title AS title, j.description AS description, 
              j.experienceMin AS experienceMin, j.experienceMax AS experienceMax, 
              j.location AS location, j.employmentType AS employmentType, 
              c.name AS companyName, c.id AS companyId, collect(s.name) AS requiredSkills`,
      { jobId }
    );
    if (result.records.length === 0) return null;
    const record = result.records[0];
    return {
      id: record.get('id'),
      title: record.get('title'),
      description: record.get('description'),
      experienceMin: record.get('experienceMin'),
      experienceMax: record.get('experienceMax'),
      location: record.get('location'),
      employmentType: record.get('employmentType'),
      companyName: record.get('companyName'),
      companyId: record.get('companyId'),
      requiredSkills: record.get('requiredSkills')
    };
  } finally {
    await session.close();
  }
}

module.exports = {
  getAllJobs,
  getJobById
};
