<template>
  <div class="sentence-list">
    <h3>句子列表 ({{ sentences.length }})</h3>
    <div class="list-items">
      <div
        v-for="sentence in sentences"
        :key="sentence.id"
        class="list-item"
        :class="{ active: selectedId === sentence.id }"
        @click="$emit('select', sentence)"
      >
        <div class="item-english">{{ sentence.english }}</div>
        <div class="item-chinese">{{ sentence.chinese }}</div>
        <div class="item-difficulty">
          难度: {{ '⭐'.repeat(sentence.difficulty) }}
        </div>
      </div>
      <div v-if="sentences.length === 0 && !loading" class="empty">
        暂无句子
      </div>
    </div>
    <div v-if="loading" class="loading">加载中...</div>
  </div>
</template>

<script setup>
defineProps({
  sentences: {
    type: Array,
    default: () => []
  },
  selectedId: {
    type: [Number, String],
    default: null
  },
  loading: {
    type: Boolean,
    default: false
  }
})

defineEmits(['select'])
</script>

<style scoped>
.sentence-list {
  padding: 1rem;
}

.sentence-list h3 {
  margin-bottom: 1rem;
  color: #333;
}

.list-items {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.list-item {
  padding: 1rem;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
  background: white;
}

.list-item:hover {
  transform: translateX(5px);
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  border-color: #667eea;
}

.list-item.active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-color: transparent;
}

.item-english {
  font-weight: 600;
  margin-bottom: 0.5rem;
  font-size: 1rem;
}

.item-chinese {
  font-size: 0.9rem;
  color: #666;
  margin-bottom: 0.5rem;
}

.list-item.active .item-chinese {
  color: rgba(255,255,255,0.9);
}

.item-difficulty {
  font-size: 0.8rem;
  color: #999;
}

.list-item.active .item-difficulty {
  color: rgba(255,255,255,0.8);
}

.loading, .empty {
  text-align: center;
  padding: 2rem;
  color: #999;
}
</style>