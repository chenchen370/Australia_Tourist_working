<template>
  <div class="sentence-detail-page">
    <div class="detail-container" v-if="sentence">
      <div class="detail-nav">
        <button @click="goBack" class="back-btn">
          ← 返回列表
        </button>
        <div class="nav-actions">
          <button @click="startEdit" class="edit-btn">✏️ 编辑</button>
          <button @click="deleteSentence" class="delete-btn">🗑️ 删除</button>
        </div>
      </div>

      <div class="detail-card">
        <div class="sentence-header">
          <div class="difficulty-badge">
            <span class="label">难度</span>
            <span class="stars">{{ '⭐'.repeat(sentence.difficulty) }}</span>
          </div>
          <div class="tags" v-if="sentence.tags && sentence.tags.length">
            <span v-for="tag in sentence.tags" :key="tag" class="tag">{{ tag }}</span>
          </div>
        </div>

        <div class="sentence-content">
          <div class="english-section">
            <div class="section-icon">🇬🇧</div>
            <div class="section-text">
              <div class="english-header">
                <h3>英文句子</h3>
                <button 
                  @click="speakSentence" 
                  class="speak-btn" 
                  :class="{ 'speaking': isSpeaking }"
                  :disabled="isSpeaking"
                >
                  <span class="speak-icon">{{ isSpeaking ? '🔊' : '🔈' }}</span>
                  {{ isSpeaking ? '朗读中...' : '朗读句子' }}
                </button>
              </div>
              <p class="english-text">{{ sentence.english }}</p>
            </div>
          </div>

          <div class="chinese-section">
            <div class="section-icon">🇨🇳</div>
            <div class="section-text">
              <h3>中文翻译</h3>
              <p class="chinese-text">{{ sentence.chinese }}</p>
            </div>
          </div>
        </div>

        <!-- 添加语音控制栏 -->
        <div class="voice-controls" v-if="showVoiceControls">
          <div class="voice-controls-header">
            <span class="voice-icon">🎤</span>
            <span>语音设置</span>
          </div>
          <div class="voice-controls-content">
            <div class="control-group">
              <label>语速</label>
              <input 
                type="range" 
                v-model="speechRate" 
                min="0.5" 
                max="2" 
                step="0.1"
                @change="updateSpeechSettings"
              />
              <span class="value">{{ speechRate }}x</span>
            </div>
            <div class="control-group">
              <label>音调</label>
              <input 
                type="range" 
                v-model="speechPitch" 
                min="0.5" 
                max="2" 
                step="0.1"
                @change="updateSpeechSettings"
              />
              <span class="value">{{ speechPitch }}</span>
            </div>
            <div class="control-group">
              <label>语音</label>
              <select v-model="selectedVoice" @change="updateSpeechSettings">
                <option v-for="voice in availableVoices" :key="voice.name" :value="voice.name">
                  {{ voice.name }} ({{ voice.lang }})
                </option>
              </select>
            </div>
          </div>
        </div>

        <div class="ai-assistant">
          <div class="ai-header" @click="showAIChat = !showAIChat">
            <div class="ai-title">
              <span class="ai-icon">🤖</span>
              <span>AI 学习助手</span>
            </div>
            <span class="toggle-icon">{{ showAIChat ? '▼' : '▲' }}</span>
          </div>
          
          <div v-show="showAIChat" class="ai-content">
            <div class="chat-messages" ref="messagesContainer">
              <div v-if="chatMessages.length === 0" class="welcome-message">
                <p>👋 你好！我是你的英语学习助手。</p>
                <p>你可以问我关于这个句子的任何问题：</p>
                <ul>
                  <li>这个句子的语法结构是怎样的？</li>
                  <li>有哪些重点单词？</li>
                  <li>怎么理解这个句子的逻辑？</li>
                  <li>这个句子的难点是什么？</li>
                </ul>
              </div>
              
              <div
                v-for="(msg, index) in chatMessages"
                :key="index"
                class="message"
                :class="msg.role"
              >
                <div class="message-avatar">
                  {{ msg.role === 'user' ? '👤' : '🤖' }}
                </div>
                <div class="message-content" v-html="msg.content"></div>
              </div>
              
              <div v-if="chatLoading" class="message assistant">
                <div class="message-avatar">🤖</div>
                <div class="message-content">
                  <div class="typing-indicator">
                    <span></span><span></span><span></span>
                  </div>
                </div>
              </div>
            </div>
            
            <div class="chat-input">
              <textarea
                v-model="question"
                @keypress="handleKeyPress"
                placeholder="输入你的问题..."
                rows="2"
              ></textarea>
              <button @click="askAI" :disabled="chatLoading || !question.trim()">
                发送
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 学习笔记区域 -->
      <div class="notes-card" v-if="sentence.vocabulary?.length || sentence.grammar?.length || sentence.structure">
        <div class="notes-header">
          <h3>📝 学习笔记</h3>
        </div>
        
        <div v-if="sentence.vocabulary && sentence.vocabulary.length" class="notes-section">
          <h4>📖 重点词汇</h4>
          <div class="vocabulary-list">
            <div v-for="(item, idx) in sentence.vocabulary" :key="idx" class="vocab-item">
              <div class="vocab-word">{{ item.word }}</div>
              <div class="vocab-meaning">{{ item.meaning }}</div>
              <div class="vocab-example">{{ item.example }}</div>
            </div>
          </div>
        </div>
        
        <div v-if="sentence.grammar && sentence.grammar.length" class="notes-section">
          <h4>📝 语法难点</h4>
          <div class="grammar-list">
            <div v-for="(item, idx) in sentence.grammar" :key="idx" class="grammar-item">
              <div class="grammar-point">{{ item.point }}</div>
              <div class="grammar-explanation">{{ item.explanation }}</div>
            </div>
          </div>
        </div>
        
        <div v-if="sentence.structure" class="notes-section">
          <h4>🔍 句子结构分析</h4>
          <div class="structure-text">{{ sentence.structure }}</div>
        </div>
        
        <div v-if="sentence.suggestions" class="notes-section">
          <h4>💡 学习建议</h4>
          <div class="suggestions-text">{{ sentence.suggestions }}</div>
        </div>
      </div>
    </div>

    <div v-else class="loading-container">
      <div class="spinner"></div>
      <p>加载中...</p>
    </div>

    <!-- 编辑模态框 -->
    <div v-if="isEditing" class="modal-overlay" @click.self="isEditing = false">
      <div class="edit-modal">
        <h3>编辑句子</h3>
        <div class="edit-form">
          <div class="form-group">
            <label>英文句子</label>
            <textarea v-model="editForm.english" rows="4"></textarea>
          </div>
          <div class="form-group">
            <label>中文翻译</label>
            <textarea v-model="editForm.chinese" rows="2"></textarea>
          </div>
          <div class="form-group">
            <label>难度 (1-5)</label>
            <select v-model="editForm.difficulty">
              <option v-for="n in 5" :key="n" :value="n">{{ '⭐'.repeat(n) }}</option>
            </select>
          </div>
          <div class="form-group">
            <label>标签 (用逗号分隔)</label>
            <input v-model="editForm.tagsStr" placeholder="语法, 词汇, 句型" />
          </div>
        </div>
        <div class="modal-actions">
          <button @click="saveEdit" class="save-btn">保存</button>
          <button @click="isEditing = false" class="cancel-btn">取消</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '../api'

