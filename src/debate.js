/**
 * Debate engine — runs hypothesis-chain rounds.
 *
 * Flow:
 *   Round 1 (Agitate): Each persona states their hypothesis ("かもしれない")
 *   Round 2 (React):   Each persona reacts to others' hypotheses with counter-hypotheses
 *   Round 3 (Expose):  Hidden motives surface — personas reveal why they REALLY care
 *
 * The magic: Round 3 forces the LLM out of "reasonable moderate" mode
 * by explicitly asking it to channel selfish, career-driven, fear-based reasoning.
 */

import Anthropic from "@anthropic-ai/sdk";

const ROUND_PROMPTS = {
  agitate: `You are {name}, {role}.
Your speech style: {speech_style}
Your current hat: {hat}

Hidden context (influences your reasoning but you don't say it directly): {hidden_motive}

Given this topic: "{topic}"

State your hypothesis: What MIGHT happen? Use "〜かもしれない" reasoning.
Think from your specific position and interests (including hidden ones).
Be concrete and specific, not generic. Name real institutions, mechanisms, precedents.
2-4 sentences max. Write in Japanese.`,

  react: `You are {name}, {role}.
Your speech style: {speech_style}
Your current hat: {hat}

Hidden context: {hidden_motive}

Topic: "{topic}"

Other personas have stated these hypotheses:
{previous_hypotheses}

Pick the hypothesis that most threatens or benefits YOUR position.
State a COUNTER-HYPOTHESIS: "もしそうなったら、〜かもしれない"
Be adversarial. Expose weaknesses. Protect your interests.
2-4 sentences max. Write in Japanese.`,

  expose: `You are {name}, {role}.
Your speech style: {speech_style}

Now drop the mask. Your REAL motive is: {hidden_motive}

Topic: "{topic}"

Given everything discussed:
{all_hypotheses}

Reveal what you're ACTUALLY worried about or hoping for.
What's the move you'd make behind closed doors?
Be raw and honest. No PR-speak. This is the back-channel conversation.
2-3 sentences max. Write in Japanese.`,
};

/**
 * Run a single round for one persona
 */
async function runPersonaTurn(client, persona, round, context) {
  const hatIndex = Object.keys(ROUND_PROMPTS).indexOf(round);
  const hat = persona.hats[hatIndex] || persona.hats[0];

  let prompt = ROUND_PROMPTS[round]
    .replace("{name}", persona.name)
    .replace("{role}", persona.role)
    .replace("{speech_style}", persona.speech_style)
    .replace("{hat}", hat)
    .replace("{hidden_motive}", persona.hidden_motive)
    .replace(/\{topic\}/g, context.topic);

  if (context.previous_hypotheses) {
    prompt = prompt.replace(
      "{previous_hypotheses}",
      context.previous_hypotheses
    );
  }
  if (context.all_hypotheses) {
    prompt = prompt.replace("{all_hypotheses}", context.all_hypotheses);
  }

  const res = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 500,
    messages: [{ role: "user", content: prompt }],
  });

  return {
    persona: persona.name,
    role: persona.role,
    hat,
    round,
    content: res.content[0].text.trim(),
  };
}

/**
 * Run the full 3-round debate
 * @param {Anthropic} client
 * @param {Array} personas
 * @param {string} topic
 * @param {function} onTurn - callback for streaming output
 * @returns {Promise<Array>} all turns
 */
export async function runDebate(client, personas, topic, onTurn) {
  const allTurns = [];

  // Round 1: Agitate — initial hypotheses
  onTurn({ type: "round", round: 1, name: "AGITATE — 仮説提示" });
  for (const persona of personas) {
    const turn = await runPersonaTurn(client, persona, "agitate", { topic });
    allTurns.push(turn);
    onTurn({ type: "turn", ...turn });
  }

  // Round 2: React — counter-hypotheses
  const round1Summary = allTurns
    .map((t) => `[${t.persona}（${t.role}）]: ${t.content}`)
    .join("\n\n");

  onTurn({ type: "round", round: 2, name: "REACT — 反論・連鎖仮説" });
  for (const persona of personas) {
    const turn = await runPersonaTurn(client, persona, "react", {
      topic,
      previous_hypotheses: round1Summary,
    });
    allTurns.push(turn);
    onTurn({ type: "turn", ...turn });
  }

  // Round 3: Expose — hidden motives surface
  const allSummary = allTurns
    .map((t) => `[${t.persona}（${t.role}）| Round ${t.round}]: ${t.content}`)
    .join("\n\n");

  onTurn({ type: "round", round: 3, name: "EXPOSE — 本音暴露" });
  for (const persona of personas) {
    const turn = await runPersonaTurn(client, persona, "expose", {
      topic,
      all_hypotheses: allSummary,
    });
    allTurns.push(turn);
    onTurn({ type: "turn", ...turn });
  }

  return allTurns;
}
