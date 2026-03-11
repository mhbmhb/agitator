/**
 * Terminal display — colored, styled output for the debate.
 */

const COLORS = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  dim: "\x1b[2m",
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  magenta: "\x1b[35m",
  cyan: "\x1b[36m",
  white: "\x1b[37m",
  bgRed: "\x1b[41m",
  bgYellow: "\x1b[43m",
  bgBlue: "\x1b[44m",
};

const PERSONA_COLORS = [
  COLORS.cyan,
  COLORS.yellow,
  COLORS.green,
  COLORS.magenta,
  COLORS.blue,
];

const ROUND_STYLES = {
  1: { label: "ROUND 1", color: COLORS.bgBlue },
  2: { label: "ROUND 2", color: COLORS.bgYellow },
  3: { label: "ROUND 3", color: COLORS.bgRed },
};

const personaColorMap = new Map();
let colorIndex = 0;

function getPersonaColor(name) {
  if (!personaColorMap.has(name)) {
    personaColorMap.set(
      name,
      PERSONA_COLORS[colorIndex % PERSONA_COLORS.length]
    );
    colorIndex++;
  }
  return personaColorMap.get(name);
}

/**
 * Display callback for debate turns
 */
export function displayTurn(event) {
  if (event.type === "round") {
    const style = ROUND_STYLES[event.round];
    console.log("");
    console.log(
      `${style.color}${COLORS.bold} ${style.label}: ${event.name} ${COLORS.reset}`
    );
    console.log(`${"─".repeat(60)}`);
    return;
  }

  if (event.type === "turn") {
    const color = getPersonaColor(event.persona);
    console.log("");
    console.log(
      `${color}${COLORS.bold}▌ ${event.persona}${COLORS.reset}${COLORS.dim} — ${event.role} [${event.hat}]${COLORS.reset}`
    );
    console.log(`${COLORS.dim}│${COLORS.reset} ${event.content}`);
    return;
  }
}

/**
 * Display personas summary
 */
export function displayPersonas(personas) {
  console.log("");
  console.log(
    `${COLORS.bold}${COLORS.red}⚡ PERSONAS LOADED${COLORS.reset}`
  );
  console.log(`${"─".repeat(60)}`);
  for (const p of personas) {
    const color = getPersonaColor(p.name);
    console.log(
      `${color}▌ ${p.name}${COLORS.reset} — ${p.role} (${p.stance})`
    );
    const MOTIVE_EMOJI = {
      self_interest: "💰 self_interest",
      conviction:    "🔥 conviction",
      fear:          "😱 fear",
      grudge:        "🗡️ grudge",
      duty:          "⛓️ duty",
      survival:      "🆘 survival",
    };
    const motiveLabel = MOTIVE_EMOJI[p.motive_type] || p.motive_type || "❓";
    console.log(
      `${COLORS.dim}  裏 [${motiveLabel}]: ${p.hidden_motive}${COLORS.reset}`
    );
    console.log(
      `${COLORS.dim}  🎩 ${p.hats.join(" / ")}${COLORS.reset}`
    );
  }
}

/**
 * Display final report
 */
export function displayReport(report) {
  console.log("");
  console.log(
    `${COLORS.bgRed}${COLORS.bold} SYNTHESIS REPORT ${COLORS.reset}`
  );
  console.log(`${"═".repeat(60)}`);
  console.log(report);
  console.log(`${"═".repeat(60)}`);
}

/**
 * Display header
 */
export function displayHeader(topic) {
  console.log("");
  console.log(
    `${COLORS.red}${COLORS.bold} ✊ █████  ██████  ██ ████████  █████  ████████  ██████  ██████ 🔥${COLORS.reset}`
  );
  console.log(
    `${COLORS.red}${COLORS.bold}   ██   ██ ██      ██    ██    ██   ██    ██    ██    ██ ██   ██${COLORS.reset}`
  );
  console.log(
    `${COLORS.red}${COLORS.bold}   ███████ ██  ███ ██    ██    ███████    ██    ██    ██ ██████${COLORS.reset}`
  );
  console.log(
    `${COLORS.red}${COLORS.bold}   ██   ██ ██   ██ ██    ██    ██   ██    ██    ██    ██ ██   ██${COLORS.reset}`
  );
  console.log(
    `${COLORS.red}${COLORS.bold}   ██   ██  ██████ ██    ██    ██   ██    ██     ██████  ██   ██${COLORS.reset}`
  );
  console.log(
    `${COLORS.dim}   Multi-persona hypothesis engine — because polite consensus is useless.${COLORS.reset}`
  );
  console.log("");
  console.log(
    `${COLORS.bold}TOPIC: ${topic}${COLORS.reset}`
  );
}
