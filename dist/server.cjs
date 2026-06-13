var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_vite = require("vite");
var import_genai = require("@google/genai");
var import_dotenv = __toESM(require("dotenv"), 1);
import_dotenv.default.config();
var app = (0, import_express.default)();
var PORT = 3e3;
app.use(import_express.default.json());
var ai = new import_genai.GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build"
    }
  }
});
app.post("/api/analyze", async (req, res) => {
  try {
    const { reportText, customPorts, serverHost } = req.body;
    if (!reportText) {
      return res.status(400).json({ error: "No report text provided to analyze." });
    }
    const hostContext = serverHost ? `Servidor destino: ${serverHost}` : "";
    const portsContext = customPorts && Array.isArray(customPorts) ? `Puertos configurados y probados: ${customPorts.join(", ")}` : "";
    const userPrompt = `
      Act\xFAa como un Ingeniero Senior de Infraestructuras y Administrador de Bases de Datos experto en Windows 11.
      El usuario tiene un sistema llamado "Nacional Sistema" (com\xFAn en entornos corporativos, de facturaci\xF3n o gesti\xF3n en Latinoam\xE9rica, que suele usar Firebird, SQL Server, MySQL o Postgres) y est\xE1 experimentando problemas de conexi\xF3n con su base de datos.
      
      Ha ejecutado un script de diagn\xF3stico de red y puertos de Windows PowerShell, y ha obtenido el siguiente reporte de resultados:
      
      --- REPORTE DE RESULTADOS ---
      ${reportText}
      -----------------------------
      
      Informaci\xF3n Contextual Adicional:
      ${hostContext}
      ${portsContext}
      
      Por favor, analiza detalladamente el reporte anterior. Genera un an\xE1lisis profesional, emp\xE1tico y estructurado en espa\xF1ol argentino/neutro legible, enfocado en resolver el problema en Windows 11.
      
      Tu respuesta debe organizarse en las siguientes secciones bien delimitadas (usa Markdown cl\xE1sico para el formato):
      
      1. **Diagn\xF3stico Resumido**: Explica en lenguaje humano y comprensible qu\xE9 significa este resultado, si el servidor est\xE1 encendido (ping exitoso) y qu\xE9 puertos est\xE1n bloqueados o abiertos.
      
      2. **Acciones Correctivas Claras (Paso a Paso en Windows 11)**:
         - Si hay puertos bloqueados, proporciona la regla de Firewall de Windows Defender exacta utilizando comandos de PowerShell listos para copiar y ejecutar como Administrador.
         - Si el host no responde (ping fallido), explica c\xF3mo verificar la IP en red local, habilitar la solicitud de eco ICMP (ping) en el firewall, o comprobar que el equipo servidor est\xE9 encendido.
         - Si se suspecta que el servicio de la base de datos (e.g., Firebird 'Firebird Server', SQL Server 'MSSQLSERVER', MySQL, etc.) est\xE1 detenido, proporciona los comandos PowerShell para listar y reiniciar el servicio pertinente (ejemplo: 'Get-Service', 'Start-Service').
         
      3. **Consideraciones especiales para "Nacional Sistema"**:
         - Si es Firebird (puerto 3050): menci\xF3n sobre habilitar el servicio "Firebird Server" y permitir el puerto 3050 en firewall TCP entrante. Menciona que el archivo de base de datos (.fdb) debe tener permisos de escritura.
         - Si es SQL Server (puerto 1433): menci\xF3n sobre habilitar protocolos TCP/IP en "SQL Server Configuration Manager".
         - Si es MySQL / MariaDB (puerto 3306): menci\xF3n sobre la configuraci\xF3n de "bind-address = 0.0.0.0" en el archivo de configuraci\xF3n (my.ini) para permitir conexiones remotas.
         
      Mant\xE9n el tono profesional, tranquilizador y sumamente directo. \xA1No incluyas explicaciones de bajo nivel innecesarias o jerga rob\xF3tica!
    `;
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt
    });
    res.json({ analysis: response.text });
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    res.status(500).json({
      error: "Error interno al analizar los datos con Gemini AI.",
      details: error.message
    });
  }
});
async function setupVite() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Diagnostic Server running on http://localhost:${PORT}`);
  });
}
setupVite();
//# sourceMappingURL=server.cjs.map
