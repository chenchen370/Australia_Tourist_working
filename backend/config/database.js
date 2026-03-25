import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

// 创建连接池
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'english_learning',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
  multipleStatements: true // 允许执行多条SQL语句
});

// 测试连接
const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log('✅ MySQL数据库连接成功');
    connection.release();
  } catch (error) {
    console.error('❌ MySQL数据库连接失败:', error);
    // 尝试创建数据库
    try {
      const tempPool = mysql.createPool({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        waitForConnections: true,
        connectionLimit: 1
      });
      
      await tempPool.execute(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME || 'english_learning'} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
      console.log(`✅ 数据库 ${process.env.DB_NAME} 创建成功`);
      await tempPool.end();
      
      // 重新测试连接
      const newConnection = await pool.getConnection();
      newConnection.release();
      console.log('✅ 重新连接成功');
    } catch (createError) {
      console.error('❌ 创建数据库失败:', createError);
      process.exit(1);
    }
  }
};

testConnection();

export default pool;