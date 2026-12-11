export interface CodeToken {
  text: string;
  kind?: string;
}

export function tokenize(line: string): CodeToken[] {
  const pattern = /\/\/.*|^\s*#\w+|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:export|const|let|function|return|for|if|else|void|float|int|uniform|vec2|vec3|vec4|as|string|number|null)\b|\b\d+(?:\.\d+)?\b|[A-Za-z_$][\w$]*(?=\()|[{}()[\]]/g;
  const tokens: CodeToken[] = [];
  let offset = 0;
  for (const match of line.matchAll(pattern)) {
    const index = match.index ?? 0;
    if (index > offset) tokens.push({ text: line.slice(offset, index) });
    const text = match[0];
    const first = text.trimStart().charAt(0);
    const kind = first === '/' ? 'comment'
      : first === '"' || first === "'" ? 'string'
      : /[0-9]/.test(first) ? 'number'
      : '{}()[]'.includes(first) ? 'bracket'
      : line[index + text.length] === '(' ? 'function' : 'keyword';
    tokens.push({ text, kind });
    offset = index + text.length;
  }
  if (offset < line.length) tokens.push({ text: line.slice(offset) });
  return tokens;
}
