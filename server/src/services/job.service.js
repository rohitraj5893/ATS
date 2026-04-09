import Job from '../models/Job.model.js';
import ApiError from '../utils/ApiError.js';

const jobService = {
  // Match and rank jobs by skill overlap with candidate
  async matchJobs(candidateSkills, limit = 10) {
    if (!candidateSkills || candidateSkills.length === 0) return [];

    const normalizedSkills = candidateSkills.map((s) => s.toLowerCase().trim());
    const jobs = await Job.find({ isActive: true });
    if (jobs.length === 0) return [];

    return jobs
      .map((job) => {
        const jobSkills = job.skills.map((s) => s.toLowerCase().trim());
        const matchingSkills = normalizedSkills.filter((skill) =>
          jobSkills.some((js) => js.includes(skill) || skill.includes(js))
        );
        const relevanceScore = jobSkills.length > 0
          ? Math.min(100, Math.round((matchingSkills.length / jobSkills.length) * 100))
          : 0;

        return {
          job: job.toObject(),
          relevanceScore,
          matchingSkills,
          totalJobSkills: jobSkills.length,
          matchedCount: matchingSkills.length,
        };
      })
      .filter((item) => item.relevanceScore > 0)
      .sort((a, b) => b.relevanceScore - a.relevanceScore)
      .slice(0, limit);
  },

  // Get all jobs with filters and pagination
  async getAllJobs({ page = 1, limit = 20, category, type, search } = {}) {
    const query = { isActive: true };
    if (category) query.category = category;
    if (type) query.type = type;
    if (search) query.$text = { $search: search };

    const skip = (page - 1) * limit;
    const [jobs, total] = await Promise.all([
      Job.find(query).sort({ postedAt: -1 }).skip(skip).limit(limit),
      Job.countDocuments(query),
    ]);

    return { jobs, total, page: parseInt(page), totalPages: Math.ceil(total / limit) };
  },

  // Get single job by ID
  async getJobById(jobId) {
    const job = await Job.findById(jobId);
    if (!job) throw ApiError.notFound('Job not found.');
    return job;
  },
};

export default jobService;
