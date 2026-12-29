import { ChatOpenRouter } from "@langchain/openrouter";

const llm = new ChatOpenRouter({
  model: "deepseek/deepseek-chat",
  max_tokens: 4000,
  temperature:0
  // other params...
});

export default llm