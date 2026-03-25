import OpenAI from 'openai';

// 初始化 DeepSeek 客户端
const client = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY,
  baseURL: 'https://api.deepseek.com/v1'
});

// 分析句子
export const analyzeSentence = async (english, chinese) => {
  try {
    const prompt = `
      请分析以下英文句子：
      英文：${english}
      中文：${chinese}
      
      返回格式：
      {
        "vocabulary": [{"word": "单词", "meaning": "释义", "example": "例句"}],
        "grammar": [{"point": "语法点", "explanation": "解释"}],
        "structure": "句子结构分析",
        "suggestions": "学习建议"
      }
    `;

    const completion = await client.chat.completions.create({
      model: "deepseek-chat", // DeepSeek 模型
      messages: [
        {
          role: "system",
          content: "你是一个专业的英语教师，擅长分析英语句子的学习难点。"
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7,
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(completion.choices[0].message.content);
    return {
      vocabulary: result.vocabulary || [],
      grammar: result.grammar || [],
      structure: result.structure || '',
      suggestions: result.suggestions || ''
    };
  } catch (error) {
    console.error('DeepSeek分析失败:', error);
    return {
      vocabulary: [],
      grammar: [],
      structure: '分析暂不可用',
      suggestions: '请稍后再试'
    };
  }
};

// 回答问题
export const answerQuestion = async (sentence, question) => {
  try {
    const prompt = `
你是一名英语老师，请基于句子回答问题。

【句子】
${sentence.english}
${sentence.chinese}

【问题】
${question}

【要求】
1. 使用标准 html的标签格式 输出
2. 我用v-html直接渲染可以得出清晰结构 段落分明

`;

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: "你是一个专业英语老师"
        },
        {
          role: "user",
          content: prompt
        }
      ],

      // 🚀 性能优化关键
      temperature: 0.3,        // 更稳定更快
      max_tokens: 600,         // 限制长度（提速关键）
      stream: false         // 如果你要更快可以改 true（后面教你）
    });

    return completion.choices[0].message.content;

  } catch (error) {
    console.error('DeepSeek回答失败:', error);
    return '❌ 请求失败，请稍后再试';
  }
};