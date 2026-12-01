import validateFileContent from "./content.mjs";
import validateStructured from "../../preflight/structured.mjs";
import validateNetwork from "../../preflight/network.mjs";
import validateText from "../../preflight/text.mjs";

export default function validateConfigFile(file, text, files, { root, readFile, realPath } = {}) {
  const errors = [];
  errors.push(...validateFileContent(file, text));
  errors.push(...validateStructured(file, text, files, root, readFile, realPath));
  errors.push(...validateNetwork(file, text));
  errors.push(...validateText(file, text));
  return errors;
}
