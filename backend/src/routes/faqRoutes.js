import express from 'express';

const router = express.Router();

const faqs = [
  {
    id: 'faq-1',
    question: 'What is this AI Chatbot application?',
    answer: 'This is a production-ready, cloud-deployable full-stack chatbot system. It features a React-based interactive user interface on the frontend, a Node.js/Express API on the backend, and is integrated with the Google Gemini API for natural language generation and MongoDB for persistent storage.'
  },
  {
    id: 'faq-2',
    question: 'Which AI model does it use?',
    answer: 'By default, it uses the "gemini-3.1-flash-lite" model from Google, which provides high-speed, general-purpose text completion. However, this is configurable in the backend environment variables via the GEMINI_MODEL setting (e.g. you can switch it to gemini-3.5-flash or gemini-3.5-pro).'
  },
  {
    id: 'faq-3',
    question: 'How is conversation history stored and retrieved?',
    answer: 'Conversations are stored in a MongoDB collection. Each conversation consists of a list of messages containing the sender (user vs model), the message text, and timestamps. When you reload a chat, the backend fetches this history and sends it to the Gemini API as context for subsequent questions.'
  },
  {
    id: 'faq-4',
    question: 'Is this chatbot responsive for mobile devices?',
    answer: 'Yes! The interface is fully responsive. On mobile screens, the navigation sidebar collapses into a drawer accessed via a hamburger menu. The chat window dynamically adjusts to fit the viewport width.'
  },
  {
    id: 'faq-5',
    question: 'How can this application be deployed to the cloud?',
    answer: 'The project is equipped with Docker configurations. You can build the images and deploy them using Docker Compose or orchestrators like AWS ECS, Google Cloud Run, Azure App Services, or Kubernetes. For details, refer to the included deployment_guide.md.'
  }
];

router.get('/', (req, res) => {
  res.json(faqs);
});

export default router;
