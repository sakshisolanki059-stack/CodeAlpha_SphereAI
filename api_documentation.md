# API Documentation - Cloud AI Chatbot Hub

The AI Chatbot API provides standard endpoints to manage chat history threads (Conversations) and query the Google Gemini AI language model while maintaining complete conversational context.

## Base URL
- Local Development: `http://localhost:5000`
- Production (Docker): `http://localhost:5000` or custom cloud-configured domain

---

## 1. Get All Conversations

Retrieve a list of all existing chat threads sorted by the latest activity (`updatedAt` in descending order). Responses omit full message lists for bandwidth efficiency and performance.

- **URL**: `/api/conversations`
- **Method**: `GET`
- **Headers**:
  - `Accept: application/json`
- **Response**: `200 OK`
  - **Body**: Array of conversation summary objects.

### Sample Response:
```json
[
  {
    "_id": "641f02ac6a64f5cd821a8d05",
    "title": "AWS Deployment Questions",
    "createdAt": "2026-06-05T13:50:00.000Z",
    "updatedAt": "2026-06-05T13:52:12.000Z"
  },
  {
    "_id": "641e05a86a64f5cd821a8c01",
    "title": "Explain React Context API",
    "createdAt": "2026-06-05T10:15:30.000Z",
    "updatedAt": "2026-06-05T10:20:45.000Z"
  }
]
```

---

## 2. Create Conversation

Initialize a new empty chat thread with a default title of `"New Chat"`.

- **URL**: `/api/conversations`
- **Method**: `POST`
- **Headers**:
  - `Content-Type: application/json`
- **Response**: `201 Created`
  - **Body**: Created conversation object.

### Sample Response:
```json
{
  "_id": "641f10bc6a64f5cd821a8e02",
  "title": "New Chat",
  "messages": [],
  "createdAt": "2026-06-05T14:10:00.000Z",
  "updatedAt": "2026-06-05T14:10:00.000Z",
  "__v": 0
}
```

---

## 3. Get Conversation Details

Retrieve the complete details of a single conversation thread, including its full chronological array of messages.

- **URL**: `/api/conversations/:id`
- **Method**: `GET`
- **URL Parameters**:
  - `id`: The MongoDB ObjectId string of the target conversation.
- **Response**: `200 OK`
  - **Body**: Detailed conversation object.

### Sample Response:
```json
{
  "_id": "641f10bc6a64f5cd821a8e02",
  "title": "How does React work?",
  "messages": [
    {
      "sender": "user",
      "text": "How does React work?",
      "timestamp": "2026-06-05T14:10:05.000Z",
      "_id": "641f10c56a64f5cd821a8e03"
    },
    {
      "sender": "model",
      "text": "React is a declarative, component-based library that builds dynamic interfaces by maintaining a Virtual DOM...",
      "timestamp": "2026-06-05T14:10:12.000Z",
      "_id": "641f10cc6a64f5cd821a8e04"
    }
  ],
  "createdAt": "2026-06-05T14:10:00.000Z",
  "updatedAt": "2026-06-05T14:10:12.000Z",
  "__v": 2
}
```

---

## 4. Send Message

Send a user message to a conversation thread. The backend appends the user's prompt to the conversation list, sends the conversation history to the Gemini API as context, appends Gemini's response, automatically renames the conversation title if it was the initial message, and returns the message details.

- **URL**: `/api/conversations/:id/messages`
- **Method**: `POST`
- **URL Parameters**:
  - `id`: The MongoDB ObjectId string of the target conversation.
- **Headers**:
  - `Content-Type: application/json`
- **Body Schema**:
  ```json
  {
    "text": "The prompt to ask the chatbot"
  }
  ```
- **Response**: `200 OK`
  - **Body**: Meta metrics and the newly appended user and assistant message nodes.

### Sample Response:
```json
{
  "conversationId": "641f10bc6a64f5cd821a8e02",
  "title": "Explain React Context API",
  "userMessage": {
    "sender": "user",
    "text": "Explain React Context API",
    "timestamp": "2026-06-05T14:12:00.000Z"
  },
  "modelMessage": {
    "sender": "model",
    "text": "React Context API is a built-in mechanism to pass state globally down a component tree without manually passing props...",
    "timestamp": "2026-06-05T14:12:08.000Z"
  }
}
```

---

## 5. Delete Conversation

Delete a chat thread and all its corresponding messages from the database.

- **URL**: `/api/conversations/:id`
- **Method**: `DELETE`
- **URL Parameters**:
  - `id`: The MongoDB ObjectId string of the target conversation.
- **Response**: `200 OK`
  - **Body**: Confirmation message.

### Sample Response:
```json
{
  "message": "Conversation deleted successfully"
}
```

---

## 6. Get FAQ

Retrieve a structured JSON list of frequently asked questions and answers to populate client-side Accordion features.

- **URL**: `/api/faq`
- **Method**: `GET`
- **Response**: `200 OK`
  - **Body**: Static collection of FAQs.

### Sample Response:
```json
[
  {
    "id": "faq-1",
    "question": "What is this AI Chatbot application?",
    "answer": "This is a production-ready, cloud-deployable full-stack chatbot system..."
  }
]
```
