import { GoogleGenAI } from "@google/genai";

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
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res.status(400).json({ error: "El cuerpo de la solicitud debe ser JSON válido." });
    }

    const { reportText, customPorts, serverHost } = req.body;

    if (typeof reportText !== "string" || !reportText.trim()) {
      return res.status(400).json({ error: "No report text provided to analyze." });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(503).json({
        error: "El servicio de análisis no está configurado. Falta GEMINI_API_KEY.",
      });
    }

    const hostContext = serverHost ? `Servidor destino: ${serverHost}` : "";
    const portsContext = customPorts && Array.isArray(customPorts) 
      ? `Puertos configurados y probados: ${customPorts.join(", ")}` 
      : "";

    const userPrompt = `
      Actúa como un Ingeniero Senior de Infraestructuras y Administrador de Bases de Datos experto en Windows 11.
      El usuario tiene un sistema llamado "Nacional Sistema" (común en entornos corporativos, de facturación o gestión en Latinoamérica, que suele usar Firebird, SQL Server, MySQL o Postgres) y está experimentando problemas de conexión con su base de datos.
      
      Ha ejecutado un script de diagnóstico de red y puertos de Windows PowerShell, y ha obtenido el siguiente reporte de resultados:
      
      --- REPORTE DE RESULTADOS ---
      \${reportText}
      -----------------------------
      
      Información Contextual Adicional:
      \${hostContext}
      \${portsContext}
      
      Por favor, analiza detalladamente el reporte anterior. Genera un análisis profesional, empático y estructurado en español argentino/neutro legible, enfocado en resolver el problema en Windows 11.
      
      Tu respuesta debe organizarse en las siguientes secciones bien delimitadas (usa Markdown clásico para el formato):
      
      1. **Diagnóstico Resumido**: Explica en lenguaje humano y comprensible qué significa este resultado, si el servidor está encendido (ping exitoso) y qué puertos están bloqueados o abiertos.
      
      2. **Acciones Correctivas Claras (Paso a Paso en Windows 11)**:
         - Si hay puertos bloqueados, proporciona la regla de Firewall de Windows Defender exacta utilizando comandos de PowerShell listos para copiar y ejecutar como Administrador.
         - Si el host no responde (ping fallido), explica cómo verificar la IP en red local, habilitar la solicitud de eco ICMP (ping) en el firewall, o comprobar que el equipo servidor esté encendido.
         - Si se suspecta que el servicio de la base de datos (e.g., Firebird 'Firebird Server', SQL Server 'MSSQLSERVER', MySQL, etc.) está detenido, proporciona los comandos PowerShell para listar y reiniciar el servicio pertinente (ejemplo: 'Get-Service', 'Start-Service').
         
      3. **Consideraciones especiales para "Nacional Sistema"**:
         - Si es Firebird (puerto 3050): mención sobre habilitar el servicio "Firebird Server" y permitir el puerto 3050 en firewall TCP entrante. Menciona que el archivo de base de datos (.fdb) debe tener permisos de escritura.
         - Si es SQL Server (puerto 1433): mención sobre habilitar protocolos TCP/IP en "SQL Server Configuration Manager".
         - Si es MySQL / MariaDB (puerto 3306): mención sobre la configuración de "bind-address = 0.0.0.0" en el archivo de configuración (my.ini) para permitir conexiones remotas.
         
      Mantén el tono profesional, tranquilizador y sumamente directo. ¡No incluyas explicaciones de bajo nivel innecesarias o jerga robótica!
    `;

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
    });

    if (typeof response.text !== "string" || !response.text.trim()) {
      throw new Error("Gemini devolvió una respuesta vacía.");
    }

    return res.json({ analysis: response.text });
  } catch (error: unknown) {
    console.error("Error calling Gemini API on Vercel:", error);
    return res.status(502).json({
      error: "Gemini AI no pudo completar el análisis. Intenta nuevamente.",
    });
  }
}
