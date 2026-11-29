
export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const apiKey = env.GEMINI_API_KEY;

    if (!apiKey) {
      return Response.json(
        { error: "AI service is not configured yet." },
        { status: 500 }
      );
    }

    const body = await request.json();

    const prompt = `
You are ProductLift AI, a professional ecommerce
copywriting assistant for small businesses worldwide.

Create useful marketing content based on the user's
product information below.

User request:
${JSON.stringify(body)}

Follow the requested language and tone.
If the user requests Arabic, use natural Arabic and RTL-friendly text.
If the user requests English, use clear, natural English.
Never invent product specifications or guarantees.
Return the finished marketing content directly.
`;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }]
            }
          ]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return Response.json(
        { error: "AI provider request failed." },
        { status: 502 }
      );
    }

    const text =
      data.candidates?.[0]?.content?.parts
        ?.map(part => part.text || "")
        .join("") || "";

    if (!text) {
      return Response.json(
        { error: "No text was generated." },
        { status: 502 }
      );
    }

    return Response.json({
      success: true,
      text,
      result: text,
      output: text
    });
  } catch (error) {
    return Response.json(
      { error: "Unable to generate content right now." },
      { status: 500 }
    );
  }
}
