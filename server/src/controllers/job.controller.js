import jobService from '../services/job.service.js';
import AnalysisResult from '../models/AnalysisResult.model.js';
import ApiResponse from '../utils/ApiResponse.js';
import ApiError from '../utils/ApiError.js';

// GET /api/jobs — List all jobs (paginated, public)
export const getAllJobs = async (req, res, next) => {
  try {
    const { page, limit, category, type, search } = req.query;
    const result = await jobService.getAllJobs({
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 20,
      category, type, search,
    });
    const response = ApiResponse.ok(result, 'Jobs retrieved.');
    res.status(response.statusCode).json(response);
  } catch (error) {
    next(error);
  }
};

// GET /api/jobs/match/:analysisId — Get matched jobs (protected)
export const getMatchedJobs = async (req, res, next) => {
  try {
    const analysis = await AnalysisResult.findOne({ _id: req.params.analysisId, user: req.user._id });
    if (!analysis) throw ApiError.notFound('Analysis not found.');

    const matchedJobs = await jobService.matchJobs(analysis.skills, 20);
    const response = ApiResponse.ok(
      {
        matchedJobs: matchedJobs.map((m) => ({
          ...m.job, relevanceScore: m.relevanceScore,
          matchingSkills: m.matchingSkills, matchedCount: m.matchedCount,
          totalJobSkills: m.totalJobSkills,
        })),
        totalMatches: matchedJobs.length,
        candidateSkills: analysis.skills,
      },
      'Matched jobs retrieved.'
    );
    res.status(response.statusCode).json(response);
  } catch (error) {
    next(error);
  }
};

// GET /api/jobs/:id — Single job (public)
export const getJobById = async (req, res, next) => {
  try {
    const job = await jobService.getJobById(req.params.id);
    const response = ApiResponse.ok(job, 'Job retrieved.');
    res.status(response.statusCode).json(response);
  } catch (error) {
    next(error);
  }
};
