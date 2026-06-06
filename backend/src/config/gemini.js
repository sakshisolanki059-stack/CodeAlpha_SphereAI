import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.warn('WARNING: GEMINI_API_KEY is not defined in environment variables. The chatbot will not be able to generate AI responses.');
}

const genAI = new GoogleGenerativeAI(apiKey || 'DUMMY_KEY');

// Default model to gemini-3.1-flash-lite which is fast and supports general chat
const getModelName = () => {
  return process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite';
};

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Sends a message to Gemini and gets a response, taking conversation history into account.
 * @param {Array} history - Array of previous messages in the format: { sender: 'user'|'model', text: string }
 * @param {string} prompt - The new user prompt
 * @returns {Promise<string>} The generated AI text response
 */
export const getGeminiResponse = async (history, prompt) => {
  let attempts = 0;
  const maxAttempts = 3;
  let delay = 1000; // start with 1 second delay

  while (attempts < maxAttempts) {
    try {
      if (!apiKey) {
        throw new Error('Gemini API key is missing. Please set GEMINI_API_KEY in your environment.');
      }

      const modelName = getModelName();
      const model = genAI.getGenerativeModel({
        model: modelName,
        systemInstruction: 'You are SphereAI, a helpful, intelligent, and friendly AI chatbot helper. Provide clear, detailed, and nicely formatted markdown responses. If the user asks for code, provide full syntax-highlighted code blocks. Keep conversations natural and context-aware.',
      });

      // Format the Mongoose history to Gemini's history format
      // Mongoose: { sender: 'user'|'model', text: '...' }
      // Gemini: { role: 'user'|'model', parts: [{ text: '...' }] }
      const formattedHistory = history.map(msg => ({
        role: msg.sender,
        parts: [{ text: msg.text }]
      }));

      const chat = model.startChat({
        history: formattedHistory,
        generationConfig: {
          maxOutputTokens: 2048,
        }
      });

      const result = await chat.sendMessage(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      attempts++;
      console.error(`Attempt ${attempts} failed to generate response from Gemini API:`, error);
      
      const errorMessage = error.toString() || '';
      const isTransient = errorMessage.includes('503') || 
                          errorMessage.includes('Service Unavailable') || 
                          errorMessage.includes('429') || 
                          errorMessage.includes('Too Many Requests');

      if (isTransient && attempts < maxAttempts) {
        console.log(`Retrying in ${delay}ms...`);
        await wait(delay);
        delay *= 2; // exponential backoff
      } else {
        throw error;
      }
    }
  }
};
