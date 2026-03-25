import express from 'express';
import rateLimit from 'express-rate-limit';
import {
  getSentences,
  getSentencesByBook,
  getSentenceById,
  createSentence,
  updateSentence,
  deleteSentence,
  askAI,
} from '../controllers/sentenceController.js';

const router = express.Router();

const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: { message: '请求过于频繁，请稍后再试' }
});

router.get('/', getSentences);
router.get('/book/:bookId', getSentencesByBook);
router.get('/:id', getSentenceById);
router.post('/', createSentence);
router.put('/:id', updateSentence);
router.delete('/:id', deleteSentence);
router.post('/:id/ai', aiLimiter, askAI);

export default router;