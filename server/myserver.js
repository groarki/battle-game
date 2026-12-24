const express = require('express');
const cors = require('cors');
const app = express();

const hostname = '0.0.0.0';
const port = 4000;

app.use(cors({
  origin: '*' 
}));

const races = ["goblin", "ork", "troll"];
const monster = {race:  "goblin", strength: 0, stamina: 0}

app.get('/', (req, res) => {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/plain');
    res.send('Hello World!');
});

app.get('/return-monster', (req, res) => {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    monster.stamina = Math.floor(Math.random() * 10) + 1;
    monster.strength = Math.floor(Math.random() * 5) + 1;
    monster.race = races[Math.floor(Math.random() * 3)];
    res.send(JSON.stringify(monster));
});

const server = app.listen(port, hostname, () => {
  console.log(`Server running at http://${hostname}:${port}/`);
});

const { WebSocketServer } = require('ws');
const wss = new WebSocketServer({ server });

function randomEvent() {
  if (Math.random() < 0.5) return { type: 'strength', delta: 1 };
  return { type: 'stamina', delta: Math.floor(Math.random() * 3) + 1 };
}

wss.on('connection', (ws) => {
  console.log('WebSocket: klient połączony');
  const timer = setInterval(() => ws.send(JSON.stringify(randomEvent())), 3000);
  ws.on('close', (code) => {
    clearInterval(timer);
    console.log(`WebSocket: klient rozłączony (kod ${code})`);
  });
});