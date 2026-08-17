const { getSession } = require('../db/neo4j');

async function getCompanies(req, res, next) {
  const session = getSession('READ');
  try {
    const result = await session.run(
      `MATCH (c:Company)
       OPTIONAL MATCH (c)-[:USES_TECHNOLOGY]->(t:Technology)
       RETURN c.id AS id, c.name AS name, c.industry AS industry, 
              c.location AS location, c.website AS website, collect(t.name) AS technologies
       ORDER BY c.name ASC`
    );
    const companies = result.records.map(record => ({
      id: record.get('id'),
      name: record.get('name'),
      industry: record.get('industry'),
      location: record.get('location'),
      website: record.get('website'),
      technologies: record.get('technologies')
    }));
    res.json(companies);
  } catch (error) {
    next(error);
  } finally {
    await session.close();
  }
}

async function getCompanyById(req, res, next) {
  const session = getSession('READ');
  try {
    const { id } = req.params;
    const result = await session.run(
      `MATCH (c:Company {id: $id})
       OPTIONAL MATCH (c)-[:USES_TECHNOLOGY]->(t:Technology)
       RETURN c.id AS id, c.name AS name, c.industry AS industry, 
              c.location AS location, c.website AS website, collect(t.name) AS technologies`,
      { id }
    );
    if (result.records.length === 0) {
      return res.status(404).json({ error: 'CompanyNotFound', message: `Company with ID ${id} not found.` });
    }
    const record = result.records[0];
    res.json({
      id: record.get('id'),
      name: record.get('name'),
      industry: record.get('industry'),
      location: record.get('location'),
      website: record.get('website'),
      technologies: record.get('technologies')
    });
  } catch (error) {
    next(error);
  } finally {
    await session.close();
  }
}

module.exports = {
  getCompanies,
  getCompanyById
};
