import Sentence from '../models/Sentence.js';
import { analyzeSentence, answerQuestion } from '../utils/aiHelper.js';

// 获取所有句子
// 获取所有句子
export const getSentences = async (req, res) => {
  try {
    const { page = 1, limit = 20, search, bookId } = req.query;
    
    // 处理参数
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 20;
    const searchTerm = search && search !== 'undefined' && search !== 'null' ? search : '';
    const bookIdNum = bookId && bookId !== 'undefined' && bookId !== 'null' ? parseInt(bookId) : null;
    
    console.log('查询参数:', { page: pageNum, limit: limitNum, search: searchTerm, bookId: bookIdNum });
    
    const result = await Sentence.findAll({ 
      page: pageNum, 
      limit: limitNum, 
      search: searchTerm, 
      bookId: bookIdNum 
    });
    
    res.json(result);
  } catch (error) {
    console.error('获取句子失败:', error);
    res.status(500).json({ message: '获取句子失败', error: error.message });
  }
};

// 根据书籍获取句子
export const getSentencesByBook = async (req, res) => {
  try {
    const { bookId } = req.params;
    const { page = 1, limit = 20, search } = req.query;
    console.log(search,bookId)
    // 验证bookId
    if (!bookId || bookId === 'undefined' || bookId === 'null') {
      return res.status(400).json({ message: '缺少书籍ID' });
    }
    
    // 处理参数
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 20;
    const searchTerm = search && search !== 'undefined' && search !== 'null' ? search : '';
    
    console.log('查询参数:', { bookId, page: pageNum, limit: limitNum, search: searchTerm });
    
    const result = await Sentence.findByBookId(bookId, { 
      page: pageNum, 
      limit: limitNum, 
      search: searchTerm 
    });
    
    res.json(result);
  } catch (error) {
    console.error('获取句子失败:', error);
    res.status(500).json({ message: '获取句子失败', error: error.message });
  }
};



// 根据ID获取句子
export const getSentenceById = async (req, res) => {
  try {
    const sentence = await Sentence.findById(req.params.id);
    if (!sentence) {
      return res.status(404).json({ message: '句子未找到' });
    }
    res.json(sentence);
  } catch (error) {
    console.error('获取句子失败:', error);
    res.status(500).json({ message: '获取句子失败', error: error.message });
  }
};

// 创建句子
export const createSentence = async (req, res) => {
  try {
    const { english, chinese, difficulty, tags, bookId } = req.body;
    
    if (!bookId) {
      return res.status(400).json({ message: '缺少书籍ID' });
    }
    
    const analysis = await analyzeSentence(english, chinese);
    
    const sentence = await Sentence.create({
      book_id: bookId,
      english,
      chinese,
      difficulty: difficulty || 3,
      tags: tags || [],
      vocabulary: analysis.vocabulary || [],
      grammar: analysis.grammar || [],
      structure: analysis.structure || '',
      suggestions: analysis.suggestions || ''
    });
    
    res.status(201).json(sentence);
  } catch (error) {
    console.error('创建句子失败:', error);
    res.status(400).json({ message: '创建句子失败', error: error.message });
  }
};

// 更新句子
export const updateSentence = async (req, res) => {
  try {
    const sentence = await Sentence.update(req.params.id, req.body);
    if (!sentence) {
      return res.status(404).json({ message: '句子未找到' });
    }
    res.json(sentence);
  } catch (error) {
    console.error('更新句子失败:', error);
    res.status(400).json({ message: '更新句子失败', error: error.message });
  }
};

// 删除句子
export const deleteSentence = async (req, res) => {
  try {
    const deleted = await Sentence.delete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: '句子未找到' });
    }
    res.json({ message: '句子已删除' });
  } catch (error) {
    console.error('删除句子失败:', error);
    res.status(500).json({ message: '删除句子失败', error: error.message });
  }
};

// AI问答
export const askAI = async (req, res) => {
  try {
    const { question } = req.body;
    const sentence = await Sentence.findById(req.params.id);

    if (!sentence) {
      return res.status(404).json({ message: '句子未找到' });
    }
    const answer = await answerQuestion(sentence, question);
    res.json({ answer, question });
  } catch (error) {
    console.error('AI回答失败:', error);
    res.status(500).json({ message: 'AI回答失败', error: error.message });
  }
};