import Conversation from '../models/Conversation.js';
import { getGeminiResponse } from '../config/gemini.js';

// Get list of all conversations, returning only summary metadata for sidebar
export const getConversations = async (req, res) => {
  try {
    const conversations = await Conversation.find({}, 'title createdAt updatedAt')
      .sort({ updatedAt: -1 });
    res.json(conversations);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving conversations', error: error.message });
  }
};

// Create a new empty conversation
export const createConversation = async (req, res) => {
  try {
    const newChat = new Conversation({
      title: 'New Chat',
      messages: []
    });
    const savedChat = await newChat.save();
    res.status(201).json(savedChat);
  } catch (error) {
    res.status(500).json({ message: 'Error creating conversation', error: error.message });
  }
};

// Get a single conversation including all message history
export const getConversationById = async (req, res) => {
  try {
    const conversation = await Conversation.findById(req.params.id);
    if (!conversation) {
      return res.status(404).json({ message: 'Conversation not found' });
    }
    res.json(conversation);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving conversation details', error: error.message });
  }
};

// Add a message (user prompt) and get model response
export const sendMessage = async (req, res) => {
  const { text } = req.body;
  const { id } = req.params;

  if (!text || text.trim() === '') {
    return res.status(400).json({ message: 'Message text is required' });
  }

  try {
    const conversation = await Conversation.findById(id);
    if (!conversation) {
      return res.status(404).json({ message: 'Conversation not found' });
    }

    // 1. Capture history BEFORE adding the new prompt
    const history = conversation.messages.map(msg => ({
      sender: msg.sender,
      text: msg.text
    }));

    // 2. Add the user message to DB
    const userMessage = { sender: 'user', text };
    conversation.messages.push(userMessage);

    // 3. Generate Gemini response
    let responseText = '';
    try {
      responseText = await getGeminiResponse(history, text);
    } catch (apiError) {
      console.error('Gemini API Integration failed:', apiError);
      responseText = `Sorry, I am having trouble connecting to my brain right now. Details: ${apiError.message}`;
    }

    // 4. Save Gemini response to DB
    const modelMessage = { sender: 'model', text: responseText };
    conversation.messages.push(modelMessage);

    // 5. Update title automatically if it was default
    if (conversation.title === 'New Chat' && conversation.messages.length <= 2) {
      const generatedTitle = text.length > 30 ? text.substring(0, 30) + '...' : text;
      conversation.title = generatedTitle;
    }

    await conversation.save();
    
    // Return updated conversation or just the new message and Gemini's response
    res.json({
      conversationId: conversation._id,
      title: conversation.title,
      userMessage,
      modelMessage
    });
  } catch (error) {
    console.error('Error in sendMessage:', error);
    res.status(500).json({ message: 'Error processing message', error: error.message });
  }
};

// Delete a conversation
export const deleteConversation = async (req, res) => {
  try {
    const conversation = await Conversation.findByIdAndDelete(req.params.id);
    if (!conversation) {
      return res.status(404).json({ message: 'Conversation not found' });
    }
    res.json({ message: 'Conversation deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting conversation', error: error.message });
  }
};
