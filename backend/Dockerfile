FROM node:22
#Working directory every command is run here
WORKDIR /app
#Copy to /app
COPY package*.json ./
#Install all depencies defined in package.json
RUN npm install
#Copy whole project in to the container
COPY . .
#Port 3001 used
EXPOSE 3001

CMD ["node", "src/index.js"]