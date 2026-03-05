const DEEPSEEK_API_KEY = "sk-69b82375b11243d597027901747c898a";

export const getAIGuidance = async (prompt) => {
  try {
    const response = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${DEEPSEEK_API_KEY}`
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [
          { role: "system", content: "You are a helpful coding assistant giving short, practical guidance." },
          { role: "user", content: prompt }
        ],
        temperature: 0.7
      })
    });
    
    const data = await response.json();
    return data.choices[0].message.content;
  } catch (error) {
    console.error(error);
    return null; // Add a return value even on error
  }
};