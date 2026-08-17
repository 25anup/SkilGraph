const jobService = require('../services/jobService');

async function getJobs(req, res, next) {
  try {
    const jobs = await jobService.getAllJobs();
    res.json(jobs);
  } catch (error) {
    next(error);
  }
}

async function getJobById(req, res, next) {
  try {
    const { id } = req.params;
    const job = await jobService.getJobById(id);
    if (!job) {
      return res.status(404).json({ error: 'JobNotFound', message: `Job with ID ${id} not found.` });
    }
    res.json(job);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getJobs,
  getJobById
};
