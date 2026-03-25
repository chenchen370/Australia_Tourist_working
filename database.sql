-- 创建数据库
CREATE DATABASE IF NOT EXISTS english_learning 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE english_learning;

-- 书籍/文件表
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 句子表（增加book_id关联）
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
    FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
    INDEX idx_book_id (book_id),
    INDEX idx_difficulty (difficulty),
    FULLTEXT idx_search (english, chinese)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 用户学习记录表
CREATE TABLE IF NOT EXISTS study_records (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id VARCHAR(100) DEFAULT 'default' COMMENT '用户ID',
    sentence_id INT NOT NULL COMMENT '句子ID',
    mastered BOOLEAN DEFAULT FALSE COMMENT '是否掌握',
    review_count INT DEFAULT 0 COMMENT '复习次数',
    last_review_time TIMESTAMP NULL COMMENT '最后复习时间',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (sentence_id) REFERENCES sentences(id) ON DELETE CASCADE,
    INDEX idx_user_sentence (user_id, sentence_id),
    INDEX idx_review_time (last_review_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;