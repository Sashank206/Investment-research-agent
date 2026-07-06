import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Choose the model
const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash",
});

async function testGemini() {
  try {
    const prompt = "Tell me about LPU";

    const result = await model.generateContent(prompt);

    console.log("Gemini Response:\n");
    console.log(result.response.text());
  } catch (error) {
    console.error("Error:", error.message);
  }
}

testGemini();