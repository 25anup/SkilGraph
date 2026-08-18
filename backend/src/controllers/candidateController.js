const candidateService = require('../services/candidateService');
const recommendationService = require('../services/recommendationService');
const matchingService = require('../services/matchingService');

async function getCandidates(req, res, next) {
  try {
    const candidates = await candidateService.getAllCandidates();
    res.json(candidates);
  } catch (error) {
    next(error);
  }
}

async function getCandidateById(req, res, next) {
  try {
    const { id } = req.params;
    const candidate = await candidateService.getCandidateById(id);
    if (!candidate) {
      return res.status(404).json({ error: 'CandidateNotFound', message: `Candidate with ID ${id} not found.` });
    }
    res.json(candidate);
  } catch (error) {
    next(error);
  }
}

async function getCandidateSkills(req, res, next) {
  try {
    const { id } = req.params;
    const skills = await candidateService.getCandidateSkills(id);
    res.json(skills);
  } catch (error) {
    next(error);
  }
}

async function getRecommendations(req, res, next) {
  try {
    const { id } = req.params;
    const candidate = await candidateService.getCandidateById(id);
    if (!candidate) {
      return res.status(404).json({ error: 'CandidateNotFound', message: `Candidate with ID ${id} not found.` });
    }
    const recommendations = await recommendationService.getJobRecommendations(id);
    res.json({
      candidate: {
        id: candidate.id,
        name: candidate.name,
        title: candidate.title || candidate.desiredRole
      },
      recommendations
    });
  } catch (error) {
    next(error);
  }
}

async function getSkillGap(req, res, next) {
  try {
    const { candidateId, jobId } = req.params;
    const analysis = await recommendationService.getSkillGapAnalysis(candidateId, jobId);
    if (!analysis) {
      return res.status(404).json({ 
        error: 'AnalysisNotFound', 
        message: 'Could not compute skill gap. Ensure both candidate and job exist.' 
      });
    }
    res.json(analysis);
  } catch (error) {
    next(error);
  }
}

async function getSimilarCandidates(req, res, next) {
  try {
    const { id } = req.params;
    const similar = await candidateService.getSimilarCandidates(id);
    res.json(similar);
  } catch (error) {
    next(error);
  }
}

// ---------------- Authenticated Candidate Endpoints ----------------

async function getMyProfile(req, res, next) {
  try {
    const candidateId = req.user.candidateId;
    if (!candidateId) {
      return res.status(400).json({ error: 'BadRequest', message: 'Candidate profile not associated with user.' });
    }
    const profile = await candidateService.getCandidateById(candidateId);
    if (!profile) {
      return res.status(404).json({ error: 'NotFound', message: 'Profile not found.' });
    }
    res.json(profile);
  } catch (error) {
    next(error);
  }
}

async function updateMyProfile(req, res, next) {
  try {
    const candidateId = req.user.candidateId;
    if (!candidateId) {
      return res.status(400).json({ error: 'BadRequest', message: 'Candidate profile not associated with user.' });
    }
    const updated = await candidateService.updateCandidateProfile(candidateId, req.body);
    res.json(updated);
  } catch (error) {
    next(error);
  }
}

async function getMySkills(req, res, next) {
  try {
    const candidateId = req.user.candidateId;
    const skills = await candidateService.getCandidateSkills(candidateId);
    res.json(skills);
  } catch (error) {
    next(error);
  }
}

async function addMySkill(req, res, next) {
  try {
    const candidateId = req.user.candidateId;
    const { skillName, proficiency, yearsExperience, category, description } = req.body;
    const addedSkill = await candidateService.addCandidateSkill(candidateId, {
      skillName,
      proficiency,
      yearsExperience,
      category,
      description
    });
    res.status(201).json(addedSkill);
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ error: 'Error', message: error.message });
    }
    next(error);
  }
}

async function updateMySkill(req, res, next) {
  try {
    const candidateId = req.user.candidateId;
    const { skillId } = req.params;
    const { proficiency, yearsExperience } = req.body;
    const updated = await candidateService.updateCandidateSkill(candidateId, skillId, { proficiency, yearsExperience });
    res.json(updated);
  } catch (error) {
    next(error);
  }
}

async function removeMySkill(req, res, next) {
  try {
    const candidateId = req.user.candidateId;
    const { skillId } = req.params;
    const result = await candidateService.removeCandidateSkill(candidateId, skillId);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function applyToJob(req, res, next) {
  try {
    const candidateId = req.user.candidateId;
    const { jobId } = req.params;
    const { coverNote } = req.body;
    const result = await candidateService.applyToJob(candidateId, jobId, { coverNote });
    res.status(201).json(result);
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ error: 'ApplicationError', message: error.message });
    }
    next(error);
  }
}

async function getMyApplications(req, res, next) {
  try {
    const candidateId = req.user.candidateId;
    const apps = await candidateService.getCandidateApplications(candidateId);
    res.json(apps);
  } catch (error) {
    next(error);
  }
}

async function getMyRecommendations(req, res, next) {
  try {
    const candidateId = req.user.candidateId;
    const recs = await matchingService.getRecommendedJobsForCandidate(candidateId);
    res.json(recs);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getCandidates,
  getCandidateById,
  getCandidateSkills,
  getRecommendations,
  getSkillGap,
  getSimilarCandidates,
  getMyProfile,
  updateMyProfile,
  getMySkills,
  addMySkill,
  updateMySkill,
  removeMySkill,
  applyToJob,
  getMyApplications,
  getMyRecommendations
};
