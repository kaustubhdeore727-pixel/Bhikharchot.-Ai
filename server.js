const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

const PORT = process.env.PORT || 3000;
const API_KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

app.get("/", (req, res) => {
res.send("BHIKARCHOT AI Backend is running!");
});

app.get("/health", (req, res) => {
res.json({ status: "ok" });
});

app.post("/api/chat", async (req, res) => {
try {
if (!API_KEY) {
return res.status(500).json({
error: "Gemini API key is not configured."
});
}

const { message, history = [] } = req.body;

if (typeof message !== "string" || !message.trim()) {
  return res.status(400).json({
    error: "Please enter a message."
  });
}

const safeHistory = Array.isArray(history)
  ? history.slice(-12)
  : [];

const contents = [
  ...safeHistory,
  {
    role: "user",
    parts: [{ text: message.trim() }]
  }
];

const response = await fetch(
  `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": API_KEY
    },
    body: JSON.stringify({
      contents,
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 2048
      }
    })
  }
);

const data = await response.json();

if (!response.ok) {
  return res.status(response.status).json({
    error: data.error?.message || "Gemini API error"
  });
}

const reply = data.candidates?.[0]?.content?.parts
  ?.map(part => part.text || "")
  .join("");

if (!reply) {
  return res.status(502).json({
    error: "AI did not return a text response."
  });
}

return res.json({ reply });

} catch (error) {
console.error("Chat error:", error.message);

return res.status(500).json({
  error: "Backend connection failed."
});

}
});

app.listen(PORT, "0.0.0.0", () => {
console.log("BHIKARCHOT AI running on port ${PORT}");
});
