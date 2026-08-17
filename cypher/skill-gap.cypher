// Analyze the skill gap between a specific candidate and job
MATCH (c:Candidate {id: $candidateId})
MATCH (j:Job {id: $jobId})-[:POSTED_BY]->(co:Company)
MATCH (j)-[:REQUIRES]->(req:Skill)
WITH c, j, co, collect(req) AS reqSkills, count(req) AS totalRequired

// Find direct skills candidate has
OPTIONAL MATCH (c)-[:HAS_SKILL]->(hasDirect:Skill)
WITH c, j, co, reqSkills, totalRequired, collect(hasDirect) AS directSkills

// Identify matching and missing skills
WITH c, j, co, reqSkills, totalRequired, directSkills,
     [s IN reqSkills WHERE s IN directSkills] AS matchingSkills,
     [s IN reqSkills WHERE NOT s IN directSkills] AS missingSkills

// Find candidate skills related to the missing required skills to bridge the gap
UNWIND (CASE WHEN size(missingSkills) > 0 THEN missingSkills ELSE [null] END) AS missing
OPTIONAL MATCH (c)-[:HAS_SKILL]->(hasRel:Skill)-[:RELATED_TO*1..2]-(missing)
WHERE missing IS NOT NULL AND hasRel IS NOT NULL AND NOT hasRel IN matchingSkills
WITH c, j, co, totalRequired, matchingSkills, missingSkills,
     collect(DISTINCT {missingSkill: missing.name, bridgeSkill: hasRel.name}) AS bridgesRaw

WITH c.name AS candidateName, j.title AS jobTitle, co.name AS companyName, totalRequired,
     [s IN matchingSkills | s.name] AS matchingSkills,
     [s IN missingSkills | s.name] AS missingSkills,
     [b IN bridgesRaw WHERE b.bridgeSkill IS NOT NULL | b] AS bridges

WITH candidateName, jobTitle, companyName, matchingSkills, missingSkills, bridges,
     CASE WHEN totalRequired > 0 THEN (size(matchingSkills) * 100) / totalRequired ELSE 0 END AS matchPercentage

RETURN candidateName, jobTitle, companyName, matchPercentage, matchingSkills, missingSkills, bridges
