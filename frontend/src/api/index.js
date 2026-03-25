import axios from 'axios'

const apiClient = axios.create({
  baseURL: '/api',
  timeout: 3000000,
  headers: {
    'Content-Type': 'application/json'
  }
})

apiClient.interceptors.request.use(
  config => {
    console.log('请求:', config.method.toUpperCase(), config.url, config.params || config.data);
    return config;
  },
  error => Promise.reject(error)
)

apiClient.interceptors.response.use(
  response => {
    console.log('响应:', response.status, response.data);
    return response.data;
  },
  error => {
    console.error('API错误:', error.response?.data || error.message);
    return Promise.reject(error);
  }
)

export default {
  // 书籍相关
  getBooks() {
    return apiClient.get('/books')
  },
  getBook(id) {
    return apiClient.get(`/books/${id}`)
  },
  createBook(data) {
    return apiClient.post('/books', data)
  },
  updateBook(id, data) {
    return apiClient.put(`/books/${id}`, data)
  },
  deleteBook(id) {
    return apiClient.delete(`/books/${id}`)
  },
  uploadTxtFile(data) {
    return apiClient.post('/books/upload', data)
  },
  
  // 句子相关
  getSentences(params) {
    // 过滤掉无效参数
    const cleanParams = {};
    if (params.page) cleanParams.page = params.page;
    if (params.limit) cleanParams.limit = params.limit;
    if (params.search && params.search.trim()) cleanParams.search = params.search.trim();
    if (params.bookId && params.bookId !== 'null' && params.bookId !== 'undefined') cleanParams.bookId = params.bookId;
    
    return apiClient.get('/sentences', { params: cleanParams })
  },
  getSentencesByBook(bookId, params) {
    // 过滤掉无效参数
    const cleanParams = {};
    if (params.page) cleanParams.page = params.page;
    if (params.limit) cleanParams.limit = params.limit;
    if (params.search && params.search.trim()) cleanParams.search = params.search.trim();
    
    return apiClient.get(`/sentences/book/${bookId}`, { params: cleanParams })
  },
  getSentence(id) {
    return apiClient.get(`/sentences/${id}`)
  },
  createSentence(data) {
    return apiClient.post('/sentences', data)
  },
  updateSentence(id, data) {
    return apiClient.put(`/sentences/${id}`, data)
  },
  deleteSentence(id) {
    return apiClient.delete(`/sentences/${id}`)
  },
  askAI(id, question) {
    return apiClient.post(`/sentences/${id}/ai`, { question })
  }
}