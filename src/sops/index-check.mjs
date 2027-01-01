import guard from "./guard.mjs";
export default function checkIndex(run) {
  const git = (args) =>
    run("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 16777216 });
  const files = git(["ls-files", "--cached", "-z"]).split("\0").filter(Boolean);
  for (const file of files) guard(file, git(["show", ":" + file]));
}
