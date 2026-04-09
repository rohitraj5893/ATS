import { Router } from 'express';
import { uploadResume, getMyResumes, getResumeById, deleteResume } from '../controllers/resume.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import upload from '../middleware/upload.middleware.js';
import { validateObjectId } from '../middleware/validate.middleware.js';

const router = Router();
router.use(protect); // All resume routes require auth

router.post('/upload', upload.single('resume'), uploadResume);
router.get('/', getMyResumes);
router.get('/:id', validateObjectId('id'), getResumeById);
router.delete('/:id', validateObjectId('id'), deleteResume);

export default router;
