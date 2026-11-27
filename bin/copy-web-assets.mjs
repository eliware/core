#!/usr/bin/env node
import { copyFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import copyWebAssets from "../src/backend/asset-bundles.mjs";

const packageRoot = fileURLToPath(new URL("../", import.meta.url));
await copyWebAssets(packageRoot, copyFile);
