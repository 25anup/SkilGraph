const express = require('express');
const router = express.Router();
const candidateController = require('../controllers/candidateController');

// Define candidates resource endpoints
router.get('/', candidateController.getCandidates);
router.get('/:id', candidateController.getCandidateById);
router.get('/:id/skills', candidateController.getCandidateSkills);
router.get('/:id/recommendations', candidateController.getRecommendations);
router.get('/:candidateId/jobs/:jobId/skill-gap', candidateController.getSkillGap);
router.get('/:id/similar', candidateController.getSimilarCandidates);

module.exports = router;
