# Cloud Deployment Guide - Cloud AI Chatbot Hub

This guide walks you through deploying the full-stack AI Chatbot to Docker, MongoDB Atlas, and the three major cloud providers: AWS, GCP, and Azure.

---

## 1. Cloud Database Setup (MongoDB Atlas)

For production, do not run MongoDB in a single-instance container. Instead, use **MongoDB Atlas** (database-as-a-service):

1. Register at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a new project and build a free-tier shared cluster (`M0 Sandbox`).
3. Select your preferred Cloud Provider (e.g., AWS) and region.
4. Under **Network Access**, allow IP access. For development, add `0.0.0.0/0` (or restrict to your application server IP in production).
5. Under **Database Access**, create a user with a secure password.
6. Click **Connect** -> Choose **Connect your application** -> Copy the connection string.
7. Replace `<password>` and `<dbname>` in the URI:
   `mongodb+srv://<username>:<password>@cluster0.abcde.mongodb.net/aichatbot?retryWrites=true&w=majority`

---

## 2. Local Container Deployment (Docker Compose)

Running the entire stack locally in containers is easy using Docker Compose.

### Prerequisites
- Docker Desktop installed.

### Environment setup
Create a `.env` file in the root directory:
```env
GEMINI_API_KEY=your_actual_google_gemini_api_key
GEMINI_MODEL=gemini-3.1-flash-lite
```

### Steps to Run
1. Open terminal in the root directory.
2. Build and run containers in detached mode:
   ```bash
   docker-compose up --build -d
   ```
3. Open your browser and navigate to:
   - Frontend: `http://localhost:3000`
   - Backend Health Check: `http://localhost:5000/health`
4. Stop containers:
   ```bash
   docker-compose down -v
   ```

---

## 3. AWS Deployment

### Option A: AWS App Runner (Easiest)
AWS App Runner is a fully managed service that makes it easy for developers to quickly deploy containerized web applications.

1. **Host on GitHub**: Push your codebase to a private/public GitHub repository.
2. **Deploy Backend**:
   - Go to App Runner -> Create Service.
   - Link GitHub repository, select `backend` folder.
   - Runtime: Node.js (or container image if building Dockerfile).
   - Set Environment Variables: `MONGO_URI` (Atlas URL) and `GEMINI_API_KEY`.
   - Set port: `5000`.
3. **Deploy Frontend**:
   - Create another App Runner service linking to the repository, selecting `frontend` folder.
   - Configure build command: `npm run build` and start command: `npm run preview` or deploy using the Frontend Dockerfile.
   - Add environment variable `VITE_API_URL` pointing to the backend App Runner URL.

### Option B: AWS ECS Fargate (Scalable Production)
For full control, containerize and publish images to AWS ECR, and run them via ECS Fargate:
1. Create ECR repositories for `chatbot-backend` and `chatbot-frontend`.
2. Push your images:
   ```bash
   aws ecr get-login-password --region <region> | docker login --username AWS --password-stdin <aws_account_id>.dkr.ecr.<region>.amazonaws.com
   docker build -t chatbot-backend ./backend
   docker tag chatbot-backend:latest <aws_account_id>.dkr.ecr.<region>.amazonaws.com/chatbot-backend:latest
   docker push <aws_account_id>.dkr.ecr.<region>.amazonaws.com/chatbot-backend:latest
   ```
3. Create an ECS Cluster.
4. Define Task Definitions for frontend (port 80) and backend (port 5000), using MongoDB Atlas URI and Gemini keys as Task secrets.
5. Launch ECS Services under an Application Load Balancer (ALB).

---

## 4. Google Cloud Platform (GCP) Deployment

### Deploying using Google Cloud Run (Recommended)
Cloud Run is a managed compute platform that enables you to run containerized applications on GCP.

1. **Enable APIs**: Enable Artifact Registry and Cloud Run APIs on your GCP Console.
2. **Create Artifact Registry**:
   ```bash
   gcloud artifacts repositories create chatbot-repo --repository-format=docker --location=us-central1
   ```
3. **Build and Tag Images**:
   ```bash
   # Backend
   docker build -t us-central1-docker.pkg.dev/<project-id>/chatbot-repo/backend ./backend
   docker push us-central1-docker.pkg.dev/<project-id>/chatbot-repo/backend
   
   # Frontend
   # Note: Vite env needs to be baked in during build time
   docker build -t us-central1-docker.pkg.dev/<project-id>/chatbot-repo/frontend \
     --build-arg VITE_API_URL=https://<your-backend-cloudrun-url> ./frontend
   docker push us-central1-docker.pkg.dev/<project-id>/chatbot-repo/frontend
   ```
4. **Deploy Backend to Cloud Run**:
   - Go to Cloud Run -> Create Service.
   - Choose the pushed backend image.
   - Add Env Variables: `MONGO_URI` (MongoDB Atlas) and `GEMINI_API_KEY`.
   - Allow unauthenticated invocations (if public API).
5. **Deploy Frontend to Cloud Run**:
   - Create Service -> Choose the pushed frontend image.
   - Set container port to `80`.

---

## 5. Microsoft Azure Deployment

### Deploying to Azure Container Apps
Azure Container Apps lets you run microservices and containerized applications on a serverless platform.

1. **Create Azure Container Registry (ACR)**:
   ```bash
   az acr create --resource-group ChatbotGroup --name chatbotregistry --sku Basic
   az acr login --name chatbotregistry
   ```
2. **Push Images to ACR**:
   ```bash
   docker build -t chatbotregistry.azurecr.io/backend:latest ./backend
   docker push chatbotregistry.azurecr.io/backend:latest
   
   docker build -t chatbotregistry.azurecr.io/frontend:latest ./frontend
   docker push chatbotregistry.azurecr.io/frontend:latest
   ```
3. **Deploy Backend**:
   - Create an Azure Container App from the backend image.
   - Set ingress to Enabled (External, port `5000`).
   - Add environment variables `MONGO_URI` and `GEMINI_API_KEY`.
4. **Deploy Frontend**:
   - Create a second Azure Container App using the frontend image.
   - Set ingress to Enabled (External, port `80`).
   - Ensure the image is built with the backend app endpoint URL.
