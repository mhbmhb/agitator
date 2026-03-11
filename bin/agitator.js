#!/usr/bin/env node

/**
 * Agitator CLI — Multi-persona hypothesis tree generator.
 *
 * Usage:
 *   agitator "自民党SNS規制法案の是非"
 *   agitator "AI規制" --personas 7
 *   agitator "武器輸出" --model claude-sonnet-4-20250514
 *
 * Requires: ANTHROPIC_API_KEY environment variable
 */

import Anthropic from "@anthropic-ai/sdk";
import { generatePersonas } from "../src/personas.js";
import { runDebate } from "../src/debate.js";
import { generateReport } from "../src/report.js";
import {
  displayHeader,
  displayPersonas,
  displayTurn,
  displayReport,
} from "../src/display.js";

function parseArgs(args) {
  const opts = {
    topic: null,
    personas: 5,
    help: false,
  };

  const positional = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--personas" || args[i] === "-p") {
      opts.personas = parseInt(args[++i], 10);
    } else if (args[i] === "--help" || args[i] === "-h") {
      opts.help = true;
    } else if (!args[i].startsWith("-")) {
      positional.push(args[i]);
    }
  }

  opts.topic = positional.join(" ");
  return opts;
}

function showHelp() {
  console.log(`
Usage: agitator <topic> [options]

Arguments:
  topic              The issue to debate (in any language)

Options:
  -p, --personas N   Number of personas to generate (default: 5)
  -h, --help         Show this help

Examples:
  agitator "自民党SNS規制法案の是非"
  agitator "Should AI be regulated like pharmaceuticals?" --personas 7
  agitator "Bitcoin ETF承認後の市場への影響"

Environment:
  ANTHROPIC_API_KEY  Required. Your Anthropic API key.
`);
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));

  if (opts.help || !opts.topic) {
    showHelp();
    process.exit(opts.help ? 0 : 1);
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    console.error("Error: ANTHROPIC_API_KEY is not set.");
    console.error("Export it: export ANTHROPIC_API_KEY=sk-ant-...");
    process.exit(1);
  }

  const client = new Anthropic();

  // Header
  displayHeader(opts.topic);

  // Phase 1: Generate personas
  const startTime = Date.now();
  console.log("\n⏳ Generating personas...");
  const personas = await generatePersonas(client, opts.topic, opts.personas);
  displayPersonas(personas);

  // Phase 2: Run 3-round debate
  console.log("\n⏳ Starting debate...");
  const turns = await runDebate(client, personas, opts.topic, displayTurn);

  // Phase 3: Synthesize report
  console.log("\n\n⏳ Synthesizing report...");
  const report = await generateReport(client, opts.topic, turns);
  displayReport(report);

  // Stats
  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  const apiCalls = 1 + opts.personas * 3 + 1; // personas + 3 rounds + report
  console.log(
    `\n✓ Done in ${elapsed}s | ${apiCalls} API calls | ${opts.personas} personas × 3 rounds`
  );
}

main().catch((err) => {
  console.error("\nFatal:", err.message);
  process.exit(1);
});
