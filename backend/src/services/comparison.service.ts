type ChangeType = "unchanged" | "removed" | "added";

export type LineChange = {
  type: ChangeType;
  line: string;
  fromLine?: number;
  toLine?: number;
};

type DiffOperation = {
  type: ChangeType;
  line: string;
};

const MAX_TRACE_ENTRIES = 250_000;

/**
 * Compare two line sequences with Myers' shortest-edit algorithm. The bounded
 * fallback keeps a very large, mostly unrelated pair from exhausting memory.
 */
export function compareText(text1: string, text2: string) {
  const oldLines = text1.split(/\r?\n/);
  const newLines = text2.split(/\r?\n/);
  const minimalOperations = myersDiff(oldLines, newLines);
  const operations = minimalOperations ?? coarseDiff(oldLines, newLines);

  const unchanged: string[] = [];
  const removed: string[] = [];
  const added: string[] = [];
  const changes: LineChange[] = [];
  let fromLine = 1;
  let toLine = 1;

  for (const operation of operations) {
    if (operation.type === "unchanged") {
      unchanged.push(operation.line);
      changes.push({ type: "unchanged", line: operation.line, fromLine, toLine });
      fromLine++;
      toLine++;
    } else if (operation.type === "removed") {
      removed.push(operation.line);
      changes.push({ type: "removed", line: operation.line, fromLine });
      fromLine++;
    } else {
      added.push(operation.line);
      changes.push({ type: "added", line: operation.line, toLine });
      toLine++;
    }
  }

  return { unchanged, removed, added, changes, minimal: minimalOperations !== null };
}

function myersDiff(oldLines: string[], newLines: string[]): DiffOperation[] | null {
  const oldLength = oldLines.length;
  const newLength = newLines.length;
  const maxDistance = oldLength + newLength;
  const furthest = new Map<number, number>([[1, 0]]);
  const trace: Map<number, number>[] = [];
  let traceEntries = 0;

  for (let distance = 0; distance <= maxDistance; distance++) {
    traceEntries += distance * 2 + 1;
    if (traceEntries > MAX_TRACE_ENTRIES) return null;
    trace.push(new Map(furthest));

    for (let diagonal = -distance; diagonal <= distance; diagonal += 2) {
      const down = diagonal === -distance || (
        diagonal !== distance &&
        (furthest.get(diagonal - 1) ?? Number.NEGATIVE_INFINITY) <
          (furthest.get(diagonal + 1) ?? Number.NEGATIVE_INFINITY)
      );
      let oldIndex = down
        ? furthest.get(diagonal + 1) ?? 0
        : (furthest.get(diagonal - 1) ?? 0) + 1;
      let newIndex = oldIndex - diagonal;

      while (
        oldIndex < oldLength &&
        newIndex < newLength &&
        oldLines[oldIndex] === newLines[newIndex]
      ) {
        oldIndex++;
        newIndex++;
      }

      furthest.set(diagonal, oldIndex);
      if (oldIndex >= oldLength && newIndex >= newLength) {
        return backtrack(trace, oldLines, newLines);
      }
    }
  }

  return [];
}

function backtrack(
  trace: Map<number, number>[],
  oldLines: string[],
  newLines: string[]
): DiffOperation[] {
  let oldIndex = oldLines.length;
  let newIndex = newLines.length;
  const reversed: DiffOperation[] = [];

  for (let distance = trace.length - 1; distance > 0; distance--) {
    const previous = trace[distance]!;
    const diagonal = oldIndex - newIndex;
    const previousDiagonal = diagonal === -distance || (
      diagonal !== distance &&
      (previous.get(diagonal - 1) ?? Number.NEGATIVE_INFINITY) <
        (previous.get(diagonal + 1) ?? Number.NEGATIVE_INFINITY)
    ) ? diagonal + 1 : diagonal - 1;
    const previousOldIndex = previous.get(previousDiagonal) ?? 0;
    const previousNewIndex = previousOldIndex - previousDiagonal;

    while (oldIndex > previousOldIndex && newIndex > previousNewIndex) {
      reversed.push({ type: "unchanged", line: oldLines[oldIndex - 1]! });
      oldIndex--;
      newIndex--;
    }

    if (oldIndex === previousOldIndex) {
      reversed.push({ type: "added", line: newLines[newIndex - 1]! });
      newIndex--;
    } else {
      reversed.push({ type: "removed", line: oldLines[oldIndex - 1]! });
      oldIndex--;
    }
  }

  while (oldIndex > 0 && newIndex > 0) {
    reversed.push({ type: "unchanged", line: oldLines[oldIndex - 1]! });
    oldIndex--;
    newIndex--;
  }
  while (oldIndex > 0) {
    reversed.push({ type: "removed", line: oldLines[oldIndex - 1]! });
    oldIndex--;
  }
  while (newIndex > 0) {
    reversed.push({ type: "added", line: newLines[newIndex - 1]! });
    newIndex--;
  }

  return reversed.reverse();
}

function coarseDiff(oldLines: string[], newLines: string[]): DiffOperation[] {
  let prefixLength = 0;
  while (
    prefixLength < oldLines.length &&
    prefixLength < newLines.length &&
    oldLines[prefixLength] === newLines[prefixLength]
  ) prefixLength++;

  let suffixLength = 0;
  while (
    suffixLength < oldLines.length - prefixLength &&
    suffixLength < newLines.length - prefixLength &&
    oldLines[oldLines.length - suffixLength - 1] === newLines[newLines.length - suffixLength - 1]
  ) suffixLength++;

  return [
    ...oldLines.slice(0, prefixLength).map(line => ({ type: "unchanged" as const, line })),
    ...oldLines.slice(prefixLength, oldLines.length - suffixLength).map(line => ({ type: "removed" as const, line })),
    ...newLines.slice(prefixLength, newLines.length - suffixLength).map(line => ({ type: "added" as const, line })),
    ...(suffixLength
      ? oldLines.slice(-suffixLength).map(line => ({ type: "unchanged" as const, line }))
      : [])
  ];
}

export function compareTxtBuffers(content1: Buffer, content2: Buffer) {
  return compareText(content1.toString("utf8"), content2.toString("utf8"));
}

export function isTxtFile(mimeType: string): boolean {
  return (mimeType.split(";")[0] ?? "").trim().toLowerCase() === "text/plain";
}

export function sameFile(
  fileId: string,
  first: { fileId: string },
  second: { fileId: string }
): boolean {
  return first.fileId === fileId && second.fileId === fileId;
}

type SavedVersion = {
  metadata: {
    fileId: string;
    mimeType: string;
  };
  content: Buffer;
};

export function compareSavedVersions(fileId: string, first: SavedVersion, second: SavedVersion) {
  if (!sameFile(fileId, first.metadata, second.metadata)) {
    return {
      ok: false as const,
      error: { code: "VERSIONS_DIFFERENT_FILES", message: "Both versions must belong to the requested file" }
    };
  }

  if (!isTxtFile(first.metadata.mimeType) || !isTxtFile(second.metadata.mimeType)) {
    return {
      ok: false as const,
      error: { code: "UNSUPPORTED_FORMAT", message: "Only TXT comparison is supported" }
    };
  }

  return { ok: true as const, result: compareTxtBuffers(first.content, second.content) };
}
