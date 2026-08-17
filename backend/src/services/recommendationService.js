const { getSession } = require('../db/neo4j');
const fs = require('fs');
const path = require('path');

// Load stored Cypher queries
const recommendationsQueryPath = path.join(__dirname, '../../../cypher/recommendations.cypher');
const skillGapQueryPath = path.join(__dirname, '../../../cypher/skill-gap.cypher');

const recommendationsQuery = fs.readFileSync(recommendationsQueryPath, 'utf8');
const skillGapQuery = fs.readFileSync(skillGapQueryPath, 'utf8');

async function getJobRecommendations(candidateId) {
  const session = getSession('READ');
  try {
    const result = await session.run(recommendationsQuery, { candidateId });
    return result.records.map(record => {
      // Map Neo4j integers and lists
      const rawBridges = record.get('bridges') || [];
      const bridges = rawBridges.map(b => ({
        missingSkill: b.missingSkill,
        bridgeSkill: b.bridgeSkill
      }));

      return {
        jobId: record.get('jobId'),
        title: record.get('title'),
        company: record.get('company'),
        matchPercentage: Math.round(record.get('matchPercentage').toNumber()),
        matchingSkills: record.get('matchingSkills'),
        missingSkills: record.get('missingSkills'),
        bridges: bridges
      };
    });
  } finally {
    await session.close();
  }
}

async function getSkillGapAnalysis(candidateId, jobId) {
  const session = getSession('READ');
  try {
    const result = await session.run(skillGapQuery, { candidateId, jobId });
    if (result.records.length === 0) return null;
    
    const record = result.records[0];
    
    const rawBridges = record.get('bridges') || [];
    const bridges = rawBridges.map(b => ({
      missingSkill: b.missingSkill,
      bridgeSkill: b.bridgeSkill
    }));

    return {
      candidateName: record.get('candidateName'),
      jobTitle: record.get('jobTitle'),
      companyName: record.get('companyName'),
      matchPercentage: Math.round(record.get('matchPercentage').toNumber()),
      matchingSkills: record.get('matchingSkills'),
      missingSkills: record.get('missingSkills'),
      bridges: bridges
    };
  } finally {
    await session.close();
  }
}

module.exports = {
  getJobRecommendations,
  getSkillGapAnalysis
};
