# Agitator

**Multi-persona hypothesis engine — because polite consensus is useless.**

Throw in a topic. Get back a dirty, realistic simulation of how humans with conflicting motives would actually react. No sanitized focus groups. No "balanced perspectives." Raw hypotheses from personas with hidden agendas.

```
agitator "自民党SNS規制法案の是非"
```

## Why

Microsoft built [TinyTroupe](https://github.com/microsoft/TinyTroupe) — a polite focus group simulator where AI personas give you balanced business insights. 7.3k stars. Very corporate. Very safe.

We built Agitator — a tool where a bureaucrat desperate to protect his post-retirement amakudari connections argues with a platform CEO terrified of losing the Japanese market, while a victim's family member exposes both of them.

**The difference:** TinyTroupe asks "What would a reasonable person think?" Agitator asks "What would a person with something to lose *actually do*?"

## How It Works

### 1. Persona Generation
Given your topic, Agitator generates personas with:
- **Public role** — what they say they are
- **Hidden motive** — what they actually care about (career, money, ego, fear)
- **3 hats** — perspectives they switch between across rounds
- **Stance** — pro / anti / opportunist / wildcard

### 2. Three-Round Debate

| Round | Name | What happens |
|-------|------|-------------|
| 1 | **AGITATE** | Each persona states "〜かもしれない" hypotheses from their position |
| 2 | **REACT** | Counter-hypotheses. "If that happens, then THIS might happen" |
| 3 | **EXPOSE** | Masks off. Hidden motives surface. Back-channel honesty |

### 3. Synthesis Report
A hypothesis tree with:
- **仮説ツリー** — branching cause-effect chains
- **裏の力学** — the hidden dynamics actually driving the issue
- **死角** — blind spots no persona mentioned
- **確度マップ** — likelihood ratings for each branch

## Install

```bash
npm install -g agitator
```

Or run directly:
```bash
git clone https://github.com/hebiwork/agitator.git
cd agitator
npm install
export ANTHROPIC_API_KEY=sk-ant-...
node bin/agitator.js "your topic here"
```

## Usage

```bash
# Basic
agitator "AI規制の是非"

# More personas = more perspectives
agitator "武器輸出三原則の緩和" --personas 7

# English works too
agitator "Should social media be regulated like tobacco?"
```

## Cost

Agitator uses Claude Haiku for debate rounds and Claude Sonnet for the final report.

| Personas | API Calls | Estimated Cost |
|----------|-----------|---------------|
| 5 (default) | 17 | ~¥5-15 |
| 7 | 23 | ~¥10-20 |
| 10 | 32 | ~¥15-30 |

Compare: MiroFish runs thousands of agents. One simulation could cost tens of thousands of yen.

## Philosophy

> "仮説思考を突き詰めたら見聞色の覇気が使える"

The best strategists don't predict the future — they pre-compute the hypothesis tree. They've seen so many scenarios play out that they can smell which branch is coming. BCG partners can write 20 slides before the research is done because they already know what the data will say and what objections the client will raise.

Agitator automates this. Not by simulating thousands of generic agents, but by creating a handful of deeply motivated personas who reveal the hidden dynamics that polite analysis misses.

**Less agents. More teeth.**

## License

AGPL-3.0 — because if you build on revolution, you share the revolution.
