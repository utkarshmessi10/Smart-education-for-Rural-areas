import { chatWithAI } from './src/services/aiService.js';

async function run() {
  console.log("Testing chatWithAI...");
  const messages = [
    { role: 'user', content: 'messi kaun h hindi me batao' }
  ];
  const start = Date.now();
  
  try {
    const res = await chatWithAI(messages, false);
    console.log(`Response in ${Date.now() - start}ms:`, res);
  } catch (err) {
    console.error(`Error in ${Date.now() - start}ms:`, err);
  }
}

run();
