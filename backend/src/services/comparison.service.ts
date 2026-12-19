export function compareText(text1: string, text2: string) {
  const oldLines = text1.split(/\r?\n/);
  const newLines = text2.split(/\r?\n/);

  const unchanged = oldLines.filter(line => newLines.includes(line));
  const removed = oldLines.filter(line => !newLines.includes(line));
  const added = newLines.filter(line => !oldLines.includes(line));

  return {
    unchanged,
    removed,
    added
  };
}