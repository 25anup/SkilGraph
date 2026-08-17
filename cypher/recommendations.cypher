// Find jobs recommended for a candidate based on direct and related skills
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

// Find bridge skills (candidate skills that are related to missing required skills)
UNWIND (CASE WHEN size(missingSkills) > 0 THEN missingSkills ELSE [null] END) AS missing
OPTIONAL MATCH (c)-[:HAS_SKILL]->(hasRel:Skill)-[:RELATED_TO*1..2]-(missing)
WHERE missing IS NOT NULL AND hasRel IS NOT NULL AND NOT hasRel IN matchingSkills
WITH j, co, totalRequired, matchingSkills, missingSkills,
     collect(DISTINCT {missingSkill: missing.name, bridgeSkill: hasRel.name}) AS bridgesRaw

WITH j.id AS jobId, j.title AS title, co.name AS company, totalRequired,
     [s IN matchingSkills | s.name] AS matchingSkills,
     [s IN missingSkills | s.name] AS missingSkills,
     [b IN bridgesRaw WHERE b.bridgeSkill IS NOT NULL | b] AS bridges

// Calculate match score
WITH jobId, title, company, totalRequired, matchingSkills, missingSkills, bridges,
     CASE WHEN totalRequired > 0 THEN (size(matchingSkills) * 100) / totalRequired ELSE 0 END AS matchPercentage

RETURN jobId, title, company, matchPercentage, matchingSkills, missingSkills, bridges
ORDER BY matchPercentage DESC, title ASC
