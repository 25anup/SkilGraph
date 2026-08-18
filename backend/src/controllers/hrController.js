const hrService = require('../services/hrService');

async function createJob(req, res, next) {
  try {
    const hrUserId = req.user.id;
    const job = await hrService.createJob(hrUserId, req.body);
    res.status(201).json(job);
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ error: 'JobError', message: error.message });
    }
    next(error);
  }
}

async function updateJob(req, res, next) {
  try {
    const hrUserId = req.user.id;
    const { id } = req.params;
    const job = await hrService.updateJob(hrUserId, id, req.body);
    res.json(job);
  } catch (error) {
    next(error);
  }
}

async function closeJob(req, res, next) {
  try {
    const hrUserId = req.user.id;
    const { id } = req.params;
    const result = await hrService.closeJob(hrUserId, id);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function getHrJobs(req, res, next) {
  try {
    const hrUserId = req.user.id;
    const jobs = await hrService.getHrJobs(hrUserId);
    res.json(jobs);
  } catch (error) {
    next(error);
  }
}

async function getBestCandidatesForJob(req, res, next) {
  try {
    const { jobId } = req.params;
    const candidates = await hrService.getBestCandidatesForJob(jobId);
    res.json(candidates);
  } catch (error) {
    next(error);
  }
}

async function getJobApplications(req, res, next) {
  try {
    const { jobId } = req.params;
    const applications = await hrService.getJobApplications(jobId);
    res.json(applications);
  } catch (error) {
    next(error);
  }
}

async function updateApplicationStatus(req, res, next) {
  try {
    const { applicationId } = req.params;
    const { status } = req.body;
    const result = await hrService.updateApplicationStatus(applicationId, status);
    res.json(result);
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ error: 'StatusError', message: error.message });
    }
    next(error);
  }
}

async function searchCandidates(req, res, next) {
  try {
    const { query, skill, role, location, minExperience } = req.query;
    const candidates = await hrService.searchCandidates({ query, skill, role, location, minExperience });
    res.json(candidates);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createJob,
  updateJob,
  closeJob,
  getHrJobs,
  getBestCandidatesForJob,
  getJobApplications,
  updateApplicationStatus,
  searchCandidates
};
