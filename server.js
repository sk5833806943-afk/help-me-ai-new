
const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(express.static(__dirname));

// Home page
app.get("/", (req, res) => {
  res.sendFile(__dirname + "/index.html");
});

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "OK", app: "Help-Me-AI" });
});

// Gemini AI connection
let aiClientPromise;

async function getAI() {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is missing");
  }

  if (!aiClientPromise) {
    aiClientPromise = import("@google/genai").then(
      ({ GoogleGenAI }) =>
        new GoogleGenAI({
          apiKey: process.env.GEMINI_API_KEY
        })
    );
  }

  return aiClientPromise;
}

// Chat API
app.post("/api/chat", async (req, res) => {
  try {
    const message = req.body.message;

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        error: "Please enter a message."
      });
    }

    const ai = await getAI();

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: message.trim()
    });

    res.json({
      reply: response.text || "AI could not generate a response."
    });

  } catch (error) {
    console.error("Gemini API Error:", error.message);

    res.status(500).json({
      error: "AI जवाब नहीं दे पाया। कृपया दोबारा कोशिश करें।"
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Help-Me-AI running on port ${PORT}`);
});
