export default function getParenthesisDelta(line) {
  let quoted = false;
  let escaped = false;
  let delta = 0;
  for (const character of line) {
    if (escaped) escaped = false;
    else if (character === "\\") escaped = true;
    else if (character === '"') quoted = !quoted;
    else if (!quoted && character === "(") delta += 1;
    else if (!quoted && character === ")") delta -= 1;
  }
  return delta;
}
