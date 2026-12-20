import {
  File,
  FileArchive,
  FileAudio,
  FileSpreadsheet,
  FileTerminal,
  FileText,
  FileVideo,
  Image as ImageIcon,
  KeyRound,
  Lock,
} from "lucide-react";

import {
  SiC,
  SiCplusplus,
  SiCss,
  SiDart,
  SiDocker,
  SiGit,
  SiGo,
  SiGraphql,
  SiHtml5,
  SiJavascript,
  SiJson,
  SiKotlin,
  SiLess,
  SiMarkdown,
  SiNodedotjs,
  SiPhp,
  SiPnpm,
  SiPrisma,
  SiPython,
  SiReact,
  SiRuby,
  SiRust,
  SiSass,
  SiSvelte,
  SiSwift,
  SiToml,
  SiTypescript,
  SiVuedotjs,
  SiXml,
  SiYaml,
  SiYarn,
} from "react-icons/si";

import { FaDatabase, FaJava } from "react-icons/fa";
import { TbBrandCSharp } from "react-icons/tb";

export const getFileIcon = (name = "") => {
  const lower = name.toLowerCase();
  const ext = lower.split(".").pop();

  // 1. खास फाइलों के पूरे नाम (Exact File Names)
  const knownNames = {
    "package.json": { icon: SiNodedotjs, color: "text-emerald-400" },
    "package-lock.json": { icon: Lock, color: "text-zinc-500" },
    "yarn.lock": { icon: SiYarn, color: "text-sky-400" },
    "pnpm-lock.yaml": { icon: SiPnpm, color: "text-amber-400" },
    ".env": { icon: KeyRound, color: "text-lime-400" },
    ".env.local": { icon: KeyRound, color: "text-lime-400" },
    ".env.example": { icon: KeyRound, color: "text-lime-400" },
    ".gitignore": { icon: SiGit, color: "text-orange-500" },
    "dockerfile": { icon: SiDocker, color: "text-sky-400" },
    "docker-compose.yml": { icon: SiDocker, color: "text-sky-400" },
    "docker-compose.yaml": { icon: SiDocker, color: "text-sky-400" },
    "readme.md": { icon: SiMarkdown, color: "text-sky-300" },
  };

  if (knownNames[lower]) {
    return knownNames[lower];
  }

  // 2. फाइल एक्सटेंशन मैप (Real Brand Icons via react-icons)
  const map = {
    // JavaScript, React & TypeScript
    js: { icon: SiJavascript, color: "text-yellow-400" },
    mjs: { icon: SiJavascript, color: "text-yellow-400" },
    cjs: { icon: SiJavascript, color: "text-yellow-400" },
    jsx: { icon: SiReact, color: "text-sky-400" },
    ts: { icon: SiTypescript, color: "text-blue-400" },
    tsx: { icon: SiReact, color: "text-blue-400" },

    // Web & Styling
    html: { icon: SiHtml5, color: "text-orange-500" },
    htm: { icon: SiHtml5, color: "text-orange-500" },
    css: { icon: SiCss, color: "text-sky-400" },
    scss: { icon: SiSass, color: "text-pink-400" },
    sass: { icon: SiSass, color: "text-pink-400" },
    less: { icon: SiLess, color: "text-indigo-400" },
    vue: { icon: SiVuedotjs, color: "text-emerald-400" },
    svelte: { icon: SiSvelte, color: "text-orange-500" },

    // Data & Config
    json: { icon: SiJson, color: "text-amber-400" },
    jsonc: { icon: SiJson, color: "text-amber-400" },
    yml: { icon: SiYaml, color: "text-rose-400" },
    yaml: { icon: SiYaml, color: "text-rose-400" },
    toml: { icon: SiToml, color: "text-zinc-400" },
    xml: { icon: SiXml, color: "text-orange-300" },
    csv: { icon: FileSpreadsheet, color: "text-emerald-400" },
    xlsx: { icon: FileSpreadsheet, color: "text-emerald-500" },
    env: { icon: KeyRound, color: "text-lime-400" },

    // Backend & Programming Languages
    py: { icon: SiPython, color: "text-yellow-300" },
    java: { icon: FaJava, color: "text-red-400" },
    c: { icon: SiC, color: "text-blue-400" },
    cpp: { icon: SiCplusplus, color: "text-blue-500" },
    cs: { icon: TbBrandCSharp, color: "text-purple-400" },
    go: { icon: SiGo, color: "text-cyan-400" },
    rs: { icon: SiRust, color: "text-orange-400" },
    php: { icon: SiPhp, color: "text-indigo-400" },
    rb: { icon: SiRuby, color: "text-red-500" },
    dart: { icon: SiDart, color: "text-sky-400" },
    swift: { icon: SiSwift, color: "text-orange-500" },
    kt: { icon: SiKotlin, color: "text-purple-400" },

    // Database & Scripts
    sql: { icon: FaDatabase, color: "text-sky-400" },
    prisma: { icon: SiPrisma, color: "text-teal-400" },
    graphql: { icon: SiGraphql, color: "text-pink-500" },
    gql: { icon: SiGraphql, color: "text-pink-500" },
    sh: { icon: FileTerminal, color: "text-green-400" },
    bash: { icon: FileTerminal, color: "text-green-400" },
    zsh: { icon: FileTerminal, color: "text-green-400" },

    // Docs & Text
    md: { icon: SiMarkdown, color: "text-zinc-300" },
    mdx: { icon: SiMarkdown, color: "text-sky-300" },
    txt: { icon: FileText, color: "text-zinc-400" },
    pdf: { icon: FileText, color: "text-red-400" },

    // Images & Media
    png: { icon: ImageIcon, color: "text-green-400" },
    jpg: { icon: ImageIcon, color: "text-green-400" },
    jpeg: { icon: ImageIcon, color: "text-green-400" },
    svg: { icon: ImageIcon, color: "text-amber-400" },
    gif: { icon: ImageIcon, color: "text-purple-400" },
    webp: { icon: ImageIcon, color: "text-green-400" },
    ico: { icon: ImageIcon, color: "text-yellow-300" },
    mp4: { icon: FileVideo, color: "text-indigo-400" },
    webm: { icon: FileVideo, color: "text-indigo-400" },
    mp3: { icon: FileAudio, color: "text-rose-400" },
    wav: { icon: FileAudio, color: "text-rose-400" },

    // Archives
    zip: { icon: FileArchive, color: "text-amber-500" },
    rar: { icon: FileArchive, color: "text-amber-500" },
    tar: { icon: FileArchive, color: "text-amber-500" },
    gz: { icon: FileArchive, color: "text-amber-500" },
  };

  return map[ext] || { icon: File, color: "text-zinc-400" };
};


const getFolderColour = (name) => {
  const key = name.toLowerCase();
  const map = {
    src: "text-sky-400",
    public: "text-emerald-400",
    images: "text-pink-400",
    img: "text-green-400",
    assets: "text-pink-400",
    css: "text-violet-400",
    styles: "text-violet-400",
    js: "text-yellow-400",
    scripts: "text-yellow-400",
    components: "text-sky-400",
    pages: "text-sky-400",
    utils: "text-amber-400",
    hooks: "text-teal-400",
    node_modules: "text-zinc-600",
    dist: "text-zinc-500",
    build: "text-zinc-500",
  };

  return map[key] || "text-sky-400";
};

export default getFolderColour