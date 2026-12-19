import { readFile } from "node:fs/promises";
import { compareText } from "../src/services/comparison.service.js";

const version1 = await readFile("samples/version1.txt", "utf8");
const version2 = await readFile("samples/version2.txt", "utf8");

console.log(compareText(version1, version2));