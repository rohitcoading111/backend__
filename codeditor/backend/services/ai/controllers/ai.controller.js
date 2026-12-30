import { AIMessage, HumanMessage } from "langchain";
import { graph } from "../graph/graph.js";
import {deductCredits} from "../utils/deductCredits.js"

const buildHistory = (history) => {
  if (!Array.isArray(history)) {
    return [];
  }
  const recents = history.slice(-6);
  // BUG FIX 1: 'return' add kiya taaki array wapas mile
  return recents
    .filter(
      (recent) =>
        recent?.content &&
        (recent.role == "user" || recent.role == "assistant"),
    )
    .map((msg) => {
      if (msg.role == "user") {
        return new HumanMessage(msg.content);
      }
      return new AIMessage(msg.content);
    });
};

const sendEvent = (res, type, data) => {
  if (res.writableEnded || res.destroyed) {
    return false;
  }
  try {
    // BUG FIX 2: '&{type}' ko '${type}' kiya
    res.write(`event:${type}\n`);
    res.write(`data:${JSON.stringify(data || {})}\n\n`);
    return true;
  } catch (error) {
    console.log(error);
    return false;
  }
};

export const chat = async (req, res) => {
  let disconnected = false;
  try {
    // BUG FIX 3: req.body() ko req.body kiya (kyunki yeh object hai, function nahi)
    const { projectId, message, history = [] } = req.body;
    const userId = req.headers["x-user-id"]; // ✅ Sahi header name

    if (!projectId) {
      return res.status(400).json({
        message: "project id not found",
      });
    }
    if (!message) {
      return res.status(400).json({
        message: "message not found",
      });
    }

    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");

    res.flushHeaders?.();

    res.once("close", () => {
      disconnected = true;
      console.log("ai client disconnected ");
    });

    sendEvent(res, "start", {
      success: true,
      message: "Ai Started",
    });

    const graphData = graph({ projectId, userId });
    const messages = buildHistory(history);
    messages.push(new HumanMessage(message.trim()));

    const stream = await graphData.stream(
      {
        messages,
      },
      {
        // BUG FIX 4: 'stremMode' ki spelling 'streamMode' ki
        streamMode: "updates",
        recursionLimit: 40,
      },
    );

    await deductCredits({userId,amount:10})

    let finalMessage = "";

    for await (const chunk of stream) {
      if (disconnected || res.writableEnded) {
        break;
      }

      if (chunk?.agent) {
        const agentMessages = chunk.agent?.messages || [];
        const last = agentMessages[agentMessages.length - 1];
        if (!last) {
          continue;
        }
        if (Array.isArray(last.tool_calls) && last.tool_calls?.length) {
          for (const call of last.tool_calls) {
            sendEvent(res, "tool_start", {
              tool: call.name,
              args: call.args || {},
            });
          }
          continue;
        }
        let content = "";
        if (typeof last.content == "string") {
          content = last.content;
        } else if (Array.isArray(last.content)) {
          content = last.content
            .filter((item) => item.type === "text")
            .map((item) => item.text)
            .join("");
        }
        if (content) {
          finalMessage = content;
          sendEvent(res, "message", { content });
        }
      }

      // BUG FIX 5: 'chunk.tool' ki jagah 'chunk.tools' (ya dono check kar liye)
      if (chunk?.tools || chunk?.tool) {
        const toolMessages =
          chunk.tools?.messages || chunk.tool?.messages || [];
        for (const toolMessage of toolMessages) {
          let result = null;
          try {
            // BUG FIX 6: 'toolMessage' object hai, 'toolMessage.content' check karna tha
            result =
              typeof toolMessage.content == "string"
                ? JSON.parse(toolMessage.content)
                : toolMessage.content;
          } catch (error) {
            result = null;
          }
          if (result?.operation) {
            sendEvent(res, result.operation, result);
            continue;
          }
          // BUG FIX 7: "tool_result," mein se extra comma hataya aur toolMessage.content check kiya
          sendEvent(
            res,
            "tool_result",
            typeof toolMessage.content == "string"
              ? toolMessage.content
              : JSON.stringify(toolMessage.content),
          );
        }
      }
    }

    // BUG FIX 8: 'done' aur 'res.end()' ko loop ke BAHAR nikala (pehle pehle hi chunk par stream band ho jaati!)
    if (!disconnected && !res.writableEnded) {
      sendEvent(res, "done", {
        success: true,
        message: finalMessage || "done",
      });
      res.end();
    }
  } catch (error) {
    console.log("ai stream error", error);
    if (disconnected) {
      return;
    }
    if (res.headersSent) {
      sendEvent(res, "error", {
        success: false,
        message: error?.message || "Ai request failed",
      });
      // BUG FIX 9: Stream headers ja chuke hon toh res.end() zaroori hai, warna json() crash karega
      if (!res.writableEnded) {
        res.end();
      }
      return;
    }
    return res.status(500).json({
      success: false,
      message: error?.message || "AI request failed.",
    });
  }
};
