import pool from '../config/database.js';
import Book from './Book.js';

class Sentence {
  // 确保表存在
  static async ensureTable() {
    const createTableSQL = `
      CREATE TABLE IF NOT EXISTS sentences (
        id INT PRIMARY KEY AUTO_INCREMENT,
        book_id INT NOT NULL COMMENT '所属书籍ID',
        english TEXT NOT NULL COMMENT '英文句子',
        chinese TEXT NOT NULL COMMENT '中文翻译',
        difficulty INT DEFAULT 3 COMMENT '难度 1-5',
        tags JSON COMMENT '标签',
        vocabulary JSON COMMENT '重点词汇',
        grammar JSON COMMENT '语法难点',
        structure TEXT COMMENT '句子结构',
        suggestions TEXT COMMENT '学习建议',
        order_num INT DEFAULT 0 COMMENT '排序序号',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_book_id (book_id),
        INDEX idx_difficulty (difficulty),
        FULLTEXT idx_search (english, chinese)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `;
    
    try {
      await pool.execute(createTableSQL);
      console.log('sentences 表已就绪');
    } catch (error) {
      console.error('创建 sentences 表失败:', error);
      throw error;
    }
  }

  // 根据ID获取句子
  static async findById(id) {
    await this.ensureTable();
    const sql = 'SELECT * FROM sentences WHERE id = ?';
    const [rows] = await pool.execute(sql, [id]);
    
    if (rows.length === 0) return null;
    
    const sentence = rows[0];
    return {
      ...sentence,
      tags: sentence.tags ? JSON.parse(sentence.tags) : [],
      vocabulary: sentence.vocabulary ? JSON.parse(sentence.vocabulary) : [],
      grammar: sentence.grammar ? JSON.parse(sentence.grammar) : []
    };
  }
// backend/models/Sentence.js - findByBookId 方法

static async findByBookId(bookId, options = {}) {
  await this.ensureTable();
  
  // 安全解析参数
  const page = Math.max(1, parseInt(options.page) || 1);
  const limit = Math.max(1, parseInt(options.limit) || 20);
  const offset = (page - 1) * limit;
  const search = options.search ? String(options.search).trim() : '';
  
  // 确保 bookId 是数字
  const bookIdNum = parseInt(bookId);
  if (isNaN(bookIdNum)) {
    throw new Error('无效的书籍ID');
  }
  
  // 构建 WHERE 条件
  let whereClause = `book_id = ${bookIdNum}`;
  const countWhereClause = `book_id = ${bookIdNum}`;
  
  if (search) {
    const searchPattern = `%${search.replace(/'/g, "\\'")}%`;
    whereClause += ` AND (english LIKE '${searchPattern}' OR chinese LIKE '${searchPattern}')`;
  }
  
  // 使用字符串拼接而不是参数化查询（临时解决）
  const sql = `SELECT * FROM sentences WHERE ${whereClause} ORDER BY order_num ASC, created_at ASC LIMIT ${limit} OFFSET ${offset}`;
  const countSql = `SELECT COUNT(*) as total FROM sentences WHERE ${countWhereClause}`;
  
  try {
    console.log('执行SQL:', sql);
    
    const [rows] = await pool.execute(sql);
    const [countResult] = await pool.execute(countSql);
    
    const sentences = rows.map(row => ({
      ...row,
      tags: row.tags ? JSON.parse(row.tags) : [],
      vocabulary: row.vocabulary ? JSON.parse(row.vocabulary) : [],
      grammar: row.grammar ? JSON.parse(row.grammar) : []
    }));
    
    return {
      sentences,
      total: countResult[0].total,
      totalPages: Math.ceil(countResult[0].total / limit),
      currentPage: page,
      limit: limit
    };
  } catch (error) {
    console.error('查询句子失败:', error);
    throw error;
  }
}
// 获取所有句子（支持书籍筛选）
static async findAll({ page = 1, limit = 20, search = '', bookId = null }) {
  await this.ensureTable();
  
  // 确保参数是数字类型
  const pageNum = parseInt(page) || 1;
  const limitNum = parseInt(limit) || 20;
  const offset = (pageNum - 1) * limitNum;
  
  // 构建基础查询
  let sql = 'SELECT s.*, b.name as book_name FROM sentences s LEFT JOIN books b ON s.book_id = b.id';
  let countSql = 'SELECT COUNT(*) as total FROM sentences s';
  const conditions = [];
  const params = [];
  const countParams = [];
  
  // 添加书籍ID条件
  if (bookId && bookId !== 'null' && bookId !== 'undefined') {
    conditions.push('s.book_id = ?');
    params.push(parseInt(bookId));
    countParams.push(parseInt(bookId));
  }
  
  // 添加搜索条件 - 修复搜索参数
  if (search && search.trim() && search !== 'undefined' && search !== 'null') {
    const searchTerm = search.trim();
    conditions.push('(s.english LIKE ? OR s.chinese LIKE ?)');
    const searchPattern = `%${searchTerm}%`;
    params.push(searchPattern, searchPattern);
    countParams.push(searchPattern, searchPattern);
  }
  
  // 构建 WHERE 子句
  if (conditions.length > 0) {
    const whereClause = ' WHERE ' + conditions.join(' AND ');
    sql += whereClause;
    countSql += whereClause;
  }
  
  // 添加排序和分页
  sql += ' ORDER BY s.book_id, s.order_num ASC, s.created_at DESC LIMIT ? OFFSET ?';
  
  try {
    // 执行查询
    const queryParams = [...params, limitNum, offset];
    const [rows] = await pool.execute(sql, queryParams);
    
    // 执行计数查询
    const [countResult] = await pool.execute(countSql, countParams);
    
    // 解析JSON字段
    const sentences = rows.map(row => ({
      ...row,
      tags: row.tags ? JSON.parse(row.tags) : [],
      vocabulary: row.vocabulary ? JSON.parse(row.vocabulary) : [],
      grammar: row.grammar ? JSON.parse(row.grammar) : []
    }));
    
    return {
      sentences,
      total: countResult[0].total,
      totalPages: Math.ceil(countResult[0].total / limitNum),
      currentPage: pageNum,
      limit: limitNum
    };
  } catch (error) {
    console.error('查询句子失败:', error);
    console.error('SQL:', sql);
    console.error('参数:', [...params, limitNum, offset]);
    throw error;
  }
}

