FROM node:22-alpine
WORKDIR /app
COPY package.json ./
COPY server.js index.html admin.html admin-login.html *.js *.css README.md ./
COPY images ./images
COPY videos ./videos
COPY data ./data
ENV NODE_ENV=production
EXPOSE 3000
CMD ["npm", "start"]
