import dotenv from 'dotenv';
import app from './app.js';

dotenv.config();

const PORT = process.env.PORT || 5057;

app.listen(PORT, () => {
  console.log(`AI plagiarism checker API running on http://localhost:${PORT}`);
});
