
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

    const {
      product = "",
      audience = "",
      tone = "friendly",
      details = "",
      contentType = "both",
      outputLang = "English",
      image,
      mimeType
    } = body;

    const prompt = `
You are ProductLift AI, a professional ecommerce
copywriting assistant for small businesses worldwide.

Product name: ${product}
Target customer: ${audience}
Tone: ${tone}
Verified details: ${details}
Content type: ${contentType}
Output language: ${outputLang}

If an image is provided, analyze the visible product.
Describe only visible characteristics you can reasonably identify.
Do not guess hidden specifications, materials, brands, prices,
or safety claims. If image details are uncertain, say so.

Create useful, truthful marketing content based on the
provided product information and image.

Follow the requested language and tone.
Use natural Arabic when Arabic is requested.
Never invent product specifications or guarantees.
Return the finished marketing content directly.
`;

    const parts = [{ text: prompt }];

    if (image) {
      if (
        typeof image !== "string" ||
        image.length > 8_000_000 ||
        !["image/jpeg", "image/png", "image/webp"].includes(mimeType)
      ) {
        return Response.json(
          { error: "Invalid image. Use JPEG, PNG, or WebP under the size limit." },
          { status: 400 }
        );
      }

      parts.push({
        inline_data: {
          mime_type: mimeType,
          data: image
        }
      });
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          contents: [{ parts }]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
  const errorDetails = await response.text();

  return Response.json(
    {
      error: "AI provider request failed.",
      details: errorDetails
    },
    { status: 502 }
  );
}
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
