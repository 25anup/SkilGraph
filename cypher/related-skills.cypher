// Find skills related to a specific skill within 1 to 2 hops
MATCH (s:Skill {id: $skillId})-[:RELATED_TO*1..2]-(related:Skill)
WHERE s <> related
RETURN DISTINCT related.id AS id, related.name AS name, related.category AS category, related.description AS description
