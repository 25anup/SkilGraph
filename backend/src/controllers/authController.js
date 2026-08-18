const authService = require('../services/authService');

async function signupCandidate(req, res, next) {
  try {
    const { name, email, password } = req.body;
    const result = await authService.signupCandidate({ name, email, password });
    res.status(201).json(result);
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ error: 'AuthError', message: error.message });
    }
    next(error);
  }
}

async function loginCandidate(req, res, next) {
  try {
    const { email, password } = req.body;
    const result = await authService.loginCandidate({ email, password });
    res.json(result);
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ error: 'AuthError', message: error.message });
    }
    next(error);
  }
}

async function signupHr(req, res, next) {
  try {
    const { name, email, password, companyName } = req.body;
    const result = await authService.signupHr({ name, email, password, companyName });
    res.status(201).json(result);
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ error: 'AuthError', message: error.message });
    }
    next(error);
  }
}

async function loginHr(req, res, next) {
  try {
    const { email, password } = req.body;
    const result = await authService.loginHr({ email, password });
    res.json(result);
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ error: 'AuthError', message: error.message });
    }
    next(error);
  }
}

async function getMe(req, res, next) {
  try {
    const user = await authService.getCurrentUser(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'NotFound', message: 'User profile not found.' });
    }
    res.json({ user });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  signupCandidate,
  loginCandidate,
  signupHr,
  loginHr,
  getMe
};
