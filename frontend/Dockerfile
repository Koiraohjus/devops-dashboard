FROM node:22 AS build
#Working directory every command is run here
WORKDIR /app
#Copy to /app
COPY package*.json ./
#Install all depencies defined in package.json
RUN npm install
#Copy whole project in to the container
COPY . .
#Run build script from package.json
RUN npm run build
#Second phase. use nginx webserver
FROM nginx:alpine
#Copy dist folder to nginx
COPY --from=build /app/dist /usr/share/nginx/html
#Port 80 used
EXPOSE 80