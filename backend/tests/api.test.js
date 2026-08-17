const request = require('supertest');
const app = require('../src/server');
const db = require('../src/db/neo4j');

// Mock the neo4j module calls
jest.mock('../src/db/neo4j', () => {
  const actualDb = jest.requireActual('../src/db/neo4j');
  return {
    ...actualDb,
    checkConnection: jest.fn(),
    getSession: jest.fn(),
    closeDriver: jest.fn()
  };
});

describe('SkillGraph Backend API Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/health', () => {
    it('should return 200 and connected status when database is online', async () => {
      db.checkConnection.mockResolvedValueOnce(true);

      const res = await request(app).get('/api/health');

      expect(res.statusCode).toEqual(200);
      expect(res.body).toEqual({
        status: 'ok',
        database: 'connected'
      });
      expect(db.checkConnection).toHaveBeenCalledTimes(1);
    });

    it('should return 503 and disconnected status when database is offline', async () => {
      db.checkConnection.mockResolvedValueOnce(false);

      const res = await request(app).get('/api/health');

      expect(res.statusCode).toEqual(503);
      expect(res.body).toEqual({
        status: 'error',
        database: 'disconnected'
      });
    });
  });

  describe('GET /api/candidates', () => {
    it('should fetch candidate lists from the database', async () => {
      // Mock session run result
      const mockRecords = [
        {
          get: (key) => {
            const data = {
              id: 'C001',
              name: 'Anup Tiwari',
              email: 'anup@example.com',
              experienceYears: 1.5,
              location: 'India',
              title: 'QA Automation Tester',
              skillCount: { toNumber: () => 5 }
            };
            return data[key];
          }
        }
      ];

      const mockSession = {
        run: jest.fn().mockResolvedValueOnce({ records: mockRecords }),
        close: jest.fn().mockResolvedValueOnce()
      };
      db.getSession.mockReturnValueOnce(mockSession);

      const res = await request(app).get('/api/candidates');

      expect(res.statusCode).toEqual(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body[0].name).toEqual('Anup Tiwari');
      expect(res.body[0].skillCount).toEqual(5);
      expect(mockSession.run).toHaveBeenCalledWith(expect.stringContaining('MATCH (c:Candidate)'));
      expect(mockSession.close).toHaveBeenCalledTimes(1);
    });
  });

  describe('GET /api/candidates/:id/recommendations', () => {
    it('should calculate and return job recommendations for a candidate', async () => {
      const candidateRecord = {
        get: (key) => {
          const data = {
            id: 'C001',
            name: 'Anup Tiwari',
            email: 'anup@example.com',
            experienceYears: 1.5,
            location: 'India',
            title: 'QA Automation Tester'
          };
          return data[key];
        }
      };

      const mockJobRecords = [
        {
          get: (key) => {
            const data = {
              jobId: 'J001',
              title: 'Automation Tester',
              company: 'TechNova',
              matchPercentage: { toNumber: () => 75 },
              matchingSkills: ['Python', 'Selenium', 'PyTest'],
              missingSkills: ['Playwright'],
              bridges: []
            };
            return data[key];
          }
        }
      ];

      const mockSession = {
        run: jest.fn()
          .mockResolvedValueOnce({ records: [candidateRecord] }) // first query: candidate details
          .mockResolvedValueOnce({ records: mockJobRecords }),    // second query: recommendations
        close: jest.fn().mockResolvedValue()
      };
      db.getSession.mockReturnValue(mockSession);

      const res = await request(app).get('/api/candidates/C001/recommendations');

      expect(res.statusCode).toEqual(200);
      expect(res.body.candidate.name).toEqual('Anup Tiwari');
      expect(res.body.recommendations[0].title).toEqual('Automation Tester');
      expect(res.body.recommendations[0].matchPercentage).toEqual(75);
    });
  });

  describe('GET /api/candidates/:candidateId/jobs/:jobId/skill-gap', () => {
    it('should return skill gap analysis between a candidate and a job', async () => {
      const mockGapRecord = {
        get: (key) => {
          const data = {
            candidateName: 'Anup Tiwari',
            jobTitle: 'Automation Tester',
            companyName: 'TechNova',
            matchPercentage: { toNumber: () => 75 },
            matchingSkills: ['Python', 'Selenium', 'PyTest'],
            missingSkills: ['Playwright'],
            bridges: [{ missingSkill: 'Playwright', bridgeSkill: 'Selenium' }]
          };
          return data[key];
        }
      };

      const mockSession = {
        run: jest.fn().mockResolvedValueOnce({ records: [mockGapRecord] }),
        close: jest.fn().mockResolvedValueOnce()
      };
      db.getSession.mockReturnValueOnce(mockSession);

      const res = await request(app).get('/api/candidates/C001/jobs/J001/skill-gap');

      expect(res.statusCode).toEqual(200);
      expect(res.body.candidateName).toEqual('Anup Tiwari');
      expect(res.body.jobTitle).toEqual('Automation Tester');
      expect(res.body.matchPercentage).toEqual(75);
      expect(res.body.bridges[0].bridgeSkill).toEqual('Selenium');
    });
  });
});
