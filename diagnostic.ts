// Shared, framework-agnostic helpers for the /api/analyze endpoint.
// Kept free of Express/Vercel types so it can be imported by both the local
// Express server (server.ts) and the Vercel serverless function (api/analyze.ts).

export const MAX_REPORT_LENGTH = 20000;
export const MAX_HOST_LENGTH = 255;
export const MAX_CUSTOM_PORTS = 200;

export interface AnalyzeInput {
  reportText: string;
  serverHost?: string;
  customPorts?: number[];
}

export interface ValidationResult {
  value?: AnalyzeInput;
  error?: string;
}

export function validateAnalyzeInput(body: unknown): ValidationResult {
  if (typeof body !== "object" || body === null) {
    return { error: "Invalid request body." };
  }

  const { reportText, serverHost, customPorts } = body as Record<string, unknown>;

  if (typeof reportText !== "string" || reportText.trim() === "") {
    return { error: "No report text provided to analyze." };
  }
  if (reportText.length > MAX_REPORT_LENGTH) {
    return { error: "El reporte excede el tamaño máximo permitido." };
  }

  let host: string | undefined;
  if (serverHost !== undefined) {
    if (typeof serverHost !== "string") {
      return { error: "serverHost debe ser una cadena de texto." };
    }
    if (serverHost.length > MAX_HOST_LENGTH) {
      return { error: "serverHost excede el tamaño máximo permitido." };
    }
    host = serverHost;
  }

  let ports: number[] | undefined;
  if (customPorts !== undefined) {
    if (!Array.isArray(customPorts)) {
      return { error: "customPorts debe ser un arreglo de puertos." };
    }
    if (customPorts.length > MAX_CUSTOM_PORTS) {
      return { error: "Demasiados puertos en customPorts." };
    }
    const valid = customPorts.every(
      (p) => typeof p === "number" && Number.isInteger(p) && p >= 1 && p <= 65535
    );
    if (!valid) {
      return { error: "customPorts contiene valores de puerto inválidos." };
    }
    ports = customPorts as number[];
  }

  return { value: { reportText, serverHost: host, customPorts: ports } };
}

export function buildDiagnosticPrompt({ reportText, serverHost, customPorts }: AnalyzeInput): string {
  const hostContext = serverHost ? `Servidor destino: ${serverHost}` : "";
  const portsContext =
    customPorts && customPorts.length > 0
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
