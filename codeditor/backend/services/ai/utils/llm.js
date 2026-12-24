import { ChatOpenRouter } from "@langchain/openrouter";

const llm = new ChatOpenRouter({
  model: "deepseek/deepseek-chat",
  maxTokens: 1024,
  temperature:0
  // other params...
});

export default llm