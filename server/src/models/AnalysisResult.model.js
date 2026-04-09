import mongoose from 'mongoose';

const analysisResultSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    resume: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resume',
      required: true,
    },
    atsScore: { type: Number, min: 0, max: 100, default: 0 },
    skills: { type: [String], default: [] },
    strengths: { type: [String], default: [] },
    weaknesses: { type: [String], default: [] },
    suggestions: { type: [String], default: [] },
    rawAIResponse: { type: String, default: '', select: false },
    matchedJobs: [
      {
        job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job' },
        relevanceScore: { type: Number, min: 0, max: 100, default: 0 },
      },
    ],
  },
  { timestamps: true }
);

analysisResultSchema.index({ user: 1, resume: 1 });

const AnalysisResult = mongoose.model('AnalysisResult', analysisResultSchema);
export default AnalysisResult;