const route = useRoute()
const router = useRouter()
const sentence = ref(null)
const isEditing = ref(false)
const editForm = ref({
  english: '',
  chinese: '',
  difficulty: 3,
  tags: [],
  tagsStr: ''
})
const showAIChat = ref(true)
const question = ref('')
const chatMessages = ref([])
const chatLoading = ref(false)
const messagesContainer = ref(null)

// 语音相关状态
const isSpeaking = ref(false)
const showVoiceControls = ref(false)
const speechRate = ref(1)
const speechPitch = ref(1)
const selectedVoice = ref('')
const availableVoices = ref([])
let speechSynthesis = null
let currentUtterance = null

// 初始化语音合成
const initSpeechSynthesis = () => {
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    speechSynthesis = window.speechSynthesis
    
    // 加载可用语音
    const loadVoices = () => {
      availableVoices.value = speechSynthesis.getVoices().filter(voice => 
        voice.lang.startsWith('en') // 只显示英语语音
      )
      if (availableVoices.value.length > 0 && !selectedVoice.value) {
        // 默认选择第一个英语语音
        selectedVoice.value = availableVoices.value[0].name
      }
    }
    
    loadVoices()
    
    // 某些浏览器需要等待 voiceschanged 事件
    if (speechSynthesis.onvoiceschanged !== undefined) {
      speechSynthesis.onvoiceschanged = loadVoices
    }
  } else {
    console.warn('当前浏览器不支持语音合成')
  }
}

