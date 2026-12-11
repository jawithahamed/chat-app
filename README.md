# ChatSpace - Real-Time Chat App

A full stack real-time chat app where users register, log in and chat live. Messages are saved, and online users and typing status update instantly.

## Live Demo
https://chatspace-nine.vercel.app

Note: the backend runs on a free server that sleeps when idle, so the first request may take up to a minute.

## Features
- Register and login with JWT authentication
- Real-time messaging with Socket.io
- Messages saved in MongoDB, with history on page load
- Online users list
- Typing indicator
- Protected WebSocket connections (token checked before connecting)

## Tech Stack
React, Vite, Node.js, Express, Socket.io, MongoDB, Mongoose, JWT, bcrypt

## Run Locally
1. Clone this repo
2. In /server: npm install, copy .env.example to .env, fill in values, run node index.js
3. In /client: npm install, run npm run dev

## Author
Jawith Ahamed