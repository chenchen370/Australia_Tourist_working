<template>
  <div class="book-manager">
    <div class="book-header">
      <h2>📚 我的英语书库</h2>
      <button @click="showUploadModal = true" class="btn-upload">
        📁 上传TXT文件
      </button>
    </div>

    <div class="book-list">
      <div
        v-for="book in books"
        :key="book.id"
        class="book-card"
        :class="{ active: selectedBook?.id === book.id }"
        @click="selectBook(book)"
      >
        <div class="book-cover">
          {{ book.cover_image ? '📖' : '📘' }}
        </div>
        <div class="book-info">
          <h3>{{ book.name }}</h3>
          <p>{{ book.description || '暂无描述' }}</p>
          <div class="book-meta">
            <span>📄 {{ book.total_sentences || 0 }} 个句子</span>
            <span>📅 {{ formatDate(book.created_at) }}</span>
          </div>
        </div>
        <div class="book-actions" @click.stop>
          <button @click="deleteBook(book)" class="btn-delete">删除</button>
        </div>
      </div>
      
      <div v-if="books.length === 0" class="empty-books">
        <p>暂无书籍，请上传TXT文件开始学习</p>
      </div>
    </div>

    <!-- 上传TXT文件模态框 -->
    <div v-if="showUploadModal" class="modal-overlay" @click.self="showUploadModal = false">
      <div class="modal-content">
        <h3>上传TXT文件</h3>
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
          <h4>文件预览</h4>
          <div class="preview-content">
            <p><strong>文件名：</strong>{{ fileName }}</p>
            <p><strong>句子数量：</strong>{{ parsedSentences.length }}</p>
          </div>
          
          <div class="book-info-form">
            <input v-model="bookName" placeholder="书籍名称" />
            <textarea v-model="bookDescription" placeholder="书籍描述" rows="3"></textarea>
            <input v-model="bookAuthor" placeholder="作者" />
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
import api from '../api'

const books = ref([])
const selectedBook = ref(null)
const showUploadModal = ref(false)
const fileContent = ref('')
const fileName = ref('')
const parsedSentences = ref([])
const bookName = ref('')
const bookDescription = ref('')
const bookAuthor = ref('')
const fileInput = ref(null)

const emit = defineEmits(['select-book'])

// 加载书籍列表
const loadBooks = async () => {
  try {
    const data = await api.getBooks()
    books.value = data
  } catch (error) {
    console.error('加载书籍失败:', error)
    alert('加载书籍失败：' + error.message)
  }
}

// 选择书籍
const selectBook = (book) => {
  selectedBook.value = book
  console.log(book)
  emit('select-book', book)
}

// 删除书籍
const deleteBook = async (book) => {
  if (!confirm(`确定要删除《${book.name}》吗？该操作将删除所有相关句子！`)) return
  
  try {
    await api.deleteBook(book.id)
    await loadBooks()
    if (selectedBook.value?.id === book.id) {
      selectedBook.value = null
      emit('select-book', null)
    }
  } catch (error) {
    console.error('删除书籍失败:', error)
    alert('删除书籍失败：' + error.message)
  }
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
  const sentences = []
  
  for (const line of lines) {
    if (!line.trim()) continue
    
    // 按制表符分割
    let parts = line.split('\t')
    
    // 如果没有制表符，尝试按两个以上空格分割
    if (parts.length === 1) {
      parts = line.split(/\s{2,}/)
    }
    
    if (parts.length >= 2) {
      sentences.push({
        english: parts[0].trim(),
        chinese: parts[1].trim()
      })
    }
  }
  
  parsedSentences.value = sentences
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

// 格式化日期
const formatDate = (date) => {
  if (!date) return ''
  const d = new Date(date)
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
}

onMounted(() => {
  loadBooks()
})
</script>

<style scoped>
.book-manager {
  padding: 1rem;
  height: 100%;
  overflow-y: auto;
}

.book-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #f0f0f0;
}

.book-header h2 {
  margin: 0;
  color: #333;
}

.btn-upload {
  padding: 0.5rem 1rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-upload:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102,126,234,0.4);
}

.book-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.book-card {
  display: flex;
  gap: 1rem;
  padding: 1rem;
  background: white;
  border-radius: 12px;
  border: 1px solid #e0e0e0;
  cursor: pointer;
  transition: all 0.3s;
}

.book-card:hover {
  transform: translateX(5px);
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  border-color: #667eea;
}

.book-card.active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-color: transparent;
}

.book-cover {
  width: 60px;
  height: 60px;
  background: #f7fafc;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
}

.book-card.active .book-cover {
  background: rgba(255,255,255,0.2);
}

.book-info {
  flex: 1;
}

.book-info h3 {
  margin: 0 0 0.5rem 0;
  font-size: 1.1rem;
}

.book-info p {
  margin: 0 0 0.5rem 0;
  font-size: 0.9rem;
  color: #666;
}

.book-card.active .book-info p {
  color: rgba(255,255,255,0.9);
}

.book-meta {
  display: flex;
  gap: 1rem;
  font-size: 0.8rem;
  color: #999;
}

.book-card.active .book-meta {
  color: rgba(255,255,255,0.8);
}

.book-actions {
  display: flex;
  align-items: center;
}

.btn-delete {
  padding: 0.25rem 0.75rem;
  background: #f56565;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.8rem;
}

.btn-delete:hover {
  background: #e53e3e;
}

.empty-books {
  text-align: center;
  padding: 3rem;
  color: #999;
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
  border-radius: 12px;
  padding: 2rem;
  width: 90%;
  max-width: 600px;
  max-height: 80vh;
  overflow-y: auto;
}

.modal-content h3 {
  margin: 0 0 1rem 0;
  color: #333;
}

.upload-area {
  margin-bottom: 1rem;
}

.upload-placeholder {
  border: 2px dashed #ccc;
  border-radius: 8px;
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
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid #e0e0e0;
}

.preview-content {
  background: #f7fafc;
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1rem;
}

.book-info-form {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.book-info-form input,
.book-info-form textarea {
  padding: 0.5rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 0.9rem;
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
  border-radius: 4px;
  cursor: pointer;
}

.btn-confirm {
  background: #48bb78;
  color: white;
}

.btn-confirm:hover {
  background: #38a169;
}

.btn-cancel {
  background: #f56565;
  color: white;
}

.btn-cancel:hover {
  background: #e53e3e;
}
</style>