// 朗读句子
const speakSentence = () => {
  if (!sentence.value?.english) return
  
  // 如果正在朗读，先停止
  if (isSpeaking.value) {
    stopSpeaking()
    return
  }
  
  // 检查浏览器支持
  if (!speechSynthesis) {
    alert('您的浏览器不支持语音朗读功能')
    return
  }
  
  // 创建语音对象
  currentUtterance = new SpeechSynthesisUtterance(sentence.value.english)
  
  // 设置语音参数
  currentUtterance.rate = speechRate.value
  currentUtterance.pitch = speechPitch.value
  
  // 设置语音
  if (selectedVoice.value) {
    const voice = availableVoices.value.find(v => v.name === selectedVoice.value)
    if (voice) {
      currentUtterance.voice = voice
    }
  }
  
  // 设置事件监听
  currentUtterance.onstart = () => {
    isSpeaking.value = true
  }
  
  currentUtterance.onend = () => {
    isSpeaking.value = false
    currentUtterance = null
  }
  
  currentUtterance.onerror = (event) => {
    console.error('语音朗读出错:', event)
    isSpeaking.value = false
    currentUtterance = null
    alert('语音朗读失败，请重试')
  }
  
  // 开始朗读
  speechSynthesis.speak(currentUtterance)
}

// 停止朗读
const stopSpeaking = () => {
  if (speechSynthesis) {
    speechSynthesis.cancel()
    isSpeaking.value = false
    currentUtterance = null
  }
}

// 更新语音设置
const updateSpeechSettings = () => {
  // 如果正在朗读，应用新设置
  if (isSpeaking.value && currentUtterance) {
    const wasSpeaking = isSpeaking.value
    const currentText = currentUtterance.text
    
    stopSpeaking()
    
    // 重新朗读
    if (wasSpeaking && currentText) {
      currentUtterance = new SpeechSynthesisUtterance(currentText)
      currentUtterance.rate = speechRate.value
      currentUtterance.pitch = speechPitch.value
      
      const voice = availableVoices.value.find(v => v.name === selectedVoice.value)
      if (voice) {
        currentUtterance.voice = voice
      }
      
      currentUtterance.onstart = () => {
        isSpeaking.value = true
      }
      
      currentUtterance.onend = () => {
        isSpeaking.value = false
        currentUtterance = null
      }
      
      speechSynthesis.speak(currentUtterance)
    }
  }
}

// 加载句子详情
const loadSentence = async () => {
  try {
    const id = route.params.id
    const data = await api.getSentence(id)
    sentence.value = data
  } catch (error) {
    console.error('加载句子失败:', error)
    alert('加载句子失败')
    router.push('/')
  }
}

// 返回列表
const goBack = () => {
  router.push('/')
}

// 开始编辑
const startEdit = () => {
  editForm.value = {
    english: sentence.value.english,
    chinese: sentence.value.chinese,
    difficulty: sentence.value.difficulty,
    tags: [...(sentence.value.tags || [])],
    tagsStr: (sentence.value.tags || []).join(', ')
  }
  isEditing.value = true
}

// 保存编辑
const saveEdit = async () => {
  try {
    const updated = {
      ...editForm.value,
      tags: editForm.value.tagsStr.split(',').map(t => t.trim()).filter(t => t)
    }
    await api.updateSentence(sentence.value.id, updated)
    await loadSentence()
    isEditing.value = false
    alert('保存成功')
  } catch (error) {
    console.error('保存失败:', error)
    alert('保存失败')
  }
}

// 删除句子
const deleteSentence = async () => {
  if (!confirm('确定要删除这个句子吗？')) return
  
  try {
    await api.deleteSentence(sentence.value.id)
    alert('删除成功')
    router.push('/')
  } catch (error) {
    console.error('删除失败:', error)
    alert('删除失败')
  }
}

