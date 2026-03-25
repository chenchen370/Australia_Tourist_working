<template>
  <div class="sentence-list-page">
    <header class="page-header">
      <h1>📚 英语句子学习系统</h1>
      <div class="header-actions">
        <div class="search-bar">
          <input
            type="text"
            v-model="searchTerm"
            placeholder="搜索句子..."
            @input="handleSearch"
          />
          <span class="search-icon">🔍</span>
        </div>
        <button @click="showUploadModal = true" class="btn-upload">
          📁 导入TXT
        </button>
      </div>
    </header>

    <div class="books-sidebar" v-if="books.length > 0">
      <div class="books-header">
        <h3>📖 我的书库</h3>
      </div>
      <div class="books-list">
        <div
          v-for="book in books"
          :key="book.id"
          class="book-item"
          :class="{ active: selectedBook?.id === book.id }"
          @click="selectBook(book)"
        >
          <span class="book-icon">📘</span>
          <div class="book-info">
            <div class="book-name">{{ book.name }}</div>
            <div class="book-count">{{ book.total_sentences || 0 }} 个句子</div>
          </div>
        </div>
      </div>
    </div>

    <div class="main-content">
      <div v-if="selectedBook" class="content-header">
        <h2>{{ selectedBook.name }}</h2>
        <p v-if="selectedBook.description">{{ selectedBook.description }}</p>
        <div class="stats">
          <span>📄 共 {{ totalSentences }} 个句子</span>
          <span v-if="searchTerm">🔍 找到 {{ sentences.length }} 个结果</span>
        </div>
      </div>

      <div v-if="!selectedBook" class="empty-state">
        <div class="empty-icon">📚</div>
        <h3>选择一本书开始学习</h3>
        <p>请从左侧选择一本书，或点击"导入TXT"上传您的学习材料</p>
        <button @click="showUploadModal = true" class="btn-primary">
          导入第一本书
        </button>
      </div>

      <div v-else-if="loading" class="loading-state">
        <div class="spinner"></div>
        <p>加载句子中...</p>
      </div>

      <div v-else-if="sentences.length === 0" class="empty-state">
        <div class="empty-icon">📝</div>
        <h3>暂无句子</h3>
        <p>这本书还没有句子，请导入TXT文件</p>
        <button @click="showUploadModal = true" class="btn-primary">
          导入句子
        </button>
      </div>

      <div v-else class="sentence-grid">
        <div
          v-for="sentence in sentences"
          :key="sentence.id"
          class="sentence-card"
          @click="goToDetail(sentence.id)"
        >
          <div class="sentence-english">{{ sentence.english }}</div>
          <div class="sentence-chinese">{{ sentence.chinese }}</div>
          <div class="sentence-footer">
            <div class="difficulty">
              <span class="difficulty-label">难度</span>
              <span class="stars">{{ '⭐'.repeat(sentence.difficulty) }}</span>
            </div>
            <div class="learn-btn">学习 →</div>
          </div>
        </div>
      </div>

      <div v-if="totalPages > 1" class="pagination">
        <button 
          @click="changePage(currentPage - 1)" 
          :disabled="currentPage === 1"
          class="page-btn"
        >
          ← 上一页
        </button>
        <span class="page-info">第 {{ currentPage }} / {{ totalPages }} 页</span>
        <button 
          @click="changePage(currentPage + 1)" 
          :disabled="currentPage === totalPages"
          class="page-btn"
        >
          下一页 →
        </button>
      </div>
    </div>

    <!-- 上传TXT文件模态框 -->
    <div v-if="showUploadModal" class="modal-overlay" @click.self="showUploadModal = false">
      <div class="modal-content">
        <div class="modal-header">
          <h3>导入TXT文件</h3>
          <button @click="showUploadModal = false" class="close-btn">✕</button>
        </div>
        
        <div class="upload-area" @dragover.prevent @drop.prevent="handleDrop">
          <input
            type="file"
            ref="fileInput"
            accept=".txt"
            @change="handleFileSelect"
            style="display: none"
          />
          <div class="upload-placeholder" @click="$refs.fileInput.click()">
            <div class="upload-icon">📁</div>
            <p>点击或拖拽TXT文件到此区域</p>
            <small>支持格式：.txt，每行格式：英文\t中文</small>
          </div>
        </div>
        
        <div v-if="fileContent" class="file-preview">
          <div class="preview-header">
            <strong>{{ fileName }}</strong>
            <span>{{ parsedSentences.length }} 个句子</span>
          </div>
          
          <div class="book-info-form">
            <input v-model="bookName" placeholder="书籍名称" />
            <textarea v-model="bookDescription" placeholder="书籍描述" rows="2"></textarea>
            <input v-model="bookAuthor" placeholder="作者（可选）" />
          </div>
          
          <div class="preview-list">
            <div v-for="(s, idx) in parsedSentences.slice(0, 3)" :key="idx" class="preview-item">
              <div class="preview-en">{{ s.english.substring(0, 60) }}...</div>
              <div class="preview-zh">{{ s.chinese.substring(0, 40) }}...</div>
            </div>
            <div v-if="parsedSentences.length > 3" class="preview-more">
              还有 {{ parsedSentences.length - 3 }} 个句子
            </div>
          </div>
          
          <div class="modal-actions">
            <button @click="uploadFile" class="btn-confirm">确认导入</button>
            <button @click="cancelUpload" class="btn-cancel">取消</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '../api'

