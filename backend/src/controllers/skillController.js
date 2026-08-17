const skillService = require('../services/skillService');

async function getSkills(req, res, next) {
  try {
    const skills = await skillService.getAllSkills();
    res.json(skills);
  } catch (error) {
    next(error);
  }
}

async function getSkillById(req, res, next) {
  try {
    const { id } = req.params;
    const skill = await skillService.getSkillById(id);
    if (!skill) {
      return res.status(404).json({ error: 'SkillNotFound', message: `Skill with ID ${id} not found.` });
    }
    res.json(skill);
  } catch (error) {
    next(error);
  }
}

async function getRelatedSkills(req, res, next) {
  try {
    const { id } = req.params;
    const skill = await skillService.getSkillById(id);
    if (!skill) {
      return res.status(404).json({ error: 'SkillNotFound', message: `Skill with ID ${id} not found.` });
    }
    const related = await skillService.getRelatedSkills(id);
    res.json({
      skill,
      related
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getSkills,
  getSkillById,
  getRelatedSkills
};
