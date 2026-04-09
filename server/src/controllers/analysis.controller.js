import aiService from '../services/ai.service.js';
import jobService from '../services/job.service.js';
import resumeService from '../services/resume.service.js';
import AnalysisResult from '../models/AnalysisResult.model.js';
import Resume from '../models/Resume.model.js';
import ApiResponse from '../utils/ApiResponse.js';
import ApiError from '../utils/ApiError.js';

// POST /api/analysis/:resumeId — Trigger AI analysis
export const analyzeResume = async (req, res, next) => {
  try {
    const { resumeId } = req.params;
    const resume = await resumeService.getResumeById(resumeId, req.user._id);

    if (!resume.extractedText || resume.extractedText.trim().length < 50) {
      throw ApiError.badRequest('Resume text too short for analysis.');
    }

    // Return existing analysis if already done
    const existing = await AnalysisResult.findOne({ resume: resumeId, user: req.user._id });
    if (existing) {
      const response = ApiResponse.ok(existing, 'Analysis already exists. Returning cached.');
      return res.status(response.statusCode).json(response);
    }

    // Run AI analysis (with per-user rate limiting)
    const aiResult = await aiService.analyzeResume(resume.extractedText, req.user._id);

    // Match jobs based on extracted skills
    const matchedJobs = await jobService.matchJobs(aiResult.skills, 10);

    // Save analysis
    const analysisResult = await AnalysisResult.create({
      user: req.user._id,
      resume: resumeId,
      atsScore: aiResult.atsScore,
      skills: aiResult.skills,
      strengths: aiResult.strengths,
      weaknesses: aiResult.weaknesses,
      suggestions: aiResult.suggestions,
      rawAIResponse: aiResult.rawAIResponse,
      matchedJobs: matchedJobs.map((m) => ({ job: m.job._id, relevanceScore: m.relevanceScore })),
    });

    await Resume.findByIdAndUpdate(resumeId, { isAnalyzed: true });

    const populated = await AnalysisResult.findById(analysisResult._id).populate('matchedJobs.job');

    const response = ApiResponse.created(
      {
        analysis: populated,
        matchedJobs: matchedJobs.map((m) => ({
          ...m.job,
          relevanceScore: m.relevanceScore,
          matchingSkills: m.matchingSkills,
          matchedCount: m.matchedCount,
          totalJobSkills: m.totalJobSkills,
        })),
      },
      'Resume analyzed successfully.'
    );
    res.status(response.statusCode).json(response);
  } catch (error) {
    next(error);
  }
};

// GET /api/analysis/:resumeId
export const getAnalysis = async (req, res, next) => {
  try {
    const analysis = await AnalysisResult.findOne({
      resume: req.params.resumeId,
      user: req.user._id,
    }).populate('matchedJobs.job');

    if (!analysis) throw ApiError.notFound('No analysis found. Run analysis first.');

    const response = ApiResponse.ok(analysis, 'Analysis retrieved.');
    res.status(response.statusCode).json(response);
  } catch (error) {
    next(error);
  }
};

// GET /api/analysis
export const getAllAnalyses = async (req, res, next) => {
  try {
    const analyses = await AnalysisResult.find({ user: req.user._id })
      .populate('resume', 'originalName fileType createdAt')
      .populate('matchedJobs.job', 'title company location')
      .sort({ createdAt: -1 });

    const response = ApiResponse.ok({ analyses, count: analyses.length }, 'Analyses retrieved.');
    res.status(response.statusCode).json(response);
  } catch (error) {
    next(error);
  }
};

// POST /api/analysis/:resumeId/reanalyze — Force re-analysis
export const reanalyzeResume = async (req, res, next) => {
  try {
    await AnalysisResult.findOneAndDelete({ resume: req.params.resumeId, user: req.user._id });
    await Resume.findByIdAndUpdate(req.params.resumeId, { isAnalyzed: false });
    return analyzeResume(req, res, next);
  } catch (error) {
    next(error);
  }
};
