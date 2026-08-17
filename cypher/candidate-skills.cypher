// Get all skills associated with a specific candidate
MATCH (c:Candidate {id: $candidateId})-[:HAS_SKILL]->(s:Skill)
RETURN s.id AS id, s.name AS name, s.category AS category, s.description AS description
