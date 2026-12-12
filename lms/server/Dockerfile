FROM node:20-alpine

WORKDIR /app
ENV NODE_ENV=production

COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY . .

EXPOSE 3000

# Apni is file ka exact path daalo (e.g., src/server.js ya src/index.js)
CMD ["node", "src/server.js"]