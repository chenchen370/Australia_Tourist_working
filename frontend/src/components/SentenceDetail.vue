<template>
  <div class="sentence-detail">
        <div class="detail-header">
        <h2>{{ isEditing ? '编辑句子' : '句子详情' }}</h2>
        <div class="header-actions">
            <button @click="$emit('close')" class="btn-close">✕</button>
            <template v-if="!isEditing">
            <button @click="startEdit" class="btn-edit">编辑</button>
            <button @click="$emit('ask-ai')" class="btn-ai">🤖 AI助手</button>
            </template>
            <template v-else>
            <button @click="save" class="btn-save">保存</button>
            <button @click="cancel" class="btn-cancel">取消</button>
            </template>
        </div>
        </div>

    <div v-if="!isEditing" class="detail-content">
      <div class="sentence-section">
        <h3>英文句子</h3>
        <div class="english-text">{{ sentence.english }}</div>
      </div>

      <div class="sentence-section">
        <h3>中文翻译</h3>
        <div class="chinese-text">{{ sentence.chinese }}</div>
      </div>

      <div class="sentence-section">
        <h3>难度等级</h3>
        <div class="difficulty">{{ '⭐'.repeat(sentence.difficulty) }}</div>
      </div>

      <div v-if="sentence.tags && sentence.tags.length" class="sentence-section">
        <h3>标签</h3>
        <div class="tags">
          <span v-for="tag in sentence.tags" :key="tag" class="tag">{{ tag }}</span>
        </div>
      </div>

      <div v-if="sentence.vocabulary && sentence.vocabulary.length" class="sentence-section">
        <h3>📖 重点词汇</h3>
        <div class="vocabulary-list">
          <div v-for="(item, index) in sentence.vocabulary" :key="index" class="vocab-item">
            <div class="vocab-word">{{ item.word }}</div>
            <div class="vocab-meaning">{{ item.meaning }}</div>
            <div class="vocab-example">{{ item.example }}</div>
          </div>
        </div>
      </div>

      <div v-if="sentence.grammar && sentence.grammar.length" class="sentence-section">
        <h3>📝 语法难点</h3>
        <div class="grammar-list">
          <div v-for="(item, index) in sentence.grammar" :key="index" class="grammar-item">
            <div class="grammar-point">{{ item.point }}</div>
            <div class="grammar-explanation">{{ item.explanation }}</div>
          </div>
        </div>
      </div>

      <div v-if="sentence.structure" class="sentence-section">
        <h3>🔍 句子结构分析</h3>
        <div class="structure">{{ sentence.structure }}</div>
      </div>

      <div v-if="sentence.suggestions" class="sentence-section">
        <h3>💡 学习建议</h3>
        <div class="suggestions">{{ sentence.suggestions }}</div>
      </div>
    </div>

    <div v-else class="edit-form">
      <div class="form-group">
        <label>英文句子</label>
        <textarea v-model="editedSentence.english" rows="3"></textarea>
      </div>

      <div class="form-group">
        <label>中文翻译</label>
        <textarea v-model="editedSentence.chinese" rows="2"></textarea>
      </div>

      <div class="form-group">
        <label>难度 (1-5)</label>
        <select v-model="editedSentence.difficulty">
          <option v-for="num in 5" :key="num" :value="num">{{ '⭐'.repeat(num) }}</option>
        </select>
      </div>

      <div class="form-group">
        <label>标签 (用逗号分隔)</label>
        <input v-model="tagsString" placeholder="标签1, 标签2, 标签3" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  sentence: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['update', 'ask-ai'])

const isEditing = ref(false)
const editedSentence = ref({ ...props.sentence })

const tagsString = computed({
  get: () => editedSentence.value.tags?.join(', ') || '',
  set: (val) => {
    editedSentence.value.tags = val.split(',').map(t => t.trim()).filter(t => t)
  }
})

const startEdit = () => {
  editedSentence.value = { ...props.sentence }
  isEditing.value = true
}

const save = () => {
  emit('update', editedSentence.value)
  isEditing.value = false
}

const cancel = () => {
  isEditing.value = false
}
</script>

<style scoped>
.sentence-detail {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 4px 20px rgba(0,0,0,0.1);
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #f0f0f0;
}

.detail-header h2 {
  color: #333;
  font-size: 1.5rem;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 1rem;
}

.header-actions button {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: all 0.3s;
}

.btn-edit {
  background: #667eea;
  color: white;
}

.btn-edit:hover {
  background: #5a67d8;
  transform: translateY(-2px);
}

.btn-ai {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-ai:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102,126,234,0.4);
}

.btn-save {
  background: #48bb78;
  color: white;
}

.btn-save:hover {
  background: #38a169;
  transform: translateY(-2px);
}

.btn-cancel {
  background: #f56565;
  color: white;
}

.btn-cancel:hover {
  background: #e53e3e;
  transform: translateY(-2px);
}

.sentence-section {
  margin-bottom: 2rem;
}

.sentence-section h3 {
  color: #667eea;
  margin-bottom: 1rem;
  font-size: 1.2rem;
}

.english-text {
  font-size: 1.2rem;
  line-height: 1.6;
  color: #333;
  background: #f7fafc;
  padding: 1rem;
  border-radius: 8px;
  border-left: 4px solid #667eea;
}

.chinese-text {
  font-size: 1.1rem;
  color: #4a5568;
  background: #f7fafc;
  padding: 1rem;
  border-radius: 8px;
}

.difficulty {
  font-size: 1.2rem;
  letter-spacing: 2px;
}

.tags {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.tag {
  background: #edf2f7;
  color: #4a5568;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.9rem;
}

.vocabulary-list,
.grammar-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.vocab-item,
.grammar-item {
  background: #f7fafc;
  padding: 1rem;
  border-radius: 8px;
}

.vocab-word {
  font-weight: 600;
  color: #667eea;
  margin-bottom: 0.5rem;
  font-size: 1.1rem;
}

.vocab-meaning {
  color: #4a5568;
  margin-bottom: 0.5rem;
}

.vocab-example,
.grammar-explanation {
  color: #718096;
  font-size: 0.9rem;
  font-style: italic;
}

.grammar-point {
  font-weight: 600;
  color: #667eea;
  margin-bottom: 0.5rem;
}

.structure,
.suggestions {
  background: #f7fafc;
  padding: 1rem;
  border-radius: 8px;
  line-height: 1.6;
  color: #4a5568;
}

.edit-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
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
  border-radius: 8px;
  font-size: 1rem;
  font-family: inherit;
  transition: all 0.3s;
}

.form-group textarea:focus,
.form-group input:focus,
.form-group select:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 2px rgba(102,126,234,0.1);
}

.form-group textarea {
  resize: vertical;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .sentence-detail {
    padding: 1rem;
  }
  
  .detail-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .detail-header h2 {
    font-size: 1.2rem;
  }
  
  .english-text,
  .chinese-text {
    font-size: 1rem;
  }
  
  .vocab-word,
  .grammar-point {
    font-size: 1rem;
  }
}
.btn-close {
  background: #f0f0f0;
  color: #666;
  width: 32px;
  height: 32px;
  padding: 0;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-close:hover {
  background: #e0e0e0;
  transform: none;
}
</style>