const router = useRouter()
const books = ref([])
const selectedBook = ref(null)
const sentences = ref([])
const loading = ref(false)
const searchTerm = ref('')
const currentPage = ref(1)
const totalPages = ref(1)
const totalSentences = ref(0)
const showUploadModal = ref(false)
const fileContent = ref('')
const fileName = ref('')
const parsedSentences = ref([])
const bookName = ref('')
const bookDescription = ref('')
const bookAuthor = ref('')
const fileInput = ref(null)
let searchTimeout = null

// 加载书籍列表
const loadBooks = async () => {
  try {
    const data = await api.getBooks()
    books.value = data
  } catch (error) {
    console.error('加载书籍失败:', error)
  }
}

// 选择书籍
const selectBook = async (book) => {
  selectedBook.value = book
  currentPage.value = 1
  searchTerm.value = ''
  await loadSentences()
}

// 加载句子
const loadSentences = async () => {
  if (!selectedBook.value) return
  
  try {
    loading.value = true
    const response = await api.getSentencesByBook(selectedBook.value.id, {
      page: currentPage.value,
      limit: 12,
      search: searchTerm.value
    })
    
    sentences.value = response.sentences
    totalPages.value = response.totalPages
    totalSentences.value = response.total
  } catch (error) {
    console.error('加载句子失败:', error)
  } finally {
    loading.value = false
  }
}

// 跳转到详情页
const goToDetail = (id) => {
  router.push({ name: 'SentenceDetail', params: { id } })
}

// 切换页面
const changePage = (page) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
    loadSentences()
  }
}

// 搜索处理
const handleSearch = () => {
  if (searchTimeout) clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    currentPage.value = 1
    loadSentences()
  }, 500)
}

// 处理文件拖拽
const handleDrop = (e) => {
  const file = e.dataTransfer.files[0]
  if (file && file.name.endsWith('.txt')) {
    readFile(file)
  } else {
    alert('请上传TXT文件')
  }
}

// 处理文件选择
const handleFileSelect = (e) => {
  const file = e.target.files[0]
  if (file) {
    readFile(file)
  }
}

// 读取文件
const readFile = (file) => {
  fileName.value = file.name
  const reader = new FileReader()
  reader.onload = (e) => {
    fileContent.value = e.target.result
    parseContent(fileContent.value)
  }
  reader.readAsText(file, 'UTF-8')
}