// AI问答
const askAI = async () => {
  if (!question.value.trim() || chatLoading.value) return
  
  const userMessage = { role: 'user', content: question.value }
  chatMessages.value.push(userMessage)
  const currentQuestion = question.value
  question.value = ''
  chatLoading.value = true
  
  await scrollToBottom()
  
  try {
    const response = await api.askAI(sentence.value.id, currentQuestion)
    const aiMessage = { role: 'assistant', content: response.answer }
    chatMessages.value.push(aiMessage)
    await scrollToBottom()
  } catch (error) {
    console.error('AI回答失败:', error)
    chatMessages.value.push({
      role: 'assistant',
      content: '抱歉，我暂时无法回答这个问题，请稍后再试。'
    })
  } finally {
    chatLoading.value = false
  }
}

// 键盘事件
const handleKeyPress = (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    askAI()
  }
}

// 滚动到底部
const scrollToBottom = async () => {
  await nextTick()
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}

// 切换语音控制面板
const toggleVoiceControls = () => {
  showVoiceControls.value = !showVoiceControls.value
}

// 组件卸载前停止朗读
onBeforeUnmount(() => {
  if (speechSynthesis) {
    speechSynthesis.cancel()
  }
})

onMounted(() => {
  loadSentence()
  initSpeechSynthesis()
})
</script>

<style scoped>
.sentence-detail-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 2rem;
}

.detail-container {
  max-width: 1000px;
  margin: 0 auto;
}

.detail-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.back-btn {
  padding: 0.5rem 1rem;
  background: white;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  font-size: 0.9rem;
  color: #667eea;
  transition: all 0.3s;
}

.back-btn:hover {
  transform: translateX(-3px);
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.nav-actions {
  display: flex;
  gap: 0.75rem;
}

.edit-btn, .delete-btn {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: all 0.3s;
}

.edit-btn {
  background: white;
  color: #48bb78;
}

.edit-btn:hover {
  background: #48bb78;
  color: white;
}

.delete-btn {
  background: white;
  color: #f56565;
}

.delete-btn:hover {
  background: #f56565;
  color: white;
}

.detail-card {
  background: white;
  border-radius: 24px;
  padding: 2rem;
  margin-bottom: 1.5rem;
  box-shadow: 0 10px 40px rgba(0,0,0,0.1);
}

.sentence-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #e2e8f0;
}

.difficulty-badge {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.label {
  font-size: 0.85rem;
  color: #a0aec0;
}

.stars {
  font-size: 0.9rem;
  letter-spacing: 1px;
}

.tags {
  display: flex;
  gap: 0.5rem;
}

.tag {
  background: #edf2f7;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.8rem;
  color: #4a5568;
}

.sentence-content {
  display: flex;
  flex-direction: column;
  gap: 2rem;
  margin-bottom: 2rem;
}

.english-section, .chinese-section {
  display: flex;
  gap: 1rem;
}

.section-icon {
  font-size: 2rem;
}

.section-text {
  flex: 1;
}

.english-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.section-text h3 {
  margin: 0;
  color: #4a5568;
  font-size: 0.9rem;
}

.speak-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.4rem 1rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  font-size: 0.85rem;
  transition: all 0.3s;
}

.speak-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102,126,234,0.4);
}

.speak-btn.speaking {
  background: linear-gradient(135deg, #f56565 0%, #ed64a6 100%);
  animation: pulse 1s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}

.speak-btn:disabled {
  cursor: not-allowed;
}

.speak-icon {
  font-size: 1rem;
}

.english-text {
  font-size: 1.2rem;
  line-height: 1.6;
  color: #2d3748;
  font-weight: 500;
  margin: 0;
}

.chinese-text {
  font-size: 1rem;
  line-height: 1.6;
  color: #718096;
  margin: 0;
}

.voice-controls {
  margin-top: 1rem;
  padding: 1rem;
  background: #f7fafc;
  border-radius: 12px;
  margin-bottom: 1rem;
}

.voice-controls-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
  font-weight: 600;
  color: #667eea;
}

.voice-icon {
  font-size: 1.2rem;
}

.voice-controls-content {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}

.control-group {
  flex: 1;
  min-width: 150px;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.control-group label {
  font-size: 0.85rem;
  color: #4a5568;
  font-weight: 500;
}

.control-group input[type="range"] {
  width: 100%;
  cursor: pointer;
}

.control-group select {
  padding: 0.4rem;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  font-size: 0.85rem;
}

.value {
  font-size: 0.85rem;
  color: #667eea;
  font-weight: 500;
}

.ai-assistant {
  border-top: 1px solid #e2e8f0;
  margin-top: 1rem;
}

.ai-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 0;
  cursor: pointer;
}

