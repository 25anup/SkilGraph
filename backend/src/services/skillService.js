const { getSession } = require('../db/neo4j');
const fs = require('fs');
const path = require('path');

// Load stored Cypher query
const relatedSkillsQueryPath = path.join(__dirname, '../../../cypher/related-skills.cypher');
const relatedSkillsQuery = fs.readFileSync(relatedSkillsQueryPath, 'utf8');

async function getAllSkills() {
  const session = getSession('READ');
  try {
    const result = await session.run(
      `MATCH (s:Skill)
       RETURN s.id AS id, s.name AS name, s.category AS category, s.description AS description
       ORDER BY s.name ASC`
    );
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

async function getSkillById(skillId) {
  const session = getSession('READ');
  try {
    const result = await session.run(
      `MATCH (s:Skill {id: $skillId})
       RETURN s.id AS id, s.name AS name, s.category AS category, s.description AS description`,
      { skillId }
    );
    if (result.records.length === 0) return null;
    const record = result.records[0];
    return {
      id: record.get('id'),
      name: record.get('name'),
      category: record.get('category'),
      description: record.get('description')
    };
  } finally {
    await session.close();
  }
}

async function getRelatedSkills(skillId) {
  const session = getSession('READ');
  try {
    const result = await session.run(relatedSkillsQuery, { skillId });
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

module.exports = {
  getAllSkills,
  getSkillById,
  getRelatedSkills
};
