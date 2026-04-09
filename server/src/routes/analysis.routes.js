import { Router } from 'express';
import { analyzeResume, getAnalysis, getAllAnalyses, reanalyzeResume } from '../controllers/analysis.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { validateObjectId } from '../middleware/validate.middleware.js';

const router = Router();
router.use(protect); // All analysis routes require auth

router.get('/', getAllAnalyses);
router.post('/:resumeId', validateObjectId('resumeId'), analyzeResume);
router.get('/:resumeId', validateObjectId('resumeId'), getAnalysis);
router.post('/:resumeId/reanalyze', validateObjectId('resumeId'), reanalyzeResume);

export default router;
