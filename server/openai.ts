import OpenAI from "openai";

// Blueprint integration: javascript_openai
// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user

const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY 
});

// Get configured assistant ID from environment
function getAssistantId(): string {
  const assistantId = process.env.ASSISTANT_ID;
  
  if (!assistantId) {
    throw new Error('ASSISTANT_ID environment variable is required. Please configure your OpenAI Assistant ID in Replit Secrets.');
  }

  return assistantId;
}

export { openai, getAssistantId };
