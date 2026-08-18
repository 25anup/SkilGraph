const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { requireAuth } = require('../middleware/authMiddleware');

router.post('/candidate/signup', authController.signupCandidate);
router.post('/candidate/login', authController.loginCandidate);

router.post('/hr/signup', authController.signupHr);
router.post('/hr/login', authController.loginHr);

router.get('/me', requireAuth, authController.getMe);

module.exports = router;
