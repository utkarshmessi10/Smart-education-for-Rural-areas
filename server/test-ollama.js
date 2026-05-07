import { ChatOllama } from "@langchain/ollama";
import { HumanMessage } from "@langchain/core/messages";

async function test() {
  console.log("Testing Ollama...");
  try {
    const llm = new ChatOllama({
      baseUrl: "http://localhost:11434",
      model: "qwen2.5:1.5b",
      temperature: 0,
    });
    
    console.log("Invoking model...");
    const start = Date.now();
    const response = await llm.invoke([new HumanMessage("Hello")]);
    console.log(`Response received in ${Date.now() - start}ms:`, response.content);
  } catch (err) {
    console.error("Error:", err);
  }
}

test();
