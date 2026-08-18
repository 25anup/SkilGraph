const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { getSession } = require('../db/neo4j');
const config = require('../config/env');

function generateToken(payload) {
  return jwt.sign(payload, config.JWT_SECRET, { expiresIn: '7d' });
}

/**
 * Candidate Signup
 */
async function signupCandidate({ name, email, password }) {
  if (!name || !email || !password) {
    throw { status: 400, message: 'Full name, email, and password are required.' };
  }

  const cleanEmail = email.trim().toLowerCase();
  const session = getSession('WRITE');
  try {
    // Check if email already exists in User or Candidate nodes
    const existingCheck = await session.run(
      `MATCH (u:User {email: $email}) RETURN u.id AS id
       UNION
       MATCH (c:Candidate {email: $email}) RETURN c.id AS id`,
      { email: cleanEmail }
    );

    if (existingCheck.records.length > 0) {
      throw { status: 409, message: 'An account with this email address already exists.' };
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const userId = 'USR_' + crypto.randomUUID().slice(0, 8);
    const candidateId = 'CAND_' + crypto.randomUUID().slice(0, 8);

    await session.run(
      `CREATE (u:User {
         id: $userId,
         email: $email,
         passwordHash: $passwordHash,
         role: 'candidate',
         name: $name,
         createdAt: datetime()
       })
       CREATE (c:Candidate {
         id: $candidateId,
         name: $name,
         email: $email,
         experienceYears: 0.0,
         location: '',
         city: '',
         country: '',
         title: '',
         summary: '',
         company: '',
         desiredRole: '',
         preferredRoles: [],
         preferredLocations: [],
         workPreference: 'Remote / Hybrid',
         expectedSalary: '',
         linkedin: '',
         github: '',
         portfolio: '',
         isDynamic: true,
         createdAt: datetime()
       })
       CREATE (u)-[:HAS_PROFILE]->(c)`,
      { userId, candidateId, email: cleanEmail, passwordHash, name: name.trim() }
    );

    const userObj = {
      id: userId,
      email: cleanEmail,
      name: name.trim(),
      role: 'candidate',
      candidateId
    };

    const token = generateToken(userObj);
    return { token, user: userObj };
  } finally {
    await session.close();
  }
}

/**
 * Candidate Login
 */
async function loginCandidate({ email, password }) {
  if (!email || !password) {
    throw { status: 400, message: 'Email and password are required.' };
  }

  const cleanEmail = email.trim().toLowerCase();
  const session = getSession('WRITE');
  try {
    // 1. Try finding registered User node with role candidate
    const userResult = await session.run(
      `MATCH (u:User {email: $email, role: 'candidate'})-[:HAS_PROFILE]->(c:Candidate)
       RETURN u.id AS userId, u.email AS email, u.passwordHash AS passwordHash, u.name AS name, c.id AS candidateId`,
      { email: cleanEmail }
    );

    if (userResult.records.length > 0) {
      const record = userResult.records[0];
      const passwordHash = record.get('passwordHash');
      const isMatch = await bcrypt.compare(password, passwordHash);
      if (!isMatch) {
        throw { status: 401, message: 'Invalid email or password.' };
      }

      const userObj = {
        id: record.get('userId'),
        email: record.get('email'),
        name: record.get('name'),
        role: 'candidate',
        candidateId: record.get('candidateId')
      };
      const token = generateToken(userObj);
      return { token, user: userObj };
    }

    // 2. Fallback check for seeded candidate (e.g. C001 anup@example.com) for demo convenience
    const seededCandidateResult = await session.run(
      `MATCH (c:Candidate {email: $email})
       RETURN c.id AS candidateId, c.name AS name, c.email AS email`,
      { email: cleanEmail }
    );

    if (seededCandidateResult.records.length > 0) {
      const cand = seededCandidateResult.records[0];
      const candidateId = cand.get('candidateId');
      const candName = cand.get('name');

      // Auto-create/link a User node for this seeded candidate
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(password, salt);
      const userId = 'USR_' + crypto.randomUUID().slice(0, 8);

      await session.run(
        `MATCH (c:Candidate {id: $candidateId})
         MERGE (u:User {email: $email, role: 'candidate'})
         ON CREATE SET u.id = $userId, u.passwordHash = $passwordHash, u.name = $name, u.createdAt = datetime()
         ON MATCH SET u.passwordHash = $passwordHash
         MERGE (u)-[:HAS_PROFILE]->(c)`,
        { candidateId, email: cleanEmail, userId, passwordHash, name: candName }
      );

      const userObj = {
        id: userId,
        email: cleanEmail,
        name: candName,
        role: 'candidate',
        candidateId
      };
      const token = generateToken(userObj);
      return { token, user: userObj };
    }

    throw { status: 401, message: 'Invalid email or password.' };
  } finally {
    await session.close();
  }
}

/**
 * HR Signup
 */
async function signupHr({ name, email, password, companyName }) {
  if (!name || !email || !password) {
    throw { status: 400, message: 'Name, email, and password are required.' };
  }

  const cleanEmail = email.trim().toLowerCase();
  const session = getSession('WRITE');
  try {
    const existingCheck = await session.run(
      `MATCH (u:User {email: $email}) RETURN u.id AS id`,
      { email: cleanEmail }
    );

    if (existingCheck.records.length > 0) {
      throw { status: 409, message: 'An account with this email address already exists.' };
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    const userId = 'HR_' + crypto.randomUUID().slice(0, 8);
    const cleanCompany = (companyName || 'SkillGraph Hiring Partner').trim();

    await session.run(
      `CREATE (u:User {
         id: $userId,
         email: $email,
         passwordHash: $passwordHash,
         role: 'hr',
         name: $name,
         companyName: $companyName,
         createdAt: datetime()
       })
       MERGE (comp:Company {name: $companyName})
       ON CREATE SET comp.id = 'COM_' + $randId, comp.industry = 'Technology', comp.location = 'Global'
       CREATE (u)-[:REPRESENTS_COMPANY]->(comp)`,
      {
        userId,
        email: cleanEmail,
        passwordHash,
        name: name.trim(),
        companyName: cleanCompany,
        randId: crypto.randomUUID().slice(0, 6)
      }
    );

    const userObj = {
      id: userId,
      email: cleanEmail,
      name: name.trim(),
      role: 'hr',
      companyName: cleanCompany
    };

    const token = generateToken(userObj);
    return { token, user: userObj };
  } finally {
    await session.close();
  }
}

/**
 * HR Login
 */
async function loginHr({ email, password }) {
  if (!email || !password) {
    throw { status: 400, message: 'Email and password are required.' };
  }

  const cleanEmail = email.trim().toLowerCase();
  const session = getSession('WRITE');
  try {
    const userResult = await session.run(
      `MATCH (u:User {email: $email, role: 'hr'})
       RETURN u.id AS userId, u.email AS email, u.passwordHash AS passwordHash, u.name AS name, u.companyName AS companyName`,
      { email: cleanEmail }
    );

    if (userResult.records.length === 0) {
      // Demo convenience: if demo HR account login e.g. hr@technova.io
      if (cleanEmail === 'hr@technova.io' || cleanEmail === 'recruiter@skillgraph.io') {
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);
        const userId = 'HR_DEMO';
        const hrName = cleanEmail === 'hr@technova.io' ? 'Sarah Jenkins (TechNova)' : 'Alex Vance (Recruiter)';
        const compName = cleanEmail === 'hr@technova.io' ? 'TechNova' : 'SkillGraph Talent';

        await session.run(
          `MERGE (u:User {email: $email, role: 'hr'})
           ON CREATE SET u.id = $userId, u.passwordHash = $passwordHash, u.name = $name, u.companyName = $companyName, u.createdAt = datetime()
           ON MATCH SET u.passwordHash = $passwordHash`,
          { email: cleanEmail, userId, passwordHash, name: hrName, companyName: compName }
        );

        const userObj = { id: userId, email: cleanEmail, name: hrName, role: 'hr', companyName: compName };
        return { token: generateToken(userObj), user: userObj };
      }
      throw { status: 401, message: 'Invalid HR credentials.' };
    }

    const record = userResult.records[0];
    const passwordHash = record.get('passwordHash');
    const isMatch = await bcrypt.compare(password, passwordHash);
    if (!isMatch) {
      throw { status: 401, message: 'Invalid HR credentials.' };
    }

    const userObj = {
      id: record.get('userId'),
      email: record.get('email'),
      name: record.get('name'),
      role: 'hr',
      companyName: record.get('companyName') || 'Partner Company'
    };

    const token = generateToken(userObj);
    return { token, user: userObj };
  } finally {
    await session.close();
  }
}

/**
 * Get current authenticated user profile
 */
async function getCurrentUser(userId) {
  const session = getSession('READ');
  try {
    const result = await session.run(
      `MATCH (u:User {id: $userId})
       OPTIONAL MATCH (u)-[:HAS_PROFILE]->(c:Candidate)
       RETURN u.id AS id, u.email AS email, u.role AS role, u.name AS name, u.companyName AS companyName, c.id AS candidateId`,
      { userId }
    );

    if (result.records.length === 0) return null;
    const rec = result.records[0];
    return {
      id: rec.get('id'),
      email: rec.get('email'),
      role: rec.get('role'),
      name: rec.get('name'),
      companyName: rec.get('companyName'),
      candidateId: rec.get('candidateId')
    };
  } finally {
    await session.close();
  }
}

module.exports = {
  signupCandidate,
  loginCandidate,
  signupHr,
  loginHr,
  getCurrentUser
};