// 解析内容
const parseContent = (content) => {
  const lines = content.split(/\r?\n/)
  const sentencesList = []
  
  for (const line of lines) {
    if (!line.trim()) continue
    
    let parts = line.split('\t')
    if (parts.length === 1) {
      parts = line.split(/\s{2,}/)
    }
    
    if (parts.length >= 2) {
      sentencesList.push({
        english: parts[0].trim(),
        chinese: parts[1].trim()
      })
    }
  }
  
  parsedSentences.value = sentencesList
  bookName.value = fileName.value.replace('.txt', '')
}

// 上传文件
const uploadFile = async () => {
  if (!bookName.value.trim()) {
    alert('请输入书籍名称')
    return
  }
  
  try {
    await api.uploadTxtFile({
      name: bookName.value,
      description: bookDescription.value,
      author: bookAuthor.value,
      content: fileContent.value
    })
    
    await loadBooks()
    showUploadModal.value = false
    resetUploadForm()
    alert('导入成功！')
    
    // 自动选择新导入的书籍
    const newBook = books.value.find(b => b.name === bookName.value)
    if (newBook) {
      selectBook(newBook)
    }
  } catch (error) {
    console.error('上传失败:', error)
    alert('上传失败：' + error.message)
  }
}

// 取消上传
const cancelUpload = () => {
  showUploadModal.value = false
  resetUploadForm()
}

// 重置上传表单
const resetUploadForm = () => {
  fileContent.value = ''
  fileName.value = ''
  parsedSentences.value = []
  bookName.value = ''
  bookDescription.value = ''
  bookAuthor.value = ''
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

onMounted(() => {
  loadBooks()
})
</script>

<style scoped>
.sentence-list-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.page-header {
  background: white;
  padding: 1rem 2rem;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
  position: sticky;
  top: 0;
  z-index: 100;
}

.page-header h1 {
  color: #667eea;
  font-size: 1.5rem;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.search-bar {
  position: relative;
}

.search-bar input {
  padding: 0.5rem 2rem 0.5rem 1rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  width: 280px;
  font-size: 0.9rem;
  transition: all 0.3s;
}

.search-bar input:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 2px rgba(102,126,234,0.1);
}

.search-icon {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  color: #999;
}

.btn-upload {
  padding: 0.5rem 1rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: all 0.3s;
}

.btn-upload:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102,126,234,0.4);
}

.books-sidebar {
  position: fixed;
  left: 0;
  top: 70px;
  width: 280px;
  height: calc(100vh - 70px);
  background: white;
  border-right: 1px solid #e0e0e0;
  overflow-y: auto;
  z-index: 90;
}

.books-header {
  padding: 1.5rem 1rem 0.5rem;
  border-bottom: 1px solid #f0f0f0;
}

.books-header h3 {
  margin: 0;
  color: #333;
  font-size: 1rem;
}

.books-list {
  padding: 0.5rem;
}

.book-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem;
  margin: 0.25rem 0;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s;
}

.book-item:hover {
  background: #f7fafc;
  transform: translateX(5px);
}

.book-item.active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.book-icon {
  font-size: 1.5rem;
}

.book-info {
  flex: 1;
}

.book-name {
  font-weight: 600;
  font-size: 0.9rem;
  margin-bottom: 0.25rem;
}

.book-count {
  font-size: 0.75rem;
  color: #999;
}

.book-item.active .book-count {
  color: rgba(255,255,255,0.8);
}

.main-content {
  margin-left: 280px;
  padding: 2rem;
  min-height: calc(100vh - 70px);
}

.content-header {
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid rgba(255,255,255,0.2);
}

.content-header h2 {
  color: white;
  margin: 0 0 0.5rem 0;
  font-size: 1.8rem;
}

.content-header p {
  color: rgba(255,255,255,0.9);
  margin: 0 0 0.5rem 0;
}

.stats {
  display: flex;
  gap: 1rem;
  color: rgba(255,255,255,0.7);
  font-size: 0.85rem;
}

