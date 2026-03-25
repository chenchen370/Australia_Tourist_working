import Book from '../models/Book.js';
import Sentence from '../models/Sentence.js';

// 获取所有书籍
export const getBooks = async (req, res) => {
  try {
    const books = await Book.findAll();
    res.json(books);
  } catch (error) {
    console.error('获取书籍失败:', error);
    res.status(500).json({ message: '获取书籍失败', error: error.message });
  }
};

// 获取单个书籍详情
export const getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: '书籍未找到' });
    }
    res.json(book);
  } catch (error) {
    console.error('获取书籍失败:', error);
    res.status(500).json({ message: '获取书籍失败', error: error.message });
  }
};

// 创建书籍
export const createBook = async (req, res) => {
  try {
    const { name, original_name, description, author, cover_image } = req.body;
    const book = await Book.create({ name, original_name, description, author, cover_image });
    res.status(201).json(book);
  } catch (error) {
    console.error('创建书籍失败:', error);
    res.status(400).json({ message: '创建书籍失败', error: error.message });
  }
};

// 更新书籍
export const updateBook = async (req, res) => {
  try {
    const book = await Book.update(req.params.id, req.body);
    if (!book) {
      return res.status(404).json({ message: '书籍未找到' });
    }
    res.json(book);
  } catch (error) {
    console.error('更新书籍失败:', error);
    res.status(400).json({ message: '更新书籍失败', error: error.message });
  }
};

// 删除书籍
export const deleteBook = async (req, res) => {
  try {
    const deleted = await Book.delete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: '书籍未找到' });
    }
    res.json({ message: '书籍已删除' });
  } catch (error) {
    console.error('删除书籍失败:', error);
    res.status(500).json({ message: '删除书籍失败', error: error.message });
  }
};

// 上传TXT文件并导入
export const uploadTxtFile = async (req, res) => {
  try {
    const { name, description, author, content } = req.body;
    
    // 验证必要参数
    if (!content) {
      return res.status(400).json({ message: '文件内容不能为空' });
    }
    
    // 创建书籍
    const book = await Book.create({
      name: name || '未命名书籍',
      original_name: name || '未命名书籍',
      description: description || '',
      author: author || '',
      cover_image: ''
    });
    
    // 解析TXT内容
    const sentences = Sentence.parseTxtContent(content);
    
    if (sentences.length === 0) {
      return res.status(400).json({ message: '未找到有效的句子，请检查文件格式' });
    }
    
    // 导入句子
    const imported = await Sentence.bulkInsert(book.id, sentences);
    
    res.json({
      message: `成功导入 ${imported.length} 个句子`,
      book,
      importedCount: imported.length,
      totalSentences: sentences.length
    });
  } catch (error) {
    console.error('上传文件失败:', error);
    res.status(500).json({ message: '上传文件失败', error: error.message });
  }
};