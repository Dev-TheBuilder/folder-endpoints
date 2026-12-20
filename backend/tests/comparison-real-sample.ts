import { readFile } from "node:fs/promises";
import { compareSavedVersions } from "../src/services/comparison.service.js";

const first = {
  metadata: {
    fileId: "sample-file",
    mimeType: "text/plain"
  },
  content: await readFile("samples/version1.txt")
};

const second = {
  metadata: {
    fileId: "sample-file",
    mimeType: "text/plain"
  },
  content: await readFile("samples/version2.txt")
};

const result = compareSavedVersions("sample-file", first, second);

console.log(result);