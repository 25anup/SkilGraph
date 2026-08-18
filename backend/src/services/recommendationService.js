const matchingService = require('./matchingService');

async function getJobRecommendations(candidateId) {
  const recommendations = await matchingService.getRecommendedJobsForCandidate(candidateId);
  return recommendations.map(rec => ({
    jobId: rec.jobId,
    title: rec.title,
    company: rec.company,
    matchPercentage: rec.matchPercentage,
    matchingSkills: rec.matchedRequiredSkills,
    missingSkills: rec.missingRequiredSkills,
    matchedRequiredSkills: rec.matchedRequiredSkills,
    missingRequiredSkills: rec.missingRequiredSkills,
    matchedPreferredSkills: rec.matchedPreferredSkills,
    missingPreferredSkills: rec.missingPreferredSkills,
    bridges: rec.bridges,
    experienceMatch: rec.experienceMatch,
    roleMatch: rec.roleMatch,
    locationMatch: rec.locationMatch,
    recommendation: rec.recommendation,
    scoringBreakdown: rec.scoringBreakdown,
    description: rec.description,
    location: rec.location,
    workMode: rec.workMode,
    employmentType: rec.employmentType
  }));
}

async function getSkillGapAnalysis(candidateId, jobId) {
  const analysis = await matchingService.calculateCandidateJobMatch(candidateId, jobId);
  if (!analysis) return null;

  return {
    candidateId: analysis.candidateId,
    candidateName: analysis.candidateName,
    candidateTitle: analysis.candidateTitle,
    jobId: analysis.jobId,
    jobTitle: analysis.jobTitle,
    companyName: analysis.companyName,
    matchPercentage: analysis.matchPercentage,
    matchingSkills: analysis.matchedRequiredSkills,
    missingSkills: analysis.missingRequiredSkills,
    matchedRequiredSkills: analysis.matchedRequiredSkills,
    missingRequiredSkills: analysis.missingRequiredSkills,
    matchedPreferredSkills: analysis.matchedPreferredSkills,
    missingPreferredSkills: analysis.missingPreferredSkills,
    bridges: analysis.bridges,
    experienceMatch: analysis.experienceMatch,
    roleMatch: analysis.roleMatch,
    locationMatch: analysis.locationMatch,
    recommendation: analysis.recommendation,
    scoringBreakdown: analysis.scoringBreakdown
  };
}

module.exports = {
  getJobRecommendations,
  getSkillGapAnalysis
};
