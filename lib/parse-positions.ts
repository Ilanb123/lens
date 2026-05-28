import Anthropic from "@anthropic-ai/sdk";
import { PARSE_SYSTEM_PROMPT } from "@/prompts/parse-system-prompt";

export interface Position {
  ticker: string;
  shares: number;
  cost_basis_per_share: number | null;
}

export async function parsePositions(rawText: string): Promise<Position[]> {
  const client = new Anthropic();

  const message = await client.messages.create({
    model: "claude-sonnet-4-5",
    max_tokens: 1024,
    system: PARSE_SYSTEM_PROMPT,
    messages: [{ role: "user", content: rawText }],
  });

  const content = message.content[0];
  if (content.type !== "text") {
    return [];
  }

  try {
    const clean = content.text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
    const parsed = JSON.parse(clean);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (p) =>
        typeof p.ticker === "string" &&
        typeof p.shares === "number" &&
        p.shares > 0
    );
  } catch {
    return [];
  }
}
