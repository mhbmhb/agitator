/**
 * Report generator — synthesizes debate into a hypothesis tree.
 *
 * Uses Sonnet for the final synthesis (worth the cost for quality).
 */

import Anthropic from "@anthropic-ai/sdk";

const REPORT_SYSTEM = `You are a sharp analyst who synthesizes multi-persona debate results into a hypothesis tree.

Given debate transcripts from multiple personas (each with public roles and hidden motives), produce:

1. **仮説ツリー** — A tree of "かもしれない" hypotheses, showing cause-effect chains.
   Format each branch with └─ and ├─ characters.
   Max depth: 3 levels. Include the persona name who raised each hypothesis.

2. **裏の力学** — What hidden dynamics are actually driving this issue?
   Based on the "expose" round where personas revealed their real motives.

3. **死角** — What did NO persona mention? What's the blind spot?

4. **確度マップ** — Rate each top-level hypothesis:
   [高] very likely / [中] plausible / [低] unlikely but worth watching

Write in Japanese. Be concise and sharp. No padding.`;

/**
 * Generate the final synthesis report
 * @param {Anthropic} client
 * @param {string} topic
 * @param {Array} turns - all debate turns
 * @returns {Promise<string>}
 */
export async function generateReport(client, topic, turns) {
  const transcript = turns
    .map(
      (t) =>
        `[${t.persona}（${t.role}）| ${t.round} | hat: ${t.hat}]\n${t.content}`
    )
    .join("\n\n---\n\n");

  const res = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 3000,
    system: REPORT_SYSTEM,
    messages: [
      {
        role: "user",
        content: `Topic: ${topic}\n\n--- DEBATE TRANSCRIPT ---\n\n${transcript}\n\n--- END ---\n\nSynthesize into a hypothesis tree report.`,
      },
    ],
  });

  return res.content[0].text;
}
