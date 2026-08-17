// Find candidates who share skills with the given candidate, ordered by shared count
MATCH (c:Candidate {id: $candidateId})-[:HAS_SKILL]->(s:Skill)<-[:HAS_SKILL]-(other:Candidate)
WHERE c <> other
RETURN other.id AS id, other.name AS name, other.title AS title, count(s) AS sharedSkillsCount, collect(s.name) AS sharedSkills
ORDER BY sharedSkillsCount DESC, other.name ASC
LIMIT 5
