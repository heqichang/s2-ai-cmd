import { AIConfig, ChatMessage, AIResponse } from './types';
import { getSystemPrompt } from './prompt';

export class AIClient {
  private config: AIConfig;

  constructor(config: AIConfig) {
    this.config = config;
  }

  async generateCommand(userInput: string, shellName: string): Promise<AIResponse> {
    const systemPrompt = getSystemPrompt(shellName);
    const messages: ChatMessage[] = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userInput },
    ];

    try {
      const response = await fetch(`${this.config.baseUrl.replace(/\/$/, '')}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.config.apiKey}`,
        },
        body: JSON.stringify({
          model: this.config.model,
          messages,
        }),
      });

      if (response.status === 401 || response.status === 403) {
        throw new Error('认证失败：API Key 无效，请检查您的 API Key 配置');
      }

      if (!response.ok) {
        const errorText = await response.text().catch(() => '');
        throw new Error(`请求失败：HTTP ${response.status} ${errorText || response.statusText}`);
      }

      const data = await response.json() as any;
      const content = data?.choices?.[0]?.message?.content;

      if (!content || typeof content !== 'string') {
        throw new Error('AI 返回的响应格式无效，请稍后重试');
      }

      return this.parseAIResponse(content);
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes('认证失败') || error.message.includes('请求失败')) {
          throw error;
        }
        const networkErrorPatterns = [
          'fetch',
          'network',
          'ECONNREFUSED',
          'ENOTFOUND',
          'ECONNRESET',
          'ETIMEDOUT',
          'Failed to parse URL',
          'getaddrinfo',
          'socket hang up',
        ];
        if (networkErrorPatterns.some(pattern => 
          error.message.toLowerCase().includes(pattern.toLowerCase())
        )) {
          throw new Error('网络错误：无法连接到 AI 服务，请检查网络连接和 baseUrl 配置');
        }
      }
      throw new Error(`生成命令时发生错误：${error instanceof Error ? error.message : String(error)}`);
    }
  }

  private parseAIResponse(content: string): AIResponse {
    let jsonStr = content.trim();

    const jsonBlockMatch = jsonStr.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (jsonBlockMatch) {
      jsonStr = jsonBlockMatch[1].trim();
    }

    const firstBrace = jsonStr.indexOf('{');
    const lastBrace = jsonStr.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      jsonStr = jsonStr.substring(firstBrace, lastBrace + 1);
    }

    try {
      const parsed = JSON.parse(jsonStr);
      if (!parsed.command || typeof parsed.command !== 'string') {
        throw new Error('AI 返回的 JSON 中缺少 command 字段');
      }
      return {
        command: parsed.command,
        explanation: parsed.explanation,
      };
    } catch (parseError) {
      throw new Error(`解析 AI 响应失败：无法解析 JSON 格式`);
    }
  }
}