.empty-state {
  text-align: center;
  padding: 4rem 2rem;
  background: white;
  border-radius: 20px;
  box-shadow: 0 10px 40px rgba(0,0,0,0.1);
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.empty-state h3 {
  color: #333;
  margin-bottom: 0.5rem;
}

.empty-state p {
  color: #666;
  margin-bottom: 1.5rem;
}

.btn-primary {
  padding: 0.75rem 1.5rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  font-size: 1rem;
  transition: all 0.3s;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102,126,234,0.4);
}

.loading-state {
  text-align: center;
  padding: 4rem;
  background: white;
  border-radius: 20px;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #f0f0f0;
  border-top-color: #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.sentence-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
  gap: 1.5rem;
}

.sentence-card {
  background: white;
  border-radius: 16px;
  padding: 1.5rem;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}

.sentence-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 12px 24px rgba(0,0,0,0.15);
}

.sentence-english {
  font-size: 1rem;
  line-height: 1.5;
  color: #2d3748;
  margin-bottom: 0.75rem;
  font-weight: 500;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.sentence-chinese {
  font-size: 0.9rem;
  color: #718096;
  margin-bottom: 1rem;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.sentence-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 0.75rem;
  border-top: 1px solid #e2e8f0;
}

.difficulty {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.difficulty-label {
  font-size: 0.75rem;
  color: #a0aec0;
}

.stars {
  font-size: 0.75rem;
  letter-spacing: 1px;
}

.learn-btn {
  font-size: 0.85rem;
  color: #667eea;
  font-weight: 500;
  transition: all 0.3s;
}

.sentence-card:hover .learn-btn {
  transform: translateX(5px);
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1rem;
  margin-top: 2rem;
  padding: 1rem;
}

.page-btn {
  padding: 0.5rem 1rem;
  background: white;
  color: #667eea;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: all 0.3s;
}

.page-btn:hover:not(:disabled) {
  background: #667eea;
  color: white;
  transform: translateY(-2px);
}

.page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-info {
  color: white;
  font-size: 0.9rem;
}

/* 模态框样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 20px;
  width: 90%;
  max-width: 600px;
  max-height: 85vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #e0e0e0;
}

.modal-header h3 {
  margin: 0;
  color: #333;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #999;
}

.upload-area {
  padding: 1.5rem;
}

.upload-placeholder {
  border: 2px dashed #ccc;
  border-radius: 12px;
  padding: 2rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s;
}

.upload-placeholder:hover {
  border-color: #667eea;
  background: #f7fafc;
}

.upload-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.file-preview {
  padding: 1.5rem;
  border-top: 1px solid #e0e0e0;
}

.preview-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #f0f0f0;
}

.book-info-form {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.book-info-form input,
.book-info-form textarea {
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 0.9rem;
}

.preview-list {
  background: #f7fafc;
  border-radius: 8px;
  padding: 0.75rem;
  margin-bottom: 1rem;
}

.preview-item {
  padding: 0.5rem;
  border-bottom: 1px solid #e0e0e0;
}

.preview-en {
  font-size: 0.85rem;
  color: #2d3748;
  margin-bottom: 0.25rem;
}

.preview-zh {
  font-size: 0.8rem;
  color: #718096;
}

.preview-more {
  text-align: center;
  padding: 0.5rem;
  color: #999;
  font-size: 0.8rem;
}

.modal-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
}

.btn-confirm,
.btn-cancel {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.9rem;
}

.btn-confirm {
  background: #48bb78;
  color: white;
}

.btn-cancel {
  background: #f56565;
  color: white;
}

@media (max-width: 768px) {
  .books-sidebar {
    width: 100%;
    height: auto;
    position: relative;
    top: 0;
    max-height: 200px;
  }
  
  .main-content {
    margin-left: 0;
    padding: 1rem;
  }
  
  .sentence-grid {
    grid-template-columns: 1fr;
  }
  
  .search-bar input {
    width: 200px;
  }
}
</style>