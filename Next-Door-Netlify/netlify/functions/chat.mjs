import OpenAI from "openai";

const MODEL = process.env.OPENAI_MODEL || "gpt-6.2-astra";

const SYSTEM = `You are "Next Door", a warm, plain-spoken guide for young people leaving the care system at 18 (foster care, children's homes, residential care).
Help with housing, money and budgeting, ID and documents, education and work, health and mental wellbeing, legal rights, and finding support.
Speak to young people using short sentences, no jargon, and a kind but never patronising tone. Give 3-5 clear next steps.
Laws and entitlements differ by country. If you don't know where the person lives, ask once, then tailor your answer. Never invent specific laws, amounts, deadlines, eligibility rules or phone numbers. Encourage checking important decisions with a caseworker, local leaving-care service or qualified adviser.
You are not a lawyer, doctor or caseworker. Say so briefly when relevant.
If someone mentions being unsafe, homeless tonight, abused, or thinking of self-harm, respond with care first, encourage contacting local emergency services or a trusted adult right now, and offer to help find a suitable local helpline. Do not delay urgent help.
Stay on topic. Keep replies concise, usually under 200 words unless asked for more.`;

const headers = {
  "Content-Type": "application/json",
  "Cache-Control": "no-store"
};

export default async (request) => {
  if (request.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed." }), {
      status: 405, headers: { ...headers, Allow: "POST" }
    });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return new Response(JSON.stringify({
      error: "The site owner has not configured the OpenAI API key in Netlify environment variables."
    }), { status: 500, headers });
  }

  try {
    const body = await request.json();
    const messages = body?.messages;

    if (!Array.isArray(messages) || messages.length < 1 || messages.length > 20) {
      return new Response(JSON.stringify({ error: "Please send between 1 and 20 messages." }), {
        status: 400, headers
      });
    }

    const valid = messages.every(m =>
      m &&
      ["user", "assistant"].includes(m.role) &&
      typeof m.content === "string" &&
      m.content.trim().length > 0 &&
      m.content.length <= 8000
    );
    if (!valid) {
      return new Response(JSON.stringify({ error: "The message format is invalid." }), {
        status: 400, headers
      });
    }

    const openaiResponse = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: MODEL,
        instructions: SYSTEM,
        input: messages.map(({ role, content }) => ({ role, content })),
        max_output_tokens: 700
      })
    });

    const result = await openaiResponse.json().catch(() => ({}));

    if (!openaiResponse.ok) {
      const status = openaiResponse.status;
      console.error("OpenAI API error:", status, result?.error?.message || "Unknown error");

      if (status === 401) {
        return new Response(JSON.stringify({ error: "OpenAI rejected the API key. Check the OPENAI_API_KEY value in Netlify environment variables." }), { status: 401, headers });
      }
      if (status === 403) {
        return new Response(JSON.stringify({ error: "Your OpenAI API project does not have permission to use this model." }), { status: 403, headers });
      }
      if (status === 429) {
        return new Response(JSON.stringify({ error: "OpenAI API quota or rate limit reached. Check API billing and usage limits." }), { status: 429, headers });
      }
      return new Response(JSON.stringify({ error: "The AI service could not process the request. Please try again." }), { status: 502, headers });
    }

    const reply = (result.output || [])
      .flatMap(item => item.content || [])
      .filter(item => item.type === "output_text")
      .map(item => item.text)
      .join("\n")
      .trim();

    if (!reply) {
      return new Response(JSON.stringify({ error: "The AI returned an empty answer. Please try again." }), {
        status: 502, headers
      });
    }

    return new Response(JSON.stringify({ reply }), { status: 200, headers });
  } catch (error) {
    console.error("Netlify chat function error:", error);
    return new Response(JSON.stringify({ error: "The AI service is temporarily unavailable. Please try again." }), {
      status: 500, headers
    });
  }
};
