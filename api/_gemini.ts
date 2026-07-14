import { GoogleGenAI } from "@google/genai";

export const GEMINI_MODEL = "gemini-3.5-flash";

// Shared Gemini client, initialized with the telemetry header used across
// the local Express server and the Vercel serverless function.
export const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

export interface AnalyzeRequest {
  reportText?: string;
  customPorts?: unknown;
  serverHost?: string;
}

// Builds the Spanish diagnostic prompt sent to Gemini from a parsed request.
export function buildAnalysisPrompt(
  reportText: string,
  customPorts?: unknown,
  serverHost?: string
): string {
  const hostContext = serverHost ? `Servidor destino: ${serverHost}` : "";
  const portsContext = customPorts && Array.isArray(customPorts)
    ? `Puertos configurados y probados: ${customPorts.join(", ")}`
    : "";

  return `
      Actúa como un Ingeniero Senior de Infraestructuras y Administrador de Bases de Datos experto en Windows 11.
      El usuario tiene un sistema llamado "Nacional Sistema" (común en entornos corporativos, de facturación o gestión en Latinoamérica, que suele usar Firebird, SQL Server, MySQL o Postgres) y está experimentando problemas de conexión con su base de datos.
      
      Ha ejecutado un script de diagnóstico de red y puertos de Windows PowerShell, y ha obtenido el siguiente reporte de resultados:
      
      --- REPORTE DE RESULTADOS ---
      ${reportText}
      -----------------------------
      
      Información Contextual Adicional:
      ${hostContext}
      ${portsContext}
      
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
}

// Runs the diagnostic analysis against Gemini and returns the generated text.
export async function analyzeReport(
  reportText: string,
  customPorts?: unknown,
  serverHost?: string
): Promise<string | undefined> {
  const userPrompt = buildAnalysisPrompt(reportText, customPorts, serverHost);

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: userPrompt,
  });

  return response.text;
}
