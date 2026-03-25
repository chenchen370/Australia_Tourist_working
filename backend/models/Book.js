import pool from '../config/database.js';

class Book {
  // 确保表存在
  static async ensureTable() {
    const createTableSQL = `
      CREATE TABLE IF NOT EXISTS books (
        id INT PRIMARY KEY AUTO_INCREMENT,
        name VARCHAR(255) NOT NULL COMMENT '书籍/文件名',
        original_name VARCHAR(255) NOT NULL COMMENT '原始文件名',
        description TEXT COMMENT '描述',
        author VARCHAR(100) COMMENT '作者',
        cover_image VARCHAR(500) COMMENT '封面图片',
        total_sentences INT DEFAULT 0 COMMENT '总句子数',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_name (name)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `;
    
    try {
      await pool.execute(createTableSQL);
      console.log('books 表已就绪');
    } catch (error) {
      console.error('创建 books 表失败:', error);
      throw error;
    }
  }

  // 获取所有书籍
  static async findAll() {
    await this.ensureTable();
    const sql = `
      SELECT b.*, COUNT(s.id) as sentence_count 
      FROM books b 
      LEFT JOIN sentences s ON b.id = s.book_id 
      GROUP BY b.id 
      ORDER BY b.created_at DESC
    `;
    try {
      const [rows] = await pool.execute(sql);
      return rows;
    } catch (error) {
      console.error('查询书籍失败:', error);
      throw error;
    }
  }

  // 根据ID获取书籍
  static async findById(id) {
    await this.ensureTable();
    const sql = 'SELECT * FROM books WHERE id = ?';
    try {
      const [rows] = await pool.execute(sql, [id]);
      return rows[0] || null;
    } catch (error) {
      console.error('查询书籍失败:', error);
      throw error;
    }
  }

  // 创建书籍
  static async create(data) {
    await this.ensureTable();
    const { name, original_name, description, author, cover_image } = data;
    const sql = `
      INSERT INTO books (name, original_name, description, author, cover_image)
      VALUES (?, ?, ?, ?, ?)
    `;
    try {
      const [result] = await pool.execute(sql, [name, original_name, description, author, cover_image]);
      return this.findById(result.insertId);
    } catch (error) {
      console.error('创建书籍失败:', error);
      throw error;
    }
  }

  // 更新书籍
  static async update(id, data) {
    await this.ensureTable();
    const { name, description, author, cover_image } = data;
    const sql = 'UPDATE books SET name = ?, description = ?, author = ?, cover_image = ? WHERE id = ?';
    try {
      await pool.execute(sql, [name, description, author, cover_image, id]);
      return this.findById(id);
    } catch (error) {
      console.error('更新书籍失败:', error);
      throw error;
    }
  }

  // 删除书籍
  static async delete(id) {
    await this.ensureTable();
    const sql = 'DELETE FROM books WHERE id = ?';
    try {
      const [result] = await pool.execute(sql, [id]);
      return result.affectedRows > 0;
    } catch (error) {
      console.error('删除书籍失败:', error);
      throw error;
    }
  }

  // 更新句子总数
  static async updateSentenceCount(bookId) {
    await this.ensureTable();
    const sql = `
      UPDATE books 
      SET total_sentences = (SELECT COUNT(*) FROM sentences WHERE book_id = ?)
      WHERE id = ?
    `;
    try {
      await pool.execute(sql, [bookId, bookId]);
    } catch (error) {
      console.error('更新句子总数失败:', error);
      throw error;
    }
  }
}

export default Book;