import { listHistory } from '../models/History.js';

export async function getHistory(_req, res, next) {
  try {
    const history = await listHistory();
    res.json({ history });
  } catch (error) {
    next(error);
  }
}
