# Use official lightweight Node.js Alpine base image
FROM node:20-alpine

# Set working directory inside the container
WORKDIR /usr/src/app

# Copy package configuration files
COPY package*.json ./

# Install production dependencies
RUN npm ci --only=production

# Copy application source code
COPY src/ ./src/

# Expose port 5000 for server
EXPOSE 5000

# Define entry command
CMD ["npm", "start"]
