
module.exports = async (req, res) => {
  const allowedOrigin =
    "https://ahmersyedali.github.io";

  res.setHeader(
    "Access-Control-Allow-Origin",
    allowedOrigin
  );
  res.setHeader(
    "Access-Control-Allow-Methods",
    "POST, OPTIONS"
  );
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type"
  );

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Only POST requests are allowed"
    });
  }

  try {
    const { question, classLevel, subject } =
      req.body || {};

    if (!question || !question.trim()) {
      return res.status(400).json({
        error: "Please enter a question"
      });
    }

    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({
        error: "API key is not configured"
      });
    }

    const response = await fetch(
      "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization":
            `Bearer ${process.env.OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content:
                "You are a helpful school learning assistant. Explain clearly for students. Reply in the language used by the student. Use their class and subject context."
            },
            {
              role: "user",
              content:
                `Class: ${classLevel || "Not specified"}\n` +
                `Subject: ${subject || "Not specified"}\n` +
                `Question: ${question}`
            }
          ]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.error?.message || "AI service error"
      });
    }

    return res.status(200).json({
      answer:
        data.choices?.[0]?.message?.content ||
        "No answer received"
    });

  } catch (error) {
    return res.status(500).json({
      error: "Server error. Please try again."
    });
  }
};
