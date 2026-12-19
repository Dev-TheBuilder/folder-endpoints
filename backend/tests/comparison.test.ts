import { test } from "node:test";
import assert from "node:assert/strict";
import { compareSavedVersions, compareText, compareTxtBuffers } from "../src/services/comparison.service.js";

test("comparison preserves duplicate line counts and source positions", () => {
  const comparison = compareText(
    "top\nrepeat\nrepeat\nend",
    "top\nrepeat\nend"
  );

  assert.deepEqual(comparison.unchanged, ["top", "repeat", "end"]);
  assert.deepEqual(comparison.removed, ["repeat"]);
  assert.deepEqual(comparison.added, []);
  assert.deepEqual(comparison.changes, [
    { type: "unchanged", line: "top", fromLine: 1, toLine: 1 },
    { type: "unchanged", line: "repeat", fromLine: 2, toLine: 2 },
    { type: "removed", line: "repeat", fromLine: 3 },
    { type: "unchanged", line: "end", fromLine: 4, toLine: 3 }
  ]);
  assert.equal(comparison.minimal, true);
});

test("comparison treats reordered lines as removals and additions", () => {
  const comparison = compareText("first\nsecond\nthird", "third\nsecond\nfirst");

  assert.equal(comparison.unchanged.length, 1);
  assert.equal(comparison.removed.length, 2);
  assert.equal(comparison.added.length, 2);
  assert.equal(comparison.minimal, true);
  assert.deepEqual(
    comparison.changes.filter(change => change.type === "unchanged"),
    [{ type: "unchanged", line: "third", fromLine: 3, toLine: 1 }]
  );
});

test("shortest diff sequences reconstruct every short repeated-line input", () => {
  const sequences: string[][] = [];
  function appendSequences(prefix: string[], remaining: number) {
    if (prefix.length > 0) sequences.push(prefix);
    if (remaining === 0) return;
    for (const line of ["a", "b", "c"]) appendSequences([...prefix, line], remaining - 1);
  }
  appendSequences([], 3);

  for (const before of sequences) {
    for (const after of sequences) {
      const comparison = compareText(before.join("\n"), after.join("\n"));
      let oldIndex = 0;
      let newIndex = 0;
      for (const change of comparison.changes) {
        if (change.type === "unchanged") {
          assert.equal(change.line, before[oldIndex]);
          assert.equal(change.line, after[newIndex]);
          oldIndex++;
          newIndex++;
        } else if (change.type === "removed") {
          assert.equal(change.line, before[oldIndex]);
          oldIndex++;
        } else {
          assert.equal(change.line, after[newIndex]);
          newIndex++;
        }
      }
      assert.equal(oldIndex, before.length);
      assert.equal(newIndex, after.length);

      const rows = before.length + 1;
      const columns = after.length + 1;
      const lcs = Array.from({ length: rows }, () => Array<number>(columns).fill(0));
      for (let oldLine = before.length - 1; oldLine >= 0; oldLine--) {
        for (let newLine = after.length - 1; newLine >= 0; newLine--) {
          lcs[oldLine]![newLine] = before[oldLine] === after[newLine]
            ? 1 + lcs[oldLine + 1]![newLine + 1]!
            : Math.max(lcs[oldLine + 1]![newLine]!, lcs[oldLine]![newLine + 1]!);
        }
      }
      assert.equal(
        comparison.removed.length + comparison.added.length,
        before.length + after.length - 2 * lcs[0]![0]!
      );
    }
  }
});

test("comparison handles CRLF input and converts TXT buffers", () => {
  const comparison = compareTxtBuffers(
    Buffer.from("one\r\ntwo\r\n", "utf8"),
    Buffer.from("one\r\nthree\r\n", "utf8")
  );

  assert.deepEqual(comparison.unchanged, ["one", ""]);
  assert.deepEqual(comparison.removed, ["two"]);
  assert.deepEqual(comparison.added, ["three"]);
});

test("saved-version comparison reports different files and unsupported formats", () => {
  const first = { metadata: { fileId: "file-a", mimeType: "text/plain; charset=utf-8" }, content: Buffer.from("same") };
  const otherFile = { metadata: { fileId: "file-b", mimeType: "text/plain" }, content: Buffer.from("same") };
  const pdf = { metadata: { fileId: "file-a", mimeType: "application/pdf" }, content: Buffer.from("%PDF") };

  assert.deepEqual(compareSavedVersions("file-a", first, otherFile), {
    ok: false,
    error: { code: "VERSIONS_DIFFERENT_FILES", message: "Both versions must belong to the requested file" }
  });
  assert.deepEqual(compareSavedVersions("file-a", first, pdf), {
    ok: false,
    error: { code: "UNSUPPORTED_FORMAT", message: "Only TXT comparison is supported" }
  });
});

test("large unrelated text uses a bounded, explicit coarse diff", () => {
  const before = ["keep", ...Array.from({ length: 700 }, (_, index) => `old ${index}`), "tail"].join("\n");
  const after = ["keep", ...Array.from({ length: 700 }, (_, index) => `new ${index}`), "tail"].join("\n");
  const comparison = compareText(before, after);

  assert.equal(comparison.minimal, false);
  assert.deepEqual(comparison.unchanged, ["keep", "tail"]);
  assert.equal(comparison.removed.length, 700);
  assert.equal(comparison.added.length, 700);
});
