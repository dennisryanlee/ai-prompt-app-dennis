import OpenAI from "openai";
import { InferenceClient } from "@huggingface/inference";

// const client = new OpenAI({
//   apiKey: process.env.OPENAI_API_KEY,
// });
const client = new InferenceClient(process.env.HF_TOKEN);


export async function POST(req: Request) {
  try {
    const body = await req.json();
    const prompt = body?.prompt?.trim();

    if (!prompt) {
      return Response.json({ error: "Prompt is required." }, { status: 400 });
    }

    // const response = await client.responses.create({
    //   model: "gpt-4.1-mini",
    //   input: prompt,
    // });

    const response = await client.chatCompletion({
      model: "meta-llama/Llama-3.1-8B-Instruct",
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      max_tokens: 300,
      temperature: 0.7,
    });

    const text =
      response.choices?.[0]?.message?.content || "No response returned.";

    return Response.json({ text });
  } catch (error) {
    console.error("OpenAI error:", error);

    return Response.json(
      { error: "Failed to generate response. Please try again." },
      { status: 500 }
    );
  }
}