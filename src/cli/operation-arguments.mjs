export default function parseOperationArguments(args) {
  let componentId;
  let repositoryPath;
  for (let index = 0; index < args.length; index += 1) {
    if (args[index] === "--repo") {
      if (repositoryPath || !args[index + 1] || args[index + 1].startsWith("--"))
        return { error: true };
      repositoryPath = args[index + 1];
      index += 1;
    } else if (!args[index] || args[index].startsWith("-") || componentId) return { error: true };
    else componentId = args[index];
  }
  return { componentId, repositoryPath };
}
