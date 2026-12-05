const durationOptions = new Set(["inter", "agent-inter", "slowstart"]);

export default function validateDurationOption(option, value) {
  if (!durationOptions.has(option)) return null;
  return /^\d+(?:ms|s|m|h|d)?$/u.test(value);
}
