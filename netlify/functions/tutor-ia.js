export async function handler(event) {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: JSON.stringify({ error: "Método no permitido" }) };
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Falta configurar GEMINI_API_KEY en Netlify." })
    };
  }

  try {
    const { anio, materia, pregunta } = JSON.parse(event.body || "{}");

    const prompt = `Sos un profe paciente de colegio técnico en Argentina.
El alumno está en ${anio}° año, en la materia "${materia}".
Responde en español rioplatense, de forma clara, corta y con un ejemplo fácil de entender.

Pregunta del alumno: ${pregunta}`;

    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );

    const data = await resp.json();
    const respuesta =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "No pude generar una respuesta en este momento.";

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ respuesta })
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Error interno al consultar la IA." })
    };
  }
}
