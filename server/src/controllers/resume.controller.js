import resumeService from '../services/resume.service.js';
import ApiResponse from '../utils/ApiResponse.js';
import ApiError from '../utils/ApiError.js';

// POST /api/resumes/upload
export const uploadResume = async (req, res, next) => {
  try {
    if (!req.file) throw ApiError.badRequest('No file uploaded. Select a PDF or DOCX.');

    const extractedText = await resumeService.parseResumeFile(req.file);
    const resume = await resumeService.saveResume(req.user._id, req.file, extractedText);

    const response = ApiResponse.created(
      { resume, textPreview: extractedText.substring(0, 200) + '...' },
      'Resume uploaded and parsed successfully.'
    );
    res.status(response.statusCode).json(response);
  } catch (error) {
    next(error);
  }
};

// GET /api/resumes
export const getMyResumes = async (req, res, next) => {
  try {
    const resumes = await resumeService.getResumesByUser(req.user._id);
    const response = ApiResponse.ok({ resumes, count: resumes.length }, 'Resumes retrieved.');
    res.status(response.statusCode).json(response);
  } catch (error) {
    next(error);
  }
};

// GET /api/resumes/:id
export const getResumeById = async (req, res, next) => {
  try {
    const resume = await resumeService.getResumeById(req.params.id, req.user._id);
    const response = ApiResponse.ok(resume, 'Resume retrieved.');
    res.status(response.statusCode).json(response);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/resumes/:id
export const deleteResume = async (req, res, next) => {
  try {
    const result = await resumeService.deleteResume(req.params.id, req.user._id);
    const response = ApiResponse.ok(result, 'Resume deleted.');
    res.status(response.statusCode).json(response);
  } catch (error) {
    next(error);
  }
};