.ai-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  color: #667eea;
}

.ai-icon {
  font-size: 1.2rem;
}

.toggle-icon {
  color: #a0aec0;
}

.ai-content {
  padding-top: 1rem;
}

.chat-messages {
  max-height: 400px;
  overflow-y: auto;
  background: #f7fafc;
  border-radius: 12px;
  padding: 1rem;
  margin-bottom: 1rem;
}

.welcome-message {
  color: #4a5568;
  font-size: 0.9rem;
}

.welcome-message ul {
  margin: 0.5rem 0 0 1.5rem;
  padding: 0;
}

.message {
  display: flex;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.message-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
  flex-shrink: 0;
}

.message.user .message-avatar {
  background: #667eea;
}

.message.assistant .message-avatar {
  background: #48bb78;
}

.message-content {
  flex: 1;
  background: white;
  padding: 0.75rem;
  border-radius: 12px;
  line-height: 1.5;
  font-size: 0.9rem;
}

.message.user .message-content {
  background: #667eea;
  color: white;
}

.typing-indicator {
  display: flex;
  gap: 4px;
  padding: 4px 0;
}

.typing-indicator span {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #9ca3af;
  animation: typing 1.4s infinite;
}

@keyframes typing {
  0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
  30% { transform: translateY(-10px); opacity: 1; }
}

.chat-input {
  display: flex;
  gap: 0.75rem;
}

.chat-input textarea {
  flex: 1;
  padding: 0.75rem;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  font-size: 0.9rem;
  resize: none;
  font-family: inherit;
}

.chat-input textarea:focus {
  outline: none;
  border-color: #667eea;
}

.chat-input button {
  padding: 0.75rem 1.5rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s;
}

.chat-input button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102,126,234,0.4);
}

.chat-input button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.notes-card {
  background: white;
  border-radius: 24px;
  padding: 2rem;
  box-shadow: 0 10px 40px rgba(0,0,0,0.1);
}

.notes-header h3 {
  margin: 0 0 1.5rem 0;
  color: #2d3748;
}

.notes-section {
  margin-bottom: 2rem;
}

.notes-section h4 {
  margin: 0 0 1rem 0;
  color: #667eea;
  font-size: 1rem;
}

.vocabulary-list, .grammar-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.vocab-item, .grammar-item {
  background: #f7fafc;
  padding: 1rem;
  border-radius: 12px;
}

.vocab-word, .grammar-point {
  font-weight: 600;
  color: #667eea;
  margin-bottom: 0.5rem;
}

.vocab-meaning, .grammar-explanation {
  color: #4a5568;
  margin-bottom: 0.5rem;
}

.vocab-example {
  color: #718096;
  font-size: 0.85rem;
  font-style: italic;
}

.structure-text, .suggestions-text {
  background: #f7fafc;
  padding: 1rem;
  border-radius: 12px;
  line-height: 1.6;
  color: #4a5568;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  color: white;
}

.spinner {
  width: 50px;
  height: 50px;
  border: 3px solid rgba(255,255,255,0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 1rem;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.edit-modal {
  background: white;
  border-radius: 20px;
  padding: 2rem;
  width: 90%;
  max-width: 600px;
}

.edit-modal h3 {
  margin: 0 0 1.5rem 0;
}

.edit-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-group label {
  font-weight: 600;
  color: #4a5568;
}

.form-group textarea,
.form-group input,
.form-group select {
  padding: 0.75rem;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  font-size: 0.9rem;
  font-family: inherit;
}

.form-group textarea:focus,
.form-group input:focus,
.form-group select:focus {
  outline: none;
  border-color: #667eea;
}

.modal-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
}

.save-btn, .cancel-btn {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 8px;
  cursor: pointer;
}

.save-btn {
  background: #48bb78;
  color: white;
}

.cancel-btn {
  background: #f56565;
  color: white;
}

@media (max-width: 768px) {
  .sentence-detail-page {
    padding: 1rem;
  }
  
  .detail-card, .notes-card {
    padding: 1.5rem;
  }
  
  .english-text {
    font-size: 1rem;
  }
  
  .chat-input {
    flex-direction: column;
  }
  
  .voice-controls-content {
    flex-direction: column;
  }
  
  .english-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
}
</style>