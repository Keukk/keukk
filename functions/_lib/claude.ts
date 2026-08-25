export interface ClaudeMessage {
  role: "user" | "assistant";
  content: string;
}

const CLAUDE_MODEL = "claude-sonnet-5";
const API_URL = "https://api.anthropic.com/v1/messages";

export async function callClaude(
  apiKey: string,
  system: string,
  messages: ClaudeMessage[],
  maxTokens = 500
): Promise<string> {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: CLAUDE_MODEL,
      max_tokens: maxTokens,
      system,
      messages,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Claude API error (${res.status}): ${errText}`);
  }

  const data: { content: { type: string; text?: string }[] } = await res.json();
  const textBlock = data.content.find((b) => b.type === "text");
  return textBlock?.text ?? "";
}
