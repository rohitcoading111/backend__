export const LANGUAGE_MAP = {
  // Web Technologies
  html: "html",
  htm: "html",
  css: "css",
  scss: "scss",
  sass: "scss",
  less: "less",

  // JavaScript & TypeScript
  js: "javascript",
  mjs: "javascript",
  cjs: "javascript",
  jsx: "javascript",
  ts: "typescript",
  tsx: "typescript",

  // Data & Config
  json: "json",
  xml: "xml",
  yaml: "yaml",
  yml: "yaml",
  env: "ini",
  ini: "ini",
  toml: "ini",

  // Documentation
  md: "markdown",
  markdown: "markdown",
  txt: "plaintext",

  // Backend & System Languages
  py: "python",
  java: "java",
  c: "c",
  h: "c",
  cpp: "cpp",
  hpp: "cpp",
  cc: "cpp",
  cs: "csharp",
  go: "go",
  rs: "rust",
  php: "php",
  rb: "ruby",
  swift: "swift",
  kt: "kotlin",
  kts: "kotlin",
  dart: "dart",
  r: "r",
  lua: "lua",
  perl: "perl",
  pl: "perl",
  scala: "scala",

  // Database & Query
  sql: "sql",
  mysql: "mysql",
  pgsql: "pgsql",
  graphql: "graphql",
  gql: "graphql",

  // Shell & DevOps
  sh: "shell",
  bash: "shell",
  zsh: "shell",
  ps1: "powershell",
  dockerfile: "dockerfile",
};

export const getMonacoLanguage = (fileName = "") => {
  if (!fileName) return "plaintext";

  const lowerName = fileName.toLowerCase();
  if (lowerName === "dockerfile") return "dockerfile";

  const ext = lowerName.split(".").pop();
  return LANGUAGE_MAP[ext] || "plaintext";
};
