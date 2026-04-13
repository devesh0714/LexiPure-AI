import multer from 'multer';

const allowedMimeTypes = new Set(['text/plain', 'application/pdf']);

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024
  },
  fileFilter: (_req, file, cb) => {
    if (allowedMimeTypes.has(file.mimetype)) {
      cb(null, true);
      return;
    }

    const error = new Error('Only TXT and PDF files are supported.');
    error.statusCode = 400;
    cb(error);
  }
});
