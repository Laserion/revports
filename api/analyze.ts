import { analyzeReport } from "./_gemini";

export default async function handler(req: any, res: any) {
  // CORS support
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  try {
    const { reportText, customPorts, serverHost } = req.body;

    if (!reportText) {
      return res.status(400).json({ error: "No report text provided to analyze." });
    }

    const analysis = await analyzeReport(reportText, customPorts, serverHost);

    res.json({ analysis });
  } catch (error: any) {
    console.error("Error calling Gemini API on Vercel:", error);
    res.status(500).json({ 
      error: "Error interno al analizar los datos con Gemini AI en Vercel.", 
      details: error.message 
    });
  }
}
