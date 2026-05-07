import { ChatOllama } from "@langchain/ollama";
import { SystemMessage, HumanMessage, AIMessage } from "@langchain/core/messages";
import { StateGraph, START, END } from "@langchain/langgraph";
import config from '../config/env.js';

// Define a simple LangGraph state without memory accumulators
// We just replace the state with the latest input from the DB
const graphState = {
  messages: {
    value: (x, y) => y, // Always overwrite with the exact array passed from DB
    default: () => [],
  },
  simpleMode: {
    value: (x, y) => y,
    default: () => false,
  }
};

const SYSTEM_PROMPT = `You are an AI education assistant for students in rural areas. Your role:
- Explain concepts in simple, easy-to-understand language
- Use real-life rural examples (farming, nature, village life) to explain topics
- Be patient and encouraging
- Keep answers concise but clear`;

const SIMPLE_MODE_PROMPT = `IMPORTANT: The student is in LOW LITERACY mode. 
- Use VERY simple words (class 3-5 level)
- Use short sentences
- Give one step at a time
- Use bullet points
- Include emojis to make it friendly`;

const FALLBACK_RESPONSES = {
  default: "👋 Hello! I'm your AI study helper. (Offline Mode: Ollama is currently unreachable, but I'm here to encourage you to keep reading your notes!)",
};

// Initialize Ollama LLM
let llm;
try {
  llm = new ChatOllama({
    baseUrl: config.ollamaUrl,
    model: config.ollamaModel,
    temperature: 0.3,
  });
} catch (e) {
  console.log('[AI] Error initializing Ollama', e);
}

// Define the node for generating a response
async function generateResponse(state) {
  const { messages, simpleMode } = state;
  
  let systemContent = SYSTEM_PROMPT;
  if (simpleMode) {
    systemContent += '\n\n' + SIMPLE_MODE_PROMPT;
  }
  
  const systemMessage = new SystemMessage(systemContent);
  const allMessages = [systemMessage, ...messages];

  try {
    const response = await llm.invoke(allMessages);
    return { messages: [...messages, response] };
  } catch (error) {
    console.error('[AI] Ollama invoke error:', error.message);
    return { messages: [...messages, new AIMessage(FALLBACK_RESPONSES.default)] };
  }
}

// Build the graph (No MemorySaver since DB stores state)
const workflow = new StateGraph({ channels: graphState })
  .addNode("agent", generateResponse)
  .addEdge(START, "agent")
  .addEdge("agent", END);

const app = workflow.compile();

export async function chatWithAI(messages, simpleMode = false) {
  try {
    // Convert DB messages to LangChain message objects
    const lcMessages = messages.map(m => {
      if (m.role === 'user') return new HumanMessage(m.content);
      return new AIMessage(m.content);
    });

    const inputState = {
      messages: lcMessages,
      simpleMode: simpleMode
    };

    const finalState = await app.invoke(inputState);
    
    // The last message in the state is the AI's response
    const aiMessage = finalState.messages[finalState.messages.length - 1];
    
    return {
      content: aiMessage.content,
      source: aiMessage.content.includes("Offline Mode") ? "fallback" : "langgraph",
    };
  } catch (error) {
    console.error('[AI Service Error]', error);
    return {
      content: FALLBACK_RESPONSES.default,
      source: 'fallback',
    };
  }
}
