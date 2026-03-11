/**
 * Persona generator — the soul of Agitator.
 *
 * Key design: personas carry "hidden motives" (裏の動機) alongside
 * their public role. This prevents LLM convergence to polite centrism.
 */

import Anthropic from "@anthropic-ai/sdk";

// 6 motive types — randomly assigned to each persona at generation time
const MOTIVE_TYPES = [
  "self_interest",  // 金・権力・保身・昇進
  "conviction",     // 本気の信念・イデオロギー（左右問わず）
  "fear",           // 個人的恐怖・トラウマ・過去の失敗
  "duty",           // 組織への義務感・忠誠心・板挟み
  "grudge",         // 私怨・復讐・過去の屈辱
  "survival",       // 生存本能・経済的追い詰め・崖っぷち
];

function pickMotiveTypes(count) {
  const shuffled = [...MOTIVE_TYPES].sort(() => Math.random() - 0.5);
  return Array.from({ length: count }, (_, i) => shuffled[i % shuffled.length]);
}

const PERSONA_SYSTEM = `You are a persona designer for a multi-perspective debate simulator.

Given a topic, generate exactly {count} personas who would have CONFLICTING stakes in this issue.

CRITICAL RULES:
- Each persona has a PUBLIC role (e.g. "総務省 情報流通行政局長") and a HIDDEN motive
- IMPORTANT: Each persona is assigned a MOTIVE TYPE (see below). The hidden_motive MUST match the assigned type:
{motive_assignments}
- Hidden motives should be specific, personal, and visceral — not generic
- Personas must span the full spectrum: pro, anti, opportunist, bystander-turned-activist, victim
- Include at least one "wildcard" persona whose stance is unpredictable
- Each persona gets 3 "hats" (perspectives they can switch between) to multiply viewpoints

MOTIVE TYPE GUIDE:
- self_interest: career, money, power, self-preservation (e.g. "天下り先を守りたい")
- conviction: genuine belief, ideology, moral principle (e.g. "表現の自由は民主主義の生命線だと本気で思っている")
- fear: personal trauma, past failure, phobia (e.g. "娘がネットいじめで不登校になった経験がある")
- duty: organizational loyalty, obligation, being trapped (e.g. "省の方針に従うしかないが、本心では反対")
- grudge: personal vendetta, humiliation, revenge (e.g. "かつてSNSで炎上させられた恨みがある")
- survival: economic desperation, existential threat (e.g. "この規制で会社が潰れたら家族が路頭に迷う")

Output JSON array:
[
  {
    "name": "persona name (realistic Japanese or contextual name)",
    "role": "public role/title",
    "motive_type": "assigned motive type from above",
    "hidden_motive": "their REAL reason — must match the assigned motive_type",
    "stance": "pro|anti|ambivalent|opportunist|wildcard",
    "hats": ["perspective 1", "perspective 2", "perspective 3"],
    "speech_style": "brief description of how they talk (formal/casual/aggressive/evasive)"
  }
]

Be vivid. Real humans are messy — some are corrupt, some are sincere, some are terrified. The mix is what makes it real.`;

/**
 * Generate personas for a given topic
 * @param {Anthropic} client
 * @param {string} topic
 * @param {number} count
 * @returns {Promise<Array>}
 */
export async function generatePersonas(client, topic, count = 5) {
  const motives = pickMotiveTypes(count);
  const motiveAssignments = motives
    .map((m, i) => `  - Persona ${i + 1}: motive_type = "${m}"`)
    .join("\n");

  const system = PERSONA_SYSTEM
    .replace("{count}", String(count))
    .replace("{motive_assignments}", motiveAssignments);

  const res = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 2000,
    system,
    messages: [
      {
        role: "user",
        content: `Topic: ${topic}\n\nGenerate ${count} personas with hidden motives. Return ONLY valid JSON array.`,
      },
    ],
  });

  const text = res.content[0].text;
  const jsonMatch = text.match(/\[[\s\S]*\]/);
  if (!jsonMatch) throw new Error("Failed to parse personas JSON");
  return JSON.parse(jsonMatch[0]);
}
