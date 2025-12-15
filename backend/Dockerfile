# Base image
FROM node:20-alpine

WORKDIR /app

# Copy package and install
COPY package*.json ./
RUN npm install

# Copy source code
COPY . .

# Expose NestJS port
EXPOSE 4000

# Build the project (optional for production)
RUN npm run build

# Run in dev mode
CMD ["npm", "run", "start:dev"]
