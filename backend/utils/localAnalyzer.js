// 本地分析器（无需API）

// 分析句子
export const analyzeSentence = async (english, chinese) => {
  try {
    // 提取关键词（简单的单词提取）
    const words = english.toLowerCase().match(/[a-z]+/g) || [];
    const uniqueWords = [...new Set(words)];
    
    // 简单的语法分析
    let tense = "一般现在时";
    if (english.includes('have been') || english.includes('has been')) {
      tense = "现在完成时";
    } else if (english.includes('had been')) {
      tense = "过去完成时";
    } else if (english.includes('will')) {
      tense = "一般将来时";
    } else if (english.includes('ing')) {
      tense = "现在进行时";
    }
    
    // 判断句子类型
    let sentenceType = "陈述句";
    if (english.includes('?')) {
      sentenceType = "疑问句";
    } else if (english.includes('!')) {
      sentenceType = "感叹句";
    }
    
    const vocabulary = uniqueWords.slice(0, 5).map(word => ({
      word: word,
      meaning: '请查词典',
      example: `例句: This is an example with "${word}".`
    }));
    
    const grammar = [
      { point: "时态", explanation: `这个句子使用了${tense}` },
      { point: "句子类型", explanation: `这是一个${sentenceType}` },
      { point: "句子结构", explanation: "建议先找出主谓宾，再理解修饰成分。" }
    ];
    
    return {
      vocabulary: vocabulary,
      grammar: grammar,
      structure: `主语: ${words[0] || '未知'} + 谓语: ${words[1] || '未知'} + 宾语: ${words[2] || '未知'}`,
      suggestions: `1. 先理解句子主干\n2. 查阅生词释义\n3. 分析句子结构\n4. 尝试翻译成中文\n5. 模仿造句练习`
    };
  } catch (error) {
    console.error('本地分析失败:', error);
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
    const lowerQuestion = question.toLowerCase();
    const words = sentence.english.match(/[a-z]+/gi) || [];
    
    // 根据问题类型返回不同的回答
    if (lowerQuestion.includes('语法') || lowerQuestion.includes('结构')) {
      let tense = "一般现在时";
      if (sentence.english.includes('have been') || sentence.english.includes('has been')) {
        tense = "现在完成时";
      } else if (sentence.english.includes('had been')) {
        tense = "过去完成时";
      }
      
      return `📚 语法分析：
      
句子时态：${tense}
句子类型：陈述句
句子结构：${words.slice(0, 3).join(' → ')}

💡 学习建议：
1. 找出句子的主语和谓语
2. 识别修饰成分
3. 理解句子逻辑关系
4. 尝试用类似结构造句`;
      
    } else if (lowerQuestion.includes('单词') || lowerQuestion.includes('词汇')) {
      const uniqueWords = [...new Set(words)];
      return `📖 词汇分析：
      
句子中的主要词汇有：
${uniqueWords.slice(0, 8).map(w => `• ${w}`).join('\n')}

💡 学习建议：
1. 查阅生词的中文释义
2. 了解单词的词性和用法
3. 学习单词的常见搭配
4. 用新词造句加深记忆`;
      
    } else if (lowerQuestion.includes('翻译') || lowerQuestion.includes('意思')) {
      return `📝 翻译与理解：
      
中文翻译：${sentence.chinese}

💡 理解要点：
1. 确定主语：${words[0] || '主语'}
2. 理解谓语动作
3. 把握句子逻辑关系
4. 注意修饰成分的位置`;
      
    } else {
      return `📚 句子学习助手

当前句子：
英文：${sentence.english}
中文：${sentence.chinese}

您可以问我：
• "这个句子的语法结构是什么？"
• "有哪些重点单词？"
• "怎么翻译这个句子？"
• "这个句子的难点在哪里？"

我会帮您详细分析这个句子的学习要点！`;
    }
  } catch (error) {
    console.error('本地回答失败:', error);
    return '抱歉，我暂时无法回答这个问题。请尝试问一些关于语法、词汇或翻译的问题。';
  }
};