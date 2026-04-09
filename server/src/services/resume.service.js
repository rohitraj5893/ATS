import fs from 'fs';
import path from 'path';
import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';
import Resume from '../models/Resume.model.js';
import AnalysisResult from '../models/AnalysisResult.model.js';
import ApiError from '../utils/ApiError.js';

const resumeService = {
  // Parse uploaded file and extract text (PDF or DOCX)
  async parseResumeFile(file) {
    const ext = path.extname(file.originalname).toLowerCase();
    try {
      if (ext === '.pdf') return await this.parsePDF(file.path);
      if (ext === '.docx') return await this.parseDOCX(file.path);
      throw ApiError.badRequest('Unsupported file format. Only PDF and DOCX accepted.');
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw ApiError.badRequest(`Failed to parse resume: ${error.message}`);
    }
  },

  // Extract text from PDF
  async parsePDF(filePath) {
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdfParse(dataBuffer);
    if (!data.text || data.text.trim().length === 0) {
      throw ApiError.badRequest('Could not extract text from PDF. File may be image-based.');
    }
    return data.text.trim();
  },

  // Extract text from DOCX via mammoth
  async parseDOCX(filePath) {
    const result = await mammoth.extractRawText({ path: filePath });
    if (!result.value || result.value.trim().length === 0) {
      throw ApiError.badRequest('Could not extract text from DOCX. File may be empty.');
    }
    return result.value.trim();
  },

  // Save resume record in database
  async saveResume(userId, file, extractedText) {
    const ext = path.extname(file.originalname).toLowerCase().replace('.', '');
    return Resume.create({
      user: userId,
      filename: file.filename,
      originalName: file.originalname,
      filePath: file.path,
      fileUrl: `/uploads/${file.filename}`,
      fileType: ext,
      extractedText,
      fileSize: file.size,
    });
  },

  // Get all resumes for a user (newest first, no extracted text in list)
  async getResumesByUser(userId) {
    return Resume.find({ user: userId }).sort({ createdAt: -1 }).select('-extractedText');
  },

  // Get single resume with ownership check
  async getResumeById(resumeId, userId) {
    const resume = await Resume.findOne({ _id: resumeId, user: userId });
    if (!resume) throw ApiError.notFound('Resume not found.');
    return resume;
  },

  // Delete resume record and file from disk
  async deleteResume(resumeId, userId) {
    const resume = await Resume.findOne({ _id: resumeId, user: userId });
    if (!resume) throw ApiError.notFound('Resume not found.');

    try {
      if (fs.existsSync(resume.filePath)) fs.unlinkSync(resume.filePath);
    } catch (err) {
      console.error('Warning: Could not delete resume file:', err.message);
    }

    // Delete associated analysis results
    const deletedAnalysis = await AnalysisResult.deleteMany({ resume: resumeId, user: userId });
    if (deletedAnalysis.deletedCount > 0) {
      console.log(`Deleted ${deletedAnalysis.deletedCount} analysis result(s) for resume ${resumeId}`);
    }

    await Resume.findByIdAndDelete(resumeId);
    return { message: 'Resume and associated analysis deleted successfully.' };
  },
};

export default resumeService;
