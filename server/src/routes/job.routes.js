import { Router } from 'express';
import { getAllJobs, getMatchedJobs, getJobById } from '../controllers/job.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { validateObjectId } from '../middleware/validate.middleware.js';

const router = Router();

router.get('/', getAllJobs);
router.get('/match/:analysisId', protect, validateObjectId('analysisId'), getMatchedJobs);
router.get('/:id', validateObjectId('id'), getJobById);

export default router;
