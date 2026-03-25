<template>
  <div class="ai-chat-overlay" @click.self="handleClose">
    <div class="ai-chat-modal">

      <!-- Header -->
      <div class="chat-header">
        <h3>🤖 AI学习助手</h3>
        <button @click="handleClose">×</button>
      </div>

      <!-- Context -->
      <div class="chat-context">
        <strong>当前句子：</strong>
        <span>{{ sentence?.english || '' }}</span>
      </div>

      <!-- Messages -->
      <div class="chat-messages" ref="messagesContainer">

        <div v-if="messages.length === 0" class="welcome">
          <p>👋 你好！可以问我：</p>
          <ul>
            <li>语法结构</li>
            <li>重点词汇</li>
            <li>句子逻辑</li>
          </ul>
        </div>

        <div
          v-for="(msg, i) in messages"
          :key="i"
          class="message"
          :class="msg.role"
        >
          <div class="avatar">
            {{ msg.role === 'user' ? '👤' : '🤖' }}
          </div>

          <!-- 直接使用 v-html 渲染 -->
          <!-- 在模板中临时添加调试 -->

<!-- 添加调试信息 -->

        </div>

        <!-- loading -->
        <div v-if="loading" class="message assistant">
          <div class="avatar">🤖</div>
          <div class="content typing">
            <span></span><span></span><span></span>
          </div>
        </div>

      </div>

      <!-- Input -->
      <div class="chat-input">
        <textarea
          v-model="question"
          @keydown.enter.prevent="handleEnter"
          placeholder="输入问题..."
        />
        <button @click="handleAsk" :disabled="loading">
          发送
        </button>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, nextTick, watch } from 'vue'
import api from '../api'

const props = defineProps({
  sentence: {
    type: Object,
    default: () => ({})
  }
})

const emit = defineEmits(['close'])

const question = ref('')
const messages = ref([])
const loading = ref(false)
const messagesContainer = ref(null)

// 调试：打印消息内容
watch(messages, (newMessages) => {
  console.log('消息更新:', newMessages)
  scrollBottom()
}, { deep: true })

// 发送
const handleAsk = async () => {
  if (!question.value.trim()) return

  const userMsg = {
    role: 'user',
    content: question.value
  }
  messages.value.push(userMsg)

  const q = question.value
  question.value = ''

  await scrollBottom()
  loading.value = true

  try {
    const res = await api.askAI(props.sentence.id, q)
    console.log('AI返回数据:', res)
    
    // 确保 answer 存在且是字符串
    let aiContent = ''
    if (res.answer) {
      // 如果 answer 是对象，提取其内容
      if (typeof res.answer === 'object') {
        aiContent = res.answer.content || res.answer.text || JSON.stringify(res.answer)
      } else {
        aiContent = res.answer
      }
    } else {
      aiContent = '抱歉，没有返回内容'
    }
    
    messages.value.push({
      role: 'assistant',
      content: aiContent
    })

  } catch (error) {
    console.error('AI请求失败:', error)
    messages.value.push({
      role: 'assistant',
      content: '请求失败，请稍后再试'
    })
  }

  loading.value = false
  await scrollBottom()
}

// Enter发送
const handleEnter = (e) => {
  if (!e.shiftKey) {
    e.preventDefault()
    handleAsk()
  }
}

// 滚动
const scrollBottom = async () => {
  await nextTick()
  const el = messagesContainer.value
  if (el) {
    el.scrollTop = el.scrollHeight
  }
}

const handleClose = () => emit('close')
</script>

