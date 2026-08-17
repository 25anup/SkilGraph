const candidateService = require('../services/candidateService');
const recommendationService = require('../services/recommendationService');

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
    const candidate = await candidateService.getCandidateById(id);
    if (!candidate) {
      return res.status(404).json({ error: 'CandidateNotFound', message: `Candidate with ID ${id} not found.` });
    }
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
        title: candidate.title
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
    res.json({
      candidateId,
      jobId,
      ...analysis
    });
  } catch (error) {
    next(error);
  }
}

async function getSimilarCandidates(req, res, next) {
  try {
    const { id } = req.params;
    const candidate = await candidateService.getCandidateById(id);
    if (!candidate) {
      return res.status(404).json({ error: 'CandidateNotFound', message: `Candidate with ID ${id} not found.` });
    }
    const similar = await candidateService.getSimilarCandidates(id);
    res.json(similar);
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
  getSimilarCandidates
};
