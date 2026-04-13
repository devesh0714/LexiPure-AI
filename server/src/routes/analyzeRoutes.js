import { Router } from 'express';
import { analyzeText } from '../controllers/analyzeController.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = Router();

router.post('/', upload.single('file'), analyzeText);

export default router;
