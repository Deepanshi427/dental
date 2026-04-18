require("dotenv").config();

const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
// const OpenAI = require("openai");
const { findRelevant } = require("./rag/search");

const app = express();
app.use(cors());
app.use(express.static("public"));

const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*" }
});

// const client = new OpenAI({
//   apiKey: process.env.OPENAI_API_KEY
// });
const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// RAG response
// async function generateResponse(userMessage) {
//   try {
//     const docs = await findRelevant(userMessage);

//     if (!docs.length) {
//       return "Please contact the clinic directly for more information.";
//     }

//     const context = docs.map(d => d.text).join("\n");

//     const completion = await client.chat.completions.create({
//       model: "gpt-4.1-mini",
//       messages: [
//         {
//           role: "system",
//           content: "You are a helpful assistant for HappyMolars dental clinic. Answer ONLY using the given context."
//         },
//         {
//           role: "user",
//           content: `Context:\n${context}\n\nQuestion: ${userMessage}`
//         }
//       ]
//     });

//     return completion.choices[0].message.content;

//   } 
//   catch (err) {
//   console.error("FULL ERROR:", err);
//   return "Error: " + err.message;
// }
// }

// // Socket
// io.on("connection", (socket) => {
//   console.log("User connected:", socket.id);

//   socket.on("user-message", async (msg) => {
//     const reply = await generateResponse(msg);
//     socket.emit("bot-message", reply);
//   });

//   socket.on("disconnect", () => {
//     console.log("User disconnected");
//   });
// });

// // serve widget
// app.get("/chat-widget.js", (req, res) => {
//   res.sendFile(__dirname + "/public/chat-widget.js");
// });

// server.listen(3001, () => {
//   console.log("Chatbot running on http://localhost:3001");
// });

async function generateResponse(userMessage, pageContent = "") {
  try {
   const docs = findRelevant(userMessage);

    if (!docs.length && !pageContent) {
      return "Please contact the clinic directly for more information.";
    }

    const context = (pageContent ? pageContent + "\n" : "") + docs.map(d => d.text).join("\n");

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash"
    });

    const prompt = `
You are a helpful assistant for HappyMolars dental clinic. Answer using the provided context from the clinic's knowledge base and the current webpage content. If the question can be answered from the webpage, prioritize that. Otherwise, use the knowledge base. If no relevant information, suggest contacting the clinic.
Context:
${context}

Question: ${userMessage}
`;

    const result = await model.generateContent(prompt);
    return result.response.text();

  } catch (err) {
    console.error("FULL ERROR:", err);
    return "Error: " + err.message;
  }
}

// Socket
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("user-message", async (data) => {
    const { msg, pageContent } = data;
    const reply = await generateResponse(msg, pageContent);
    socket.emit("bot-message", reply);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected");
  });
});

// serve widget
app.get("/chat-widget.js", (req, res) => {
  res.sendFile(__dirname + "/public/chat-widget.js");
});

// start server
server.listen(3003, () => {
  console.log("Chatbot running on http://localhost:3003");
});