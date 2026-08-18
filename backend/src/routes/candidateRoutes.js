const express = require('express');
const router = express.Router();
const candidateController = require('../controllers/candidateController');
const { requireAuth, requireRole } = require('../middleware/authMiddleware');

// Authenticated candidate profile and actions (must come before /:id)
router.get('/me/profile', requireAuth, requireRole('candidate'), candidateController.getMyProfile);
router.put('/me/profile', requireAuth, requireRole('candidate'), candidateController.updateMyProfile);
router.get('/me/skills', requireAuth, requireRole('candidate'), candidateController.getMySkills);
router.post('/me/skills', requireAuth, requireRole('candidate'), candidateController.addMySkill);
router.put('/me/skills/:skillId', requireAuth, requireRole('candidate'), candidateController.updateMySkill);
router.delete('/me/skills/:skillId', requireAuth, requireRole('candidate'), candidateController.removeMySkill);
router.post('/me/apply/:jobId', requireAuth, requireRole('candidate'), candidateController.applyToJob);
router.get('/me/applications', requireAuth, requireRole('candidate'), candidateController.getMyApplications);
router.get('/me/recommendations', requireAuth, requireRole('candidate'), candidateController.getMyRecommendations);

// Public / Demo candidate resource endpoints
router.get('/', candidateController.getCandidates);
router.get('/:id', candidateController.getCandidateById);
router.get('/:id/skills', candidateController.getCandidateSkills);
router.get('/:id/recommendations', candidateController.getRecommendations);
router.get('/:candidateId/jobs/:jobId/skill-gap', candidateController.getSkillGap);
router.get('/:id/similar', candidateController.getSimilarCandidates);

module.exports = router;
