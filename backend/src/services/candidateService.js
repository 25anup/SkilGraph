const { getSession } = require('../db/neo4j');
const fs = require('fs');
const path = require('path');

// Load stored Cypher queries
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
       RETURN c.id AS id, c.name AS name, c.email AS email, c.experienceYears AS experienceYears, c.location AS location, c.title AS title, count(s) AS skillCount
       ORDER BY c.name ASC`
    );
    return result.records.map(record => ({
      id: record.get('id'),
      name: record.get('name'),
      email: record.get('email'),
      experienceYears: record.get('experienceYears'),
      location: record.get('location'),
      title: record.get('title'),
      skillCount: record.get('skillCount').toNumber()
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
       RETURN c.id AS id, c.name AS name, c.email AS email, c.experienceYears AS experienceYears, c.location AS location, c.title AS title`,
      { candidateId }
    );
    if (result.records.length === 0) return null;
    const record = result.records[0];
    return {
      id: record.get('id'),
      name: record.get('name'),
      email: record.get('email'),
      experienceYears: record.get('experienceYears'),
      location: record.get('location'),
      title: record.get('title')
    };
  } finally {
    await session.close();
  }
}

async function getCandidateSkills(candidateId) {
  const session = getSession('READ');
  try {
    const result = await session.run(candidateSkillsQuery, { candidateId });
    return result.records.map(record => ({
      id: record.get('id'),
      name: record.get('name'),
      category: record.get('category'),
      description: record.get('description')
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
  getSimilarCandidates
};
