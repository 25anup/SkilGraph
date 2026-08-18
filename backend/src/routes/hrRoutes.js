const express = require('express');
const router = express.Router();
const hrController = require('../controllers/hrController');
const { requireAuth, requireRole } = require('../middleware/authMiddleware');

// All HR routes require authentication and the 'hr' role
router.use(requireAuth, requireRole('hr'));

router.post('/jobs', hrController.createJob);
router.put('/jobs/:id', hrController.updateJob);
router.delete('/jobs/:id', hrController.closeJob);
router.get('/jobs', hrController.getHrJobs);
router.get('/jobs/:jobId/candidates', hrController.getBestCandidatesForJob);
router.get('/jobs/:jobId/applications', hrController.getJobApplications);
router.put('/applications/:applicationId/status', hrController.updateApplicationStatus);
router.get('/search/candidates', hrController.searchCandidates);

module.exports = router;
