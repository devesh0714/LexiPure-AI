import { Router } from 'express';
import { humanize } from '../controllers/humanizeController.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = Router();

router.post('/', upload.single('file'), humanize);

export default router;
