import React, { useMemo } from "react";

const Preview = ({ tree }) => {
  const srcDoc = useMemo(() => {
    let html = "";
    let js = "";
    let css = "";

    const walk = (items = []) => {
      for (const item of items) {
        if (item.type === "file") {
          if (item.name === "index.html") html = item.content || " ";
          if (item.name.endsWith(".css")) css = item.content || " ";
          if (item.name.endsWith(".js")) js = item.content || " ";
        }
        if (item.children?.length) walk(item.children);
      }
    };

    // 1. walk को इसके फंक्शन के बाहर कॉल करें
    walk(tree);

    // 2. Fallback HTML को भी बाहर रखें
    if (!html) {
      return `<!DOCTYPE html>
<html>
  <body style="
    margin:0;
    background:#0a0a0c;
    color:#999;
    font-family:Arial,sans-serif;
    display:flex;
    align-items:center;
    justify-content:center;
    height:100vh;
  ">
    <div style="text-align:center;">
      <h3 style="margin:0 0 6px;">No index.html found</h3>
      <p style="margin:0;font-size:13px;color:#666;">Create an HTML project to see preview</p>
    </div>
  </body>
</html>`;
    }

    if (css) {
      html = html.includes("</head>")
        ? html.replace("</head>", `<style>${css}</style></head>`)
        : `<style>${css}</style>${html}`;
    }

    if (js) {
      const script = `<script>\n${js}\n<\/script>`;
      html = html.includes("</body>")
        ? html.replace("</body>", `${script}</body>`)
        : html + script;
    }

    return html;
  }, [tree]);

    return (
    <div
      className="flex h-full w-full flex-1 flex-col bg-[#0f172a]"
      style={{ width: "100%", height: "100%" }}
    >
      <div className="flex h-10 shrink-0 items-center justify-between bg-[#111113] px-4">
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-emerald-400" />
          <span className="text-xs text-zinc-300">preview</span>
        </div>
        <button>{/* Refresh या अन्य बटन */}</button>
      </div>

      <iframe
        srcDoc={srcDoc}
        title="preview"
        sandbox="allow-scripts"
        className="h-full w-full flex-1 border-none block"
        style={{ width: "100%", height: "100%", border: "none" }}
      />
    </div>
  );
};

export default Preview;
