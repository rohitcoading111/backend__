FROM node
WORKDIR /app

COPY package*.json ./
RUN npm install

COPY ./services/payement/package*.json ./services/payement/

RUN cd ./services/payement && npm install


COPY ./services/payement ./services/payement
COPY ./shared ./shared

WORKDIR /app/services/payement
CMD ["npm" , "start"]