  // 创建句子
  static async create(data) {
    await this.ensureTable();
    const { book_id, english, chinese, difficulty = 3, tags = [], vocabulary = [], grammar = [], structure = '', suggestions = '' } = data;
    
    const sql = `
      INSERT INTO sentences (book_id, english, chinese, difficulty, tags, vocabulary, grammar, structure, suggestions)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    try {
      const [result] = await pool.execute(sql, [
        book_id,
        english,
        chinese,
        difficulty,
        JSON.stringify(tags),
        JSON.stringify(vocabulary),
        JSON.stringify(grammar),
        structure,
        suggestions
      ]);
      
      // 更新书籍的句子总数
      await Book.updateSentenceCount(book_id);
      
      return this.findById(result.insertId);
    } catch (error) {
      console.error('创建句子失败:', error);
      throw error;
    }
  }

  // 更新句子
  static async update(id, data) {
    await this.ensureTable();
    const { english, chinese, difficulty, tags, vocabulary, grammar, structure, suggestions } = data;
    
    const updates = [];
    const params = [];
    
    if (english !== undefined) {
      updates.push('english = ?');
      params.push(english);
    }
    if (chinese !== undefined) {
      updates.push('chinese = ?');
      params.push(chinese);
    }
    if (difficulty !== undefined) {
      updates.push('difficulty = ?');
      params.push(difficulty);
    }
    if (tags !== undefined) {
      updates.push('tags = ?');
      params.push(JSON.stringify(tags));
    }
    if (vocabulary !== undefined) {
      updates.push('vocabulary = ?');
      params.push(JSON.stringify(vocabulary));
    }
    if (grammar !== undefined) {
      updates.push('grammar = ?');
      params.push(JSON.stringify(grammar));
    }
    if (structure !== undefined) {
      updates.push('structure = ?');
      params.push(structure);
    }
    if (suggestions !== undefined) {
      updates.push('suggestions = ?');
      params.push(suggestions);
    }
    
    if (updates.length === 0) return null;
    
    params.push(id);
    const sql = `UPDATE sentences SET ${updates.join(', ')} WHERE id = ?`;
    
    try {
      await pool.execute(sql, params);
      return this.findById(id);
    } catch (error) {
      console.error('更新句子失败:', error);
      throw error;
    }
  }

  // 删除句子
  static async delete(id) {
    await this.ensureTable();
    const sentence = await this.findById(id);
    if (!sentence) return false;
    
    const sql = 'DELETE FROM sentences WHERE id = ?';
    try {
      const [result] = await pool.execute(sql, [id]);
      
      // 更新书籍的句子总数
      if (sentence.book_id) {
        await Book.updateSentenceCount(sentence.book_id);
      }
      
      return result.affectedRows > 0;
    } catch (error) {
      console.error('删除句子失败:', error);
      throw error;
    }
  }

  // 批量导入句子
  static async bulkInsert(bookId, sentences) {
    await this.ensureTable();
    const sql = `
      INSERT INTO sentences (book_id, english, chinese, difficulty, order_num)
      VALUES (?, ?, ?, ?, ?)
    `;
    
    const results = [];
    let orderNum = 0;
    
    for (const item of sentences) {
      try {
        // 检查是否已存在
        const [existing] = await pool.execute(
          'SELECT id FROM sentences WHERE book_id = ? AND english = ?',
          [bookId, item.english]
        );
        
        if (existing.length === 0) {
          const [result] = await pool.execute(sql, [
            bookId,
            item.english,
            item.chinese,
            item.difficulty || 3,
            orderNum++
          ]);
          
          const newSentence = await this.findById(result.insertId);
          results.push(newSentence);
        }
      } catch (error) {
        console.error('导入句子失败:', error);
        // 继续导入其他句子
      }
    }
    
    // 更新书籍的句子总数
    await Book.updateSentenceCount(bookId);
    
    return results;
  }

  // 解析TXT文件内容
  static parseTxtContent(content) {
    const lines = content.split(/\r?\n/);
    const sentences = [];
    
    for (const line of lines) {
      if (!line.trim()) continue;
      
      // 按制表符分割
      let parts = line.split('\t');
      
      // 如果没有制表符，尝试按两个以上空格分割
      if (parts.length === 1) {
        parts = line.split(/\s{2,}/);
      }
      
      if (parts.length >= 2) {
        sentences.push({
          english: parts[0].trim(),
          chinese: parts[1].trim(),
          difficulty: 3
        });
      }
    }
    
    return sentences;
  }
}

export default Sentence;