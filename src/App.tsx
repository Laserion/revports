import React, { useState, useEffect } from "react";
import { 
  Server, 
  Terminal, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Copy, 
  Check, 
  RefreshCw, 
  Download, 
  Cpu, 
  ShieldAlert, 
  HelpCircle, 
  FileCode, 
  Plus, 
  Trash2, 
  Info, 
  Database, 
  ArrowRight, 
  Sparkles,
  Layers,
  Network
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Standard popular ports configuration
interface DBPort {
  port: number;
  protocol: "TCP" | "UDP";
  description: string;
  defaultDb: string;
}

const DEFAULT_PORTS: DBPort[] = [
  { port: 3050, protocol: "TCP", description: "Puerto estándar para Firebird SQL", defaultDb: "Firebird" },
  { port: 1433, protocol: "TCP", description: "Puerto por defecto SQL Server", defaultDb: "Microsoft SQL Server" },
  { port: 3306, protocol: "TCP", description: "Puerto estándar para MySQL / MariaDB", defaultDb: "MySQL / MariaDB" },
  { port: 5432, protocol: "TCP", description: "Puerto estándar para PostgreSQL", defaultDb: "PostgreSQL" },
];

interface AnalyzeResponse {
  analysis?: unknown;
  error?: unknown;
}

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Error desconocido";

export default function App() {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<"script" | "analyze" | "fixes" | "simulator">("script");
  
  // Custom inputs
  const [serverHost, setServerHost] = useState("localhost");
  const [ports, setPorts] = useState<DBPort[]>(DEFAULT_PORTS);
  const [newPort, setNewPort] = useState("");
  const [newPortDb, setNewPortDb] = useState("Firebird");
  const [newPortDesc, setNewPortDesc] = useState("");
  
  // Copy feedback
  const [copiedScript, setCopiedScript] = useState(false);
  const [copiedCommandId, setCopiedCommandId] = useState<string | null>(null);
  const [clientActionError, setClientActionError] = useState<string | null>(null);

  // Dynamic Custom Port Firewall Generator State
  const [customFixPort, setCustomFixPort] = useState("9000");
  const [customFixProtocol, setCustomFixProtocol] = useState<"TCP" | "UDP">("TCP");
  const [customFixName, setCustomFixName] = useState("Nacional Sistema Personalizado");

  // Diagnostic inputs / Analyzer states
  const [pastedReport, setPastedReport] = useState("");
  const [isParsingReport, setIsParsingReport] = useState(false);
  const [reportParseError, setReportParseError] = useState<string | null>(null);
  const [parsedReportData, setParsedReportData] = useState<any | null>(null);

  // AI analysis state
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Connection Simulator States
  const [simServerStatus, setSimServerStatus] = useState<"on" | "off">("on");
  const [simFirewallBlocked, setSimFirewallBlocked] = useState<boolean>(true);
  const [simServiceRunning, setSimServiceRunning] = useState<boolean>(false);
  const [simNetworkType, setSimNetworkType] = useState<"local" | "remote">("local");
  const [simResult, setSimResult] = useState<{ status: "success" | "fail"; message: string } | null>(null);

  // Dynamically update new port description helper based on DB selection
  useEffect(() => {
    if (!newPortDesc) {
      if (newPortDb === "Firebird") setNewPortDesc("Puerto personalizado para base de datos Firebird");
      else if (newPortDb === "Microsoft SQL Server") setNewPortDesc("Puerto alternativo para SQL Server instance");
      else if (newPortDb === "MySQL / MariaDB") setNewPortDesc("Puerto adicional MySQL");
      else setNewPortDesc("Puerto personalizado de base de datos");
    }
  }, [newPortDb]);

  // Handle adding custom port
  const handleAddPort = () => {
    const portNum = parseInt(newPort);
    if (isNaN(portNum) || portNum <= 0 || portNum > 65535) {
      alert("Por favor introduce un número de puerto válido (1 - 65535).");
      return;
    }
    if (ports.some(p => p.port === portNum)) {
      alert("Este puerto ya de encuentra en la lista.");
      return;
    }

    const added: DBPort = {
      port: portNum,
      protocol: "TCP",
      description: newPortDesc || "Puerto personalizado",
      defaultDb: newPortDb,
    };

    setPorts([...ports, added]);
    setNewPort("");
    setNewPortDesc("");
  };

  // Handle deleting port
  const handleDeletePort = (portNum: number) => {
    setPorts(ports.filter(p => p.port !== portNum));
  };

  // Reset ports to defaults
  const handleResetPorts = () => {
    setPorts(DEFAULT_PORTS);
  };

  // Generate dynamic PowerShell script based on user configs
  const generatePowerShellScript = () => {
    const portsArrayFormatted = ports.map(p => p.port).join(", ");
    
    return `# =====================================================================
# SCRIPT DE DIAGNÓSTICO DE RED Y PUERTOS - "NACIONAL SISTEMA"
# =====================================================================
# Instrucciones:
# 1. Haz clic derecho en el botón de Inicio de Windows y selecciona 
#    "Terminal (Administrador)" o "PowerShell (Administrador)".
# 2. Copia todo este código y pégalo en la consola de PowerShell.
# 3. Presiona Enter. Al finalizar, copia el bloque de texto generado
#    con formato JSON y pégalo en la web para analizarlo.
# =====================================================================

$Server = "${serverHost}"
$Ports = @(${portsArrayFormatted})

Clear-Host
Write-Host "=========================================================" -ForegroundColor Green
Write-Host "INICIANDO AUDITORÍA DE CONEXIÓN DE BASE DE DATOS" -ForegroundColor Cyan
Write-Host "Equipo de Soporte - Nacional Sistema" -ForegroundColor DarkCyan
Write-Host "=========================================================" -ForegroundColor Green
Write-Host "Servidor Objetivo : $Server" -ForegroundColor Yellow
Write-Host "Puertos a Evaluar : $($Ports -join ', ')" -ForegroundColor Yellow
Write-Host "Hora de inicio    : $((Get-Date).ToString('HH:mm:ss'))" -ForegroundColor Yellow
Write-Host "---------------------------------------------------------"

# 1. Comprobación de Ping (ICMP)
Write-Host "Probando Ping (Eco ICMP)..." -NoNewline
$diagnosticErrors = @()
try {
    $pingResult = Test-Connection -ComputerName $Server -Count 2 -Quiet -ErrorAction Stop
    $pingStatus = if ($pingResult) { "Exitoso" } else { "Fallido (No responde)" }
    if ($pingResult) {
        Write-Host " [OK] El equipo responde." -ForegroundColor Green
    } else {
        Write-Host " [FALLIDO] El equipo no responde (o bloquea ping)." -ForegroundColor Red
    }
} catch {
    $pingResult = $false
    $pingStatus = "Error durante la comprobación"
    $diagnosticErrors += [PSCustomObject]@{
        Stage = "Ping"
        Message = $_.Exception.Message
    }
    Write-Host " [ERROR: $($_.Exception.Message)]" -ForegroundColor Red
}

# 2. Comprobación Socket TCP para cada puerto
$portResults = @()
foreach ($port in $Ports) {
    Write-Host "Probando puerto TCP $port..." -NoNewline
    $tcpClient = New-Object System.Net.Sockets.TcpClient
    $connectionTask = $null
    try {
        $connectionTask = $tcpClient.BeginConnect($Server, $port, $null, $null)
        $waitResult = $connectionTask.AsyncWaitHandle.WaitOne(1500, $false) # 1.5 Segundos Timeout
        
        if ($waitResult) {
            $tcpClient.EndConnect($connectionTask)
            Write-Host " [ABIERTO / DISPONIBLE]" -ForegroundColor Green
            $portResults += [PSCustomObject]@{
                Port = $port
                Status = "Abierto"
                Detail = "Conexión TCP establecida satisfactoriamente."
                IsSuccessful = $true
            }
        } else {
            Write-Host " [CERRADO / RECHAZADO]" -ForegroundColor Red
            $portResults += [PSCustomObject]@{
                Port = $port
                Status = "Cerrado / Bloqueado"
                Detail = "Timeout o rechazo del puerto de base de datos."
                IsSuccessful = $false
            }
        }
    } catch {
        Write-Host " [ERROR]" -ForegroundColor Red
        $portResults += [PSCustomObject]@{
            Port = $port
            Status = "Error"
            Detail = $_.Exception.Message
            IsSuccessful = $false
        }
    } finally {
        if ($tcpClient) { $tcpClient.Close() }
    }
}

# 3. Comprobar configuraciones locales del Firewall de Windows
Write-Host "Analizando perfiles de Firewall local..." -NoNewline
try {
    $firewallProfiles = Get-NetFirewallProfile -ErrorAction Stop | Select-Object Name, Enabled
    Write-Host " [OK]" -ForegroundColor Green
} catch {
    Write-Host " [SIN ACCESO ADMINISTRADOR]" -ForegroundColor Yellow
    $firewallProfiles = @()
    $diagnosticErrors += [PSCustomObject]@{
        Stage = "FirewallProfiles"
        Message = $_.Exception.Message
    }
}

# 4. Checkear procesos o servicios de Base de Datos conocidos instalados localmente
Write-Host "Buscando servicios de base de datos locales activos..." -NoNewline
try {
    $matchedServices = Get-Service -ErrorAction Stop | Where-Object {
        $_.Name -like "*firebird*" -or 
        $_.Name -like "*mssql*" -or 
        $_.Name -like "*mysql*" -or 
        $_.Name -like "*postgres*" -or 
        $_.DisplayName -like "*firebird*" -or 
        $_.DisplayName -like "*mssql*" -or 
        $_.DisplayName -like "*mysql*" -or 
        $_.DisplayName -like "*postgres*"
    } | Select-Object Name, DisplayName, Status
    Write-Host " [OK] ($($matchedServices.Count) encontrados)" -ForegroundColor Green
} catch {
    Write-Host " [ERROR / PERMISOS]" -ForegroundColor Yellow
    $matchedServices = @()
    $diagnosticErrors += [PSCustomObject]@{
        Stage = "DatabaseServices"
        Message = $_.Exception.Message
    }
}

$osVersion = "No disponible"
try {
    $osVersion = (Get-CimInstance Win32_OperatingSystem -ErrorAction Stop).Caption
} catch {
    $diagnosticErrors += [PSCustomObject]@{
        Stage = "OperatingSystem"
        Message = $_.Exception.Message
    }
}

# 5. Generación del reporte structurado en formato legible JSON
$report = [PSCustomObject]@{
    ServerHost = $Server
    PingExitoso = $pingResult
    PingStatusText = $pingStatus
    Timestamp = (Get-Date).ToString("yyyy-MM-dd HH:mm:ss")
    LocalTime = (Get-Date).ToString()
    PortsTested = $portResults
    FirewallProfiles = $firewallProfiles
    LocalDatabaseServices = $matchedServices
    DiagnosticErrors = $diagnosticErrors
    NacionalSistemaContext = @{
        AppVersion = "Windows 11 Client Connection Auditor"
        LocalMachineName = $env:COMPUTERNAME
        OsVersion = $osVersion
    }
}

Write-Host "---------------------------------------------------------"
Write-Host "PROCESO FINALIZADO CON ÉXITO." -ForegroundColor Green
Write-Host "COPIA TODO EL BLOQUE JSON QUE SE ENCUENTRA DESPUÉS DE ESTA LÍNEA" -ForegroundColor Yellow
Write-Host "Y PEGALO EN EL SITIO WEB DE DIAGNÓSTICO EN TU PANTALLA." -ForegroundColor Yellow
Write-Host "=========================================================" -ForegroundColor Green
Write-Output ""
Write-Output "--- INICIO DE REPORTE ---"
Write-Output ($report | ConvertTo-Json -Depth 5)
Write-Output "--- FIN DE REPORTE ---"
`;
  };

  // Copy helper
  const handleCopyText = async (text: string, isScript = false, commandId: string | null = null) => {
    setClientActionError(null);

    try {
      await navigator.clipboard.writeText(text);
      if (isScript) {
        setCopiedScript(true);
        setTimeout(() => setCopiedScript(false), 2000);
      } else if (commandId) {
        setCopiedCommandId(commandId);
        setTimeout(() => setCopiedCommandId(null), 1500);
      }
    } catch (error: unknown) {
      console.error("Failed to copy text to the clipboard:", error);
      setClientActionError(`No se pudo copiar el texto: ${getErrorMessage(error)}`);
    }
  };

  // Download .ps1 file
  const handleDownloadScript = () => {
    const element = document.createElement("a");
    let objectUrl: string | null = null;
    setClientActionError(null);

    try {
      const file = new Blob([generatePowerShellScript()], { type: "text/plain;charset=utf-8" });
      objectUrl = URL.createObjectURL(file);
      element.href = objectUrl;
      element.download = `Diagnóstico_Conexión_${serverHost}.ps1`;
      document.body.appendChild(element);
      element.click();
    } catch (error: unknown) {
      console.error("Failed to download the PowerShell script:", error);
      setClientActionError(`No se pudo descargar el script: ${getErrorMessage(error)}`);
    } finally {
      element.remove();
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    }
  };

  // Parse pasted reports (supports extracting JSON out of terminal logs or raw JSON text)
  const handleParseReport = () => {
    if (!pastedReport.trim()) {
      setReportParseError("Por favor, introduce el reporte generado por el script de PowerShell.");
      return;
    }

    setIsParsingReport(true);
    setReportParseError(null);
    setParsedReportData(null);
    setAiAnalysis(null);

    setTimeout(() => {
      try {
        let cleanJsonText = pastedReport.trim();
        
        // Extract JSON if it contains PowerShell logs (looking for --- INICIO DE REPORTE --- and --- FIN DE REPORTE ---)
        const startToken = "--- INICIO DE REPORTE ---";
        const endToken = "--- FIN DE REPORTE ---";
        
        if (cleanJsonText.includes(startToken) && cleanJsonText.includes(endToken)) {
          const startIdx = cleanJsonText.indexOf(startToken) + startToken.length;
          const endIdx = cleanJsonText.indexOf(endToken);
          cleanJsonText = cleanJsonText.substring(startIdx, endIdx).trim();
        } else if (cleanJsonText.includes("{") && cleanJsonText.includes("}")) {
          // If no tokens but brackets are there, try to extract whatever has curly braces
          const startIdx = cleanJsonText.indexOf("{");
          const endIdx = cleanJsonText.lastIndexOf("}") + 1;
          cleanJsonText = cleanJsonText.substring(startIdx, endIdx).trim();
        }

        const data = JSON.parse(cleanJsonText);
        setParsedReportData(data);
      } catch (error: unknown) {
        console.error("Failed to parse the diagnostic report:", error);
        setReportParseError(
          "No se pudo descifrar un formato JSON válido en el texto provisto. Asegúrate de copiar el reporte completo incluyendo las llaves { } y pegarlo aquí."
        );
      } finally {
        setIsParsingReport(false);
      }
    }, 600);
  };

  // Run Gemini AI analysis
  const handleRunAiAnalysis = async () => {
    if (!parsedReportData && !pastedReport) return;
    
    setIsAiLoading(true);
    setAiError(null);
    setAiAnalysis(null);

    try {
      const payload = {
        reportText: parsedReportData ? JSON.stringify(parsedReportData, null, 2) : pastedReport,
        customPorts: ports.map(p => p.port),
        serverHost: serverHost
      };

      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      let data: AnalyzeResponse;
      try {
        data = await res.json() as AnalyzeResponse;
      } catch (error: unknown) {
        console.error("Failed to decode the analysis response:", error);
        throw new Error(
          res.ok
            ? "El servidor devolvió una respuesta inválida."
            : `El servidor de diagnóstico respondió con HTTP ${res.status}.`
        );
      }

      if (!res.ok) {
        if (typeof data.error === "string" && data.error.trim()) {
          throw new Error(data.error);
        }
        throw new Error(`El servidor de diagnóstico respondió con HTTP ${res.status}.`);
      }

      if (typeof data.error === "string" && data.error.trim()) {
        throw new Error(data.error);
      }

      if (typeof data.analysis !== "string" || !data.analysis.trim()) {
        throw new Error("El servidor no devolvió un análisis válido.");
      }

      setAiAnalysis(data.analysis);
    } catch (error: unknown) {
      console.error("Failed to run the remote Gemini analysis:", error);
      setAiError(getErrorMessage(error) || "Error al realizar el análisis remoto con Gemini AI");
    } finally {
      setIsAiLoading(false);
    }
  };

  // Run Connection Simulator Check
  const runSimulatorTest = () => {
    setSimResult(null);
    setTimeout(() => {
      if (simServerStatus === "off") {
        setSimResult({
          status: "fail",
          message: "🚫 Error de Conexión: El servidor objetivo de Nacional Sistema está apagado o es inexistente en la red local. No hay respuesta a nivel de hardware (Eco ICMP fallido). Asegúrate de que la PC Servidor esté encendida y conectada a la misma subred física/Wi-Fi."
        });
        return;
      }

      if (simFirewallBlocked) {
        setSimResult({
          status: "fail",
          message: "🛡️ Error de Puerto Bloqueado: ¡El Firewall de Windows Defender en el servidor o cliente está rechazando deliberadamente la conexión! El host responde al ping, pero bloquea activamente los puertos seleccionados (TCP 3050/1433/etc). Debes agregar una Regla de Entrada Excepcional para habilitar la base de datos."
        });
        return;
      }

      if (!simServiceRunning) {
        setSimResult({
          status: "fail",
          message: "⚙️ Error de Servicio: El puerto responde pero el motor de la base de datos (e.g. Firebird SQL Server / MSSQL) está DETENIDO en el servidor. El cliente no puede realizar transacciones porque ningún proceso está escuchando. Inicia el servicio localmente como Administrador."
        });
        return;
      }

      setSimResult({
        status: "success",
        message: "✅ ¡Éxito de Diagnóstico! Todos los semáforos están en verde. La red local es veloz, los puertos del motor de base de datos de Nacional Sistema están completamente abiertos, y el servicio motor TCP está respondiendo. Tu sistema debería conectarse sin problemas."
      });
    }, 500);
  };

  // Pre-load simulator on mount
  useEffect(() => {
    runSimulatorTest();
  }, [simServerStatus, simFirewallBlocked, simServiceRunning, simNetworkType]);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans" id="diagnostics-app-root">
      
      {/* Dynamic Header */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-50 px-4 py-4 sm:px-8 flex flex-col sm:flex-row justify-between items-center gap-4" id="header-main">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-600/20 text-blue-400 rounded-xl border border-blue-500/30" id="header-logo-container">
            <Database className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-white flex items-center flex-wrap gap-2">
              Nacional Sistema 
              <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-mono font-medium">Asistente de Red</span>
              <span className="text-xs bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded-full font-mono font-semibold" title="Versión actual certificada">v1.2.0</span>
            </h1>
            <p className="text-xs text-slate-400">Auditoría Interactiva & Diagnóstico de Base de Datos para Windows 11</p>
          </div>
        </div>

        {/* Global info pill */}
        <div className="flex items-center gap-2.5 bg-slate-800/80 px-4 py-2 rounded-full border border-slate-700/60 text-xs">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></div>
          <span className="text-slate-300 font-medium">Servicio Inteligente de Diagnóstico Activo</span>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-8">
        
        {/* Intro Alert Box */}
        <div className="bg-gradient-to-r from-blue-950/40 via-indigo-950/30 to-slate-900 border border-indigo-500/20 rounded-2xl p-4 sm:p-6 flex flex-col md:flex-row gap-5 items-start">
          <div className="p-3 bg-indigo-500/10 rounded-xl border border-indigo-500/20 text-indigo-400">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div className="flex-1 space-y-2">
            <h3 className="font-semibold text-white leading-snug">¿Fallas de Conexión en Windows 11 con Nacional Sistema?</h3>
            <p className="text-sm text-slate-300 leading-relaxed max-w-4xl">
              Nacional Sistema requiere una conexión constante con su base de datos local o remota (generalmente soportada por motores como <strong className="text-blue-300">Firebird (3050)</strong> o <strong className="text-emerald-300">SQL Server (1433)</strong>). Los antivirus o las actualizaciones de seguridad de Windows 11 suelen cerrar estos puertos de conexión o bloquear la IP.
            </p>
            <div className="text-xs text-slate-400 flex flex-wrap gap-x-4 gap-y-1 pt-1 font-mono">
              <span>🔌 Servidor Objetivo: <strong className="text-slate-200">{serverHost}</strong></span>
              <span>🏷️ Puertos en Monitoreo: <strong className="text-slate-200">{ports.map(p => p.port).join(", ")}</strong></span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-slate-950/40 p-1 rounded-xl border border-slate-800 flex flex-wrap gap-1">
          <button
            id="tab-btn-script"
            onClick={() => { setActiveTab("script"); }}
            className={`flex-1 min-w-[130px] font-medium text-xs sm:text-sm py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === "script" 
                ? "bg-blue-600 text-white shadow-lg shadow-blue-500/15" 
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
            }`}
          >
            <Terminal className="w-4 h-4" />
            1. Generar Código
          </button>
          
          <button
            id="tab-btn-analyze"
            onClick={() => { setActiveTab("analyze"); }}
            className={`flex-1 min-w-[130px] font-medium text-xs sm:text-sm py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === "analyze" 
                ? "bg-blue-600 text-white shadow-lg shadow-blue-500/15" 
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
            }`}
          >
            <Cpu className="w-4 h-4" />
            2. Analizar Resultados
          </button>

          <button
            id="tab-btn-fixes"
            onClick={() => { setActiveTab("fixes"); }}
            className={`flex-1 min-w-[130px] font-medium text-xs sm:text-sm py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === "fixes" 
                ? "bg-blue-600 text-white shadow-lg shadow-blue-500/15" 
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            3. Soluciones Directas
          </button>

          <button
            id="tab-btn-simulator"
            onClick={() => { setActiveTab("simulator"); }}
            className={`flex-1 min-w-[130px] font-medium text-xs sm:text-sm py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === "simulator" 
                ? "bg-blue-600 text-white shadow-lg shadow-blue-500/15" 
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
            }`}
          >
            <Network className="w-4 h-4" />
            4. Simulador Interactivo
          </button>
        </div>

        {clientActionError && (
          <div role="alert" className="p-4 bg-red-950/40 border border-red-500/30 text-red-300 text-xs rounded-xl flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            <span>{clientActionError}</span>
          </div>
        )}

        {/* Tab Contents */}
        <div className="flex-1">
          <AnimatePresence mode="wait">
            
            {/* TAB 1: SCRIPT GENERATOR */}
            {activeTab === "script" && (
              <motion.div
                key="tab-script"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8"
              >
                {/* Left Side: Setup Panel */}
                <div className="lg:col-span-5 flex flex-col gap-6">
                  
                  {/* Host IP Config */}
                  <div className="bg-slate-950/30 border border-slate-800 rounded-xl p-5 space-y-4">
                    <h3 className="font-semibold text-white text-sm flex items-center gap-2">
                      <Server className="w-4 h-4 text-blue-400" />
                      Servidor de Nacional Sistema
                    </h3>
                    <p className="text-xs text-slate-400">
                      Introduce el nombre de host, la IP en red local, o mantén <code>localhost</code> si la base de datos se almacena en esta misma máquina.
                    </p>
                    
                    <div className="space-y-1.5">
                      <label id="lbl-srv-host" className="text-xs text-slate-300 font-medium font-mono">IP / NOMBRE DEL SERVIDOR</label>
                      <input
                        id="input-srv-host"
                        type="text"
                        value={serverHost}
                        onChange={(e) => setServerHost(e.target.value)}
                        placeholder="ej. 192.168.1.15 o localhost"
                        className="w-full bg-slate-900 border border-slate-700/60 rounded-lg px-3 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-mono"
                      />
                    </div>
                  </div>

                  {/* Ports Config */}
                  <div className="bg-slate-950/30 border border-slate-800 rounded-xl p-5 space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="font-semibold text-white text-sm flex items-center gap-2">
                        <Terminal className="w-4 h-4 text-emerald-400" />
                        Puertos a Investigar
                      </h3>
                      <button
                        id="btn-reset-ports"
                        onClick={handleResetPorts}
                        className="text-xs text-blue-400 hover:text-blue-300 transition-colors uppercase font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" /> Reajustar
                      </button>
                    </div>
                    
                    <p className="text-xs text-slate-400">
                      Nacional Sistema suele usar puertos TCP específicos para conectarse a la Base de Datos. Puedes cambiar, eliminar o agregar los puertos dinámicamente según tus propios propósitos:
                    </p>

                    {/* Port additions list */}
                    <div className="space-y-2 max-h-[220px] overflow-y-auto pr-2 custom-scrollbar">
                      {ports.map((p) => (
                        <div key={p.port} className="flex justify-between items-center bg-slate-900/60 px-3 py-2.5 rounded-lg border border-slate-800 text-xs">
                          <div className="flex flex-col">
                            <span className="font-mono font-bold text-white text-sm flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                              {p.port} <span className="text-[10px] text-indigo-400 font-mono bg-indigo-950 px-1.5 py-0.5 rounded uppercase">{p.protocol}</span>
                            </span>
                            <span className="text-slate-400 text-[11px] font-mono mt-0.5">{p.defaultDb} - {p.description}</span>
                          </div>
                          <button
                            id={`del-port-btn-${p.port}`}
                            onClick={() => handleDeletePort(p.port)}
                            className="p-1 px-2 border border-red-500/20 bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white rounded-md transition-all cursor-pointer"
                            title="Eliminar puerto"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* Add Custom Port Input Controls */}
                    <div className="border-t border-slate-800/80 pt-4 space-y-3">
                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <label id="lbl-add-port" className="text-[10px] text-slate-400 font-mono">NÚMERO DE PUERTO</label>
                          <input
                            id="input-add-port"
                            type="number"
                            value={newPort}
                            onChange={(e) => setNewPort(e.target.value)}
                            placeholder="ej. 3051"
                            className="w-full bg-slate-900 border border-slate-700/60 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-slate-500 font-mono focus:outline-none focus:border-blue-500"
                          />
                        </div>
                        <div className="space-y-1">
                          <label id="lbl-add-engine" className="text-[10px] text-slate-400 font-mono">MOTOR / BD</label>
                          <select
                            id="select-add-engine"
                            value={newPortDb}
                            onChange={(e) => setNewPortDb(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700/60 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500 font-mono"
                          >
                            <option value="Firebird">Firebird (.FDB)</option>
                            <option value="Microsoft SQL Server">SQL Server (MSSQL)</option>
                            <option value="MySQL / MariaDB">MySQL / MariaDB</option>
                            <option value="PostgreSQL">PostgreSQL</option>
                            <option value="Otro">Otro puerto / Personalizado</option>
                          </select>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label id="lbl-add-desc" className="text-[10px] text-slate-400 font-mono">DESCRIPCIÓN BREVE</label>
                        <input
                          id="input-add-desc"
                          type="text"
                          value={newPortDesc}
                          onChange={(e) => setNewPortDesc(e.target.value)}
                          placeholder="ej. Puerto secundario para cliente 2"
                          className="w-full bg-slate-900 border border-slate-700/60 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                        />
                      </div>

                      <button
                        id="btn-add-port"
                        onClick={handleAddPort}
                        className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Agregar Puerto de Verificación
                      </button>
                    </div>
                  </div>

                </div>

                {/* Right Side: PowerShell code compiler visualizer */}
                <div className="lg:col-span-7 flex flex-col gap-4">
                  
                  <div className="bg-slate-950/40 border border-slate-800 rounded-2xl p-5 flex flex-col flex-1 gap-4">
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b border-slate-800/80 pb-4">
                      <div>
                        <h3 className="font-semibold text-white text-base flex items-center gap-2">
                          <FileCode className="w-5 h-5 text-yellow-400" />
                          Script PowerShell Generado (Windows 11)
                        </h3>
                        <p className="text-xs text-slate-400">Totalmente actualizado con tus configuraciones de red y puertos</p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          id="btn-copy-script"
                          onClick={() => handleCopyText(generatePowerShellScript(), true)}
                          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer border border-slate-700/50"
                        >
                          {copiedScript ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              ¡Copiado!
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              Copiar Código
                            </>
                          )}
                        </button>
                        
                        <button
                          id="btn-download-script"
                          onClick={handleDownloadScript}
                          className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Descargar .ps1
                        </button>
                      </div>
                    </div>

                    {/* Code screen viewport */}
                    <div className="bg-slate-950 rounded-xl border border-slate-800/60 p-4 font-mono text-[11px] sm:text-xs text-slate-300 overflow-x-auto max-h-[380px] overflow-y-auto custom-scrollbar relative">
                      <div className="absolute top-2 right-2 px-1.5 py-0.5 bg-slate-900 border border-slate-800 rounded text-[9px] text-slate-400 uppercase tracking-widest font-mono">
                        PowerShell
                      </div>
                      <pre className="whitespace-pre">{generatePowerShellScript()}</pre>
                    </div>

                    {/* Informative block on how to execute */}
                    <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-2.5">
                      <span className="text-xs font-semibold text-slate-200 block uppercase tracking-wider">¿Cómo ejecuto esto en mi PC con Windows 11?</span>
                      <ol className="text-xs text-slate-300 space-y-1.5 list-decimal list-inside pl-1 leading-relaxed">
                        <li>
                          Haz clic derecho en tu botón de Inicio de Windows y pulsa en <strong className="text-slate-100">"Terminal (Administrador)"</strong> o busca "PowerShell" y ábrelo como Administrador.
                        </li>
                        <li>
                          Una vez abierta la terminal azul o negra, copia el código de arriba con el botón <strong className="text-slate-100">"Copiar Código"</strong>.
                        </li>
                        <li>
                          Haz un clic derecho en la ventana de PowerShell (esto pegará el código automáticamente) y presiona <strong className="text-slate-100">Enter</strong> para ejecutar.
                        </li>
                        <li>
                          El script probará automáticamente la red y cada puerto. Al finalizar, te mostrará un texto estructurado. <strong className="text-blue-300">¡Copia ese reporte de texto y pégalo en la pestaña "2. Analizar Reporte"!</strong>
                        </li>
                      </ol>
                    </div>
                  </div>
                </div>

              </motion.div>
            )}

            {/* TAB 2: ANALYZER & REPORT PROCESSOR */}
            {activeTab === "analyze" && (
              <motion.div
                key="tab-analyze"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="space-y-8"
              >
                {/* Upper Pasting Console Card */}
                <div className="bg-slate-950/40 border border-slate-800 rounded-2xl p-6 space-y-5">
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                    <div>
                      <h3 className="font-semibold text-white text-base flex items-center gap-2">
                        <Cpu className="w-5 h-5 text-blue-400" />
                        Consola de Entrada del Diagnóstico de Red
                      </h3>
                      <p className="text-xs text-slate-400">Pega los resultados JSON generados por el script de PowerShell para visualizarlos e investigarlos con IA</p>
                    </div>

                    {parsedReportData && (
                      <button
                        id="btn-re-parse"
                        onClick={() => {
                          setParsedReportData(null);
                          setPastedReport("");
                          setAiAnalysis(null);
                        }}
                        className="text-xs text-red-400 hover:text-red-300 font-semibold border border-red-500/20 bg-red-500/10 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                      >
                        Limpiar Reporte
                      </button>
                    )}
                  </div>

                  {!parsedReportData ? (
                    <div className="space-y-4">
                      <textarea
                        id="textarea-pasted-report"
                        rows={8}
                        value={pastedReport}
                        onChange={(e) => setPastedReport(e.target.value)}
                        placeholder='Pega los resultados completos aquí... ej. 
--- INICIO DE REPORTE ---
{
  "ServerHost": "localhost",
  "PingExitoso": true,
  "PortsTested": [
    {
      "Port": 3050,
      "Status": "Abierto",
      ...
    }
  ]
}'
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 font-mono text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-all focus:ring-1 focus:ring-blue-500"
                      />

                      <div className="flex flex-col sm:flex-row gap-3">
                        <button
                          id="submit-parse-report"
                          onClick={handleParseReport}
                          disabled={isParsingReport || !pastedReport.trim()}
                          className="flex-1 py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-semibold text-sm rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
                        >
                          {isParsingReport ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" /> Procesando Reporte...
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="w-4 h-4" /> Descodificar Diagnóstico Locales
                            </>
                          )}
                        </button>
                        
                        <button
                          id="btn-direct-ai-pasted"
                          onClick={() => {
                            handleParseReport();
                            // Timeout to let parse compile
                            setTimeout(() => {
                              handleRunAiAnalysis();
                            }, 100);
                          }}
                          disabled={!pastedReport.trim() || isParsingReport}
                          className="py-3 px-5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-40 text-white font-semibold text-sm rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
                        >
                          <Sparkles className="w-4 h-4" /> Analizar con Gemini AI Directo
                        </button>
                      </div>

                      {reportParseError && (
                        <div className="p-4 bg-red-950/30 border border-red-500/20 text-red-400 rounded-xl text-xs flex items-start gap-2.5">
                          <XCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                          <div>
                            <span className="font-semibold">Error al interpretar datos:</span> {reportParseError}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    // Parsed reports presentation visualization
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                      
                      {/* Host Availability Pill */}
                      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center gap-4">
                        <div className={`p-3 rounded-lg ${parsedReportData.PingExitoso ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-red-500/10 text-red-400 border border-red-500/20"}`}>
                          <Server className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 uppercase font-mono tracking-wider">Estado de Host ({parsedReportData.ServerHost})</span>
                          <span className="text-white text-sm font-semibold block mt-0.5">
                            {parsedReportData.PingExitoso ? "Conectado (Ping exitoso)" : "Inalcanzable (Ping fallido)"}
                          </span>
                        </div>
                      </div>

                      {/* Ports summary indicator */}
                      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center gap-4">
                        <div className="p-3 bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 rounded-lg">
                          <Terminal className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 uppercase font-mono tracking-wider">Puertos Analizados</span>
                          <span className="text-white text-sm font-semibold block mt-0.5">
                            {Array.isArray(parsedReportData.PortsTested) ? parsedReportData.PortsTested.length : 0} puertos registrados
                          </span>
                        </div>
                      </div>

                      {/* Local Machine OS details details */}
                      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center gap-4">
                        <div className="p-3 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-lg">
                          <Cpu className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 uppercase font-mono tracking-wider">Equipo Cliente Diagnóstico</span>
                          <span className="text-white text-xs truncate font-semibold block mt-1 max-w-[210px]" title={parsedReportData.NacionalSistemaContext?.LocalMachineName || "Windows PC"}>
                            {parsedReportData.NacionalSistemaContext?.LocalMachineName || "Windows"}: {parsedReportData.NacionalSistemaContext?.OsVersion?.replace("Microsoft", "") || "Win 11"}
                          </span>
                        </div>
                      </div>

                    </div>
                  )}
                </div>

                {/* Main Results Table (if decoded successfully) */}
                {parsedReportData && (
                  <div className="space-y-6">
                    <div className="bg-slate-950/40 border border-slate-800 rounded-2xl p-6 space-y-4">
                      <h4 className="font-semibold text-white text-sm uppercase tracking-wider font-mono">Tabla detallada de conectividad de puertos del Servidor</h4>
                      
                      <div className="overflow-x-auto rounded-xl border border-slate-800">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-slate-900 text-[10px] font-mono tracking-wider uppercase text-slate-400 border-b border-slate-800">
                              <th className="py-2.5 px-4 font-normal">Puerto</th>
                              <th className="py-2.5 px-4 font-normal">Base Datos Asociada</th>
                              <th className="py-2.5 px-4 font-normal">Estado</th>
                              <th className="py-2.5 px-4 font-normal">Diagnóstico Técnico</th>
                            </tr>
                          </thead>
                          <tbody className="text-xs divide-y divide-slate-800/60 font-mono">
                            {Array.isArray(parsedReportData.PortsTested) && parsedReportData.PortsTested.map((p: any) => {
                              // Guess associated engine based on port
                              let engine = "Desconocido";
                              if (p.Port === 3050) engine = "Firebird SQL";
                              else if (p.Port === 1433) engine = "Microsoft SQL Server";
                              else if (p.Port === 3306) engine = "MySQL / MariaDB";
                              else if (p.Port === 5432) engine = "PostgreSQL";

                              const isOpen = p.Status === "Abierto" || p.IsSuccessful === true;

                              return (
                                <tr key={p.Port} className="hover:bg-slate-900/30">
                                  <td className="py-3 px-4 font-bold text-white text-sm">{p.Port}</td>
                                  <td className="py-3 px-4 text-slate-300">{engine}</td>
                                  <td className="py-3 px-4">
                                    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                      isOpen 
                                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                                        : "bg-red-500/10 text-red-400 border border-red-500/20"
                                    }`}>
                                      {isOpen ? "Abierto" : "Bloqueado"}
                                    </span>
                                  </td>
                                  <td className="py-3 px-4 text-slate-400 font-sans">{p.Detail || "No hay información adicional."}</td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>

                      {/* Database services discovered block */}
                      {Array.isArray(parsedReportData.LocalDatabaseServices) && parsedReportData.LocalDatabaseServices.length > 0 && (
                        <div className="pt-4 border-t border-slate-800/80 space-y-3">
                          <h5 className="text-white text-xs font-semibold uppercase font-mono tracking-widest text-slate-300">Motores de base de datos locales detectados en la máquina cliente:</h5>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {parsedReportData.LocalDatabaseServices.map((srv: any, index: number) => (
                              <div key={index} className="flex justify-between items-center bg-slate-900/80 border border-slate-800 p-2.5 rounded-lg text-xs font-mono">
                                <div className="flex flex-col">
                                  <span className="text-slate-200 font-bold max-w-[200px] truncate" title={srv.DisplayName}>{srv.DisplayName}</span>
                                  <span className="text-[10px] text-slate-400">Servicio: {srv.Name}</span>
                                </div>
                                <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${srv.Status === 'Running' || srv.Status === 4 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20'}`}>
                                  {srv.Status === 'Running' || srv.Status === 4 ? 'Ejecutándose' : 'Detenido/Inactivo'}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Gemini AI Action Analyzer box */}
                    <div className="bg-gradient-to-br from-indigo-950/40 via-blue-950/30 to-slate-950 border border-indigo-500/30 rounded-2xl p-6 space-y-6">
                      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                        <div className="space-y-1">
                          <h4 className="font-bold text-white text-base flex items-center gap-2">
                            <Sparkles className="w-5 h-5 text-indigo-400" />
                            Análisis Inteligente por Diagnóstico Gemini AI
                          </h4>
                          <p className="text-xs text-slate-300">Interpreta los puertos bloqueados y genera las reglas del FireWall de Windows Defender exactas en base a tus resultados</p>
                        </div>

                        {!aiAnalysis && (
                          <button
                            id="btn-run-ai-analysis"
                            onClick={handleRunAiAnalysis}
                            disabled={isAiLoading}
                            className="px-5 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white font-semibold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center gap-1.5 shadow-md shadow-indigo-500/10 cursor-pointer self-start sm:self-center"
                          >
                            {isAiLoading ? (
                              <>
                                <RefreshCw className="w-4 h-4 animate-spin" /> Procesando...
                              </>
                            ) : (
                              <>
                                <Sparkles className="w-4 h-4 text-yellow-300" /> Analizar con IA
                              </>
                            )}
                          </button>
                        )}
                      </div>

                      {aiError && (
                        <div className="p-4 bg-red-950/40 border border-red-500/30 text-red-300 text-xs rounded-xl flex items-center gap-2.5">
                          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                          <span><strong>Atención:</strong> {aiError}</span>
                        </div>
                      )}

                      {isAiLoading && (
                        <div className="py-8 flex flex-col items-center justify-center gap-3">
                          <div className="w-10 h-10 border-4 border-slate-800 border-t-indigo-500 rounded-full animate-spin"></div>
                          <span className="text-xs text-indigo-300 font-mono animate-pulse">Gemini AI está elaborando tu guía de paso-a-paso...</span>
                        </div>
                      )}

                      {/* Displaying AI Report markdown content nicely styled */}
                      {aiAnalysis && (
                        <motion.div 
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="bg-slate-950/80 border border-slate-800 rounded-xl p-5 space-y-4 text-sm text-slate-300 leading-relaxed font-sans"
                        >
                          <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            <span className="text-xs font-mono text-emerald-400 font-bold uppercase tracking-widest">Auditoría de Red e Instructivo de Solución</span>
                          </div>

                          <div className="prose prose-invert prose-xs max-w-none text-slate-300 space-y-4">
                            {aiAnalysis.split("\n").map((line, idx) => {
                              // Highlight markdown lines beautifully without rendering external libraries for simplicity
                              if (line.startsWith("### ")) {
                                return <h4 key={idx} className="text-sm font-bold text-white uppercase tracking-wider pt-2 border-b border-slate-800/50 pb-1 font-mono">{line.replace("### ", "")}</h4>;
                              }
                              if (line.startsWith("## ")) {
                                return <h3 key={idx} className="text-base font-bold text-slate-100 uppercase tracking-widest pt-4 text-indigo-300 flex items-center gap-1.5">{line.replace("## ", "")}</h3>;
                              }
                              if (line.startsWith("# ")) {
                                return <h2 key={idx} className="text-lg font-extrabold text-white tracking-tight border-b-2 border-indigo-500/20 pb-1.5">{line.replace("# ", "")}</h2>;
                              }
                              if (line.startsWith("- ") || line.startsWith("* ")) {
                                return <li key={idx} className="ml-4 list-disc text-slate-300 my-1">{line.replace(/^-\s|^\*\s/, "")}</li>;
                              }
                              if (line.trim().startsWith("`") || line.includes("`")) {
                                // Simple inline code style wrapper or block
                                if (line.trim().startsWith("```")) return null; // strip boundaries
                                return (
                                  <p key={idx} className="font-mono text-xs bg-slate-900 border border-slate-800 p-2.5 rounded-lg text-slate-200 my-1 font-mono overflow-x-auto whitespace-pre">
                                    {line.replace(/`/g, "")}
                                  </p>
                                );
                              }
                              return <p key={idx} className="my-1.5 text-slate-300 whitespace-pre-wrap">{line}</p>;
                            })}
                          </div>
                        </motion.div>
                      )}
                    </div>

                  </div>
                )}
              </motion.div>
            )}

            {/* TAB 3: SOLUTIONS DIRECT CMD FOR WINDOWS */}
            {activeTab === "fixes" && (
              <motion.div
                key="tab-fixes"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="space-y-6"
              >
                <div className="bg-slate-950/40 border border-slate-800 rounded-2xl p-5 space-y-4">
                  <h3 className="font-semibold text-white text-base flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    Comandos Rápidos de Consola Windows 11
                  </h3>
                  <p className="text-xs text-slate-400">
                    Copia y ejecuta estos comandos en tu consola PowerShell de Windows como Administrador (en la PC Servidor o en la máquina local) para solucionar anomalías de Firewall o iniciar servicios rápidamente.
                  </p>
                </div>

                {/* Dynamic Custom Port Firewall Rule Generator */}
                <div className="bg-slate-950/30 border border-slate-800 rounded-2xl p-6 space-y-5">
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 border-b border-slate-800/60 pb-4">
                    <div>
                      <h4 className="font-semibold text-white text-base flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-yellow-400" />
                        Generador de Comando para Puerto Personalizado (ej. 9000, 3306, etc.)
                      </h4>
                      <p className="text-xs text-slate-400 mt-1">
                        Escribe el puerto y el protocolo que necesitas abrir en el Firewall de Windows Defender para generar el comando exacto al instante.
                      </p>
                    </div>
                  </div>

                  {/* Port Suggestions from Dynamic list in Tab 1 */}
                  {ports.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="text-slate-400 font-mono">Puertos configurados actualmente:</span>
                      {ports.map((pt) => (
                        <button
                          key={pt.port}
                          onClick={() => {
                            setCustomFixPort(pt.port.toString());
                            setCustomFixProtocol(pt.protocol);
                            setCustomFixName(`Nacional Sistema Puerto ${pt.port}`);
                          }}
                          className={`px-2.5 py-1 rounded-md border font-mono transition-all cursor-pointer ${
                            customFixPort === pt.port.toString()
                              ? "bg-blue-600/20 border-blue-500 text-blue-300"
                              : "bg-slate-900 border-slate-800 hover:border-slate-700 text-slate-300"
                          }`}
                        >
                          {pt.port} ({pt.protocol})
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Form fields layout */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[11px] text-slate-300 font-medium font-mono uppercase tracking-wider">Número de Puerto</label>
                      <input
                        type="number"
                        min="1"
                        max="65535"
                        value={customFixPort}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCustomFixPort(val);
                          if (val) {
                            setCustomFixName(`Nacional Sistema Puerto ${val}`);
                          }
                        }}
                        placeholder="ej. 9000"
                        className="w-full bg-slate-900 border border-slate-700/60 rounded-lg px-3 py-2 text-sm text-slate-100 placeholder-slate-500 font-mono focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[11px] text-slate-300 font-medium font-mono uppercase tracking-wider">Protocolo de Red</label>
                      <select
                        value={customFixProtocol}
                        onChange={(e) => setCustomFixProtocol(e.target.value as "TCP" | "UDP")}
                        className="w-full bg-slate-900 border border-slate-700/60 rounded-lg px-3 py-2 text-sm text-slate-100 font-mono focus:outline-none focus:border-blue-500"
                      >
                        <option value="TCP">TCP (Recomendado para BD)</option>
                        <option value="UDP">UDP</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[11px] text-slate-300 font-medium font-mono uppercase tracking-wider">Nombre de la Regla</label>
                      <input
                        type="text"
                        value={customFixName}
                        onChange={(e) => setCustomFixName(e.target.value)}
                        placeholder="ej. Nacional Sistema Puerto 9000"
                        className="w-full bg-slate-900 border border-slate-700/60 rounded-lg px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>

                  {/* Output command box */}
                  <div className="space-y-2">
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div className="font-mono text-xs text-blue-300 select-all whitespace-pre-wrap break-all flex-1 font-mono">
                        {`New-NetFirewallRule -DisplayName "${customFixName || 'Nacional Sistema Puerto'}" -Direction Inbound -Protocol ${customFixProtocol} -LocalPort ${customFixPort || '9000'} -Action Allow -Profile Any`}
                      </div>
                      <button
                        onClick={() => handleCopyText(`New-NetFirewallRule -DisplayName "${customFixName || 'Nacional Sistema Puerto'}" -Direction Inbound -Protocol ${customFixProtocol} -LocalPort ${customFixPort || '9000'} -Action Allow -Profile Any`, false, "fCustom")}
                        className="w-full sm:w-auto px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
                      >
                        {copiedCommandId === "fCustom" ? (
                          <>
                            <Check className="w-4 h-4 text-emerald-300" />
                            ¡Copiado!
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" />
                            Copiar Comando
                          </>
                        )}
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      💡 <strong>Ejecución rápida:</strong> Haz clic derecho en el botón de Inicio de Windows y pulsa <strong>"Terminal (Administrador)"</strong> o busca "PowerShell" y ábrelo como Administrador. Luego, pega este comando con clic derecho y pulsa Enter.
                    </p>
                  </div>
                </div>

                {/* Firewall scripts grids */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Firebirds fixes custom box */}
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                        <h4 className="font-semibold text-white text-sm">Habilitar Firewall para Firebird SQL (3050)</h4>
                      </div>
                      <p className="text-xs text-slate-400">
                        Crea una regla excepcional en Windows Defender Firewall para permitir conexiones remotas entrantes a las bases de datos de Nacional Sistema sobre Firebird.
                      </p>
                      <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-[11px] font-mono whitespace-pre-wrap text-blue-300">
                        {`New-NetFirewallRule -DisplayName "Nacional Sistema Firebird IN" -Direction Inbound -Protocol TCP -LocalPort 3050 -Action Allow -Profile Any`}
                      </div>
                    </div>
                    <button
                      id="btn-copy-fix-3050"
                      onClick={() => handleCopyText(`New-NetFirewallRule -DisplayName "Nacional Sistema Firebird IN" -Direction Inbound -Protocol TCP -LocalPort 3050 -Action Allow -Profile Any`, false, "f3050")}
                      className="w-full mt-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-slate-700/50 text-white"
                    >
                      {copiedCommandId === "f3050" ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                      {copiedCommandId === "f3050" ? "¡Comando Copiado!" : "Copiar Comando PowerShell"}
                    </button>
                  </div>

                  {/* SQL Server fixes box */}
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                        <h4 className="font-semibold text-white text-sm">Habilitar Firewall para SQL Server (1433)</h4>
                      </div>
                      <p className="text-xs text-slate-400">
                        Habilita la entrada TCP del puerto estándar Microsoft SQL Server en redes privadas y públicas en Windows 11.
                      </p>
                      <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-[11px] font-mono whitespace-pre-wrap text-emerald-300">
                        {`New-NetFirewallRule -DisplayName "Nacional Sistema SQL Server IN" -Direction Inbound -Protocol TCP -LocalPort 1433 -Action Allow -Profile Any`}
                      </div>
                    </div>
                    <button
                      id="btn-copy-fix-1433"
                      onClick={() => handleCopyText(`New-NetFirewallRule -DisplayName "Nacional Sistema SQL Server IN" -Direction Inbound -Protocol TCP -LocalPort 1433 -Action Allow -Profile Any`, false, "f1433")}
                      className="w-full mt-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-slate-700/50 text-white"
                    >
                      {copiedCommandId === "f1433" ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                      {copiedCommandId === "f1433" ? "¡Comando Copiado!" : "Copiar Comando PowerShell"}
                    </button>
                  </div>

                  {/* Start DB services command console box */}
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-yellow-500"></span>
                        <h4 className="font-semibold text-white text-sm">Comprobar e Iniciar Servicios de Base de Datos</h4>
                      </div>
                      <p className="text-xs text-slate-400">
                        Verifica el catálogo de servicios de base de datos instalados localmente y los inicia forzadamente si se encuentran detenidos o con fallas.
                      </p>
                      <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-[11px] font-mono whitespace-pre-wrap text-yellow-300">
                        {`Get-Service -Name "Firebird*" , "MSSQL*" , "MySQL*" | Start-Service -PassThru`}
                      </div>
                    </div>
                    <button
                      id="btn-copy-services-command"
                      onClick={() => handleCopyText(`Get-Service -Name "Firebird*" , "MSSQL*" , "MySQL*" | Start-Service -PassThru`, false, "fSvc")}
                      className="w-full mt-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-slate-700/50 text-white"
                    >
                      {copiedCommandId === "fSvc" ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                      {copiedCommandId === "fSvc" ? "¡Comando Copiado!" : "Copiar Comando PowerShell"}
                    </button>
                  </div>

                  {/* Network ping listener exceptions rule */}
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                        <h4 className="font-semibold text-white text-sm">Habilitar Respuesta de Ping (Eco ICMPv4)</h4>
                      </div>
                      <p className="text-xs text-slate-400">
                        Si la PC cliente no detecta al servidor por ping, ejecuta esto en la PC Servidor para desbloquear la respuesta ICMP en la red local.
                      </p>
                      <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-[11px] font-mono whitespace-pre-wrap text-indigo-300">
                        {`netsh advfirewall firewall add rule name="Permitir ICMPv4 Ping" protocol=icmpv4:8,any dir=in action=allow`}
                      </div>
                    </div>
                    <button
                      id="btn-copy-icmp-command"
                      onClick={() => handleCopyText(`netsh advfirewall firewall add rule name="Permitir ICMPv4 Ping" protocol=icmpv4:8,any dir=in action=allow`, false, "fPing")}
                      className="w-full mt-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-slate-700/50 text-white"
                    >
                      {copiedCommandId === "fPing" ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                      {copiedCommandId === "fPing" ? "¡Comando Copiado!" : "Copiar Comando PowerShell"}
                    </button>
                  </div>

                </div>
              </motion.div>
            )}

            {/* TAB 4: CONNECTION EMULATOR / SIMULATOR */}
            {activeTab === "simulator" && (
              <motion.div
                key="tab-simulator"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8"
              >
                {/* Simulator Settings Console (5 columns) */}
                <div className="lg:col-span-5 bg-slate-950/40 border border-slate-800 rounded-2xl p-6 space-y-6">
                  <div>
                    <h3 className="font-bold text-white text-base flex items-center gap-2">
                      <Network className="w-5 h-5 text-blue-400" />
                      Ajustes del Escenario Virtual
                    </h3>
                    <p className="text-xs text-slate-400">Manipula las variables de red en tiempo real para simular cómo se comporta el cliente de Nacional Sistema</p>
                  </div>

                  <div className="space-y-5">
                    {/* PC Servidor Hardware power state */}
                    <div className="space-y-2">
                      <span className="text-xs text-slate-300 font-semibold uppercase font-mono tracking-widest block">1. Estado Físico del Servidor Target:</span>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          id="sim-srv-on"
                          onClick={() => setSimServerStatus("on")}
                          className={`py-2 px-3 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                            simServerStatus === "on" 
                              ? "bg-emerald-600 border-emerald-500 text-white" 
                              : "bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800"
                          }`}
                        >
                          Encendido (Online)
                        </button>
                        <button
                          id="sim-srv-off"
                          onClick={() => setSimServerStatus("off")}
                          className={`py-2 px-3 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                            simServerStatus === "off" 
                              ? "bg-red-600 border-red-500 text-white" 
                              : "bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800"
                          }`}
                        >
                          Apagado (Offline)
                        </button>
                      </div>
                    </div>

                    {/* Firewall State filter state */}
                    <div className="space-y-2">
                      <span className="text-xs text-slate-300 font-semibold uppercase font-mono tracking-widest block">2. Firewall Defender de Windows 11:</span>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          id="sim-fw-unblocked"
                          onClick={() => setSimFirewallBlocked(false)}
                          className={`py-2 px-3 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                            !simFirewallBlocked 
                              ? "bg-emerald-600 border-emerald-500 text-white" 
                              : "bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800"
                          }`}
                        >
                          Reglas Abiertas (Permitido)
                        </button>
                        <button
                          id="sim-fw-blocked"
                          onClick={() => setSimFirewallBlocked(true)}
                          className={`py-2 px-3 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                            simFirewallBlocked 
                              ? "bg-yellow-600 border-yellow-500 text-white shadow-lg shadow-yellow-500/10" 
                              : "bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800"
                          }`}
                        >
                          Puertos Bloqueados
                        </button>
                      </div>
                    </div>

                    {/* DB local server service running state */}
                    <div className="space-y-2">
                      <span className="text-xs text-slate-300 font-semibold uppercase font-mono tracking-widest block">3. Servicio Motor de Base de Datos:</span>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          id="sim-db-active"
                          onClick={() => setSimServiceRunning(true)}
                          className={`py-2 px-3 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                            simServiceRunning 
                              ? "bg-emerald-600 border-emerald-500 text-white" 
                              : "bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800"
                          }`}
                        >
                          Iniciado (Proceso Escuchando)
                        </button>
                        <button
                          id="sim-db-stopped"
                          onClick={() => setSimServiceRunning(false)}
                          className={`py-2 px-3 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                            !simServiceRunning 
                              ? "bg-red-600 border-red-500 text-white" 
                              : "bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800"
                          }`}
                        >
                          Detenido (Servicio Caído)
                        </button>
                      </div>
                    </div>

                    {/* Network type context */}
                    <div className="space-y-2">
                      <span className="text-xs text-slate-300 font-semibold uppercase font-mono tracking-widest block">4. Ubicación de la Base de Datos:</span>
                      <p className="text-[10px] text-slate-400">Si es base de datos local (Misma PC) o servidor remoto sobre red local (LAN):</p>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          id="sim-net-local"
                          onClick={() => setSimNetworkType("local")}
                          className={`py-2 px-3 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                            simNetworkType === "local" 
                              ? "bg-indigo-600 border-indigo-500 text-white" 
                              : "bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800"
                          }`}
                        >
                          Local (localhost / 127.0.0.1)
                        </button>
                        <button
                          id="sim-net-remote"
                          onClick={() => setSimNetworkType("remote")}
                          className={`py-2 px-3 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                            simNetworkType === "remote" 
                              ? "bg-indigo-600 border-indigo-500 text-white" 
                              : "bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800"
                          }`}
                        >
                          Remoto (Host LAN IP)
                        </button>
                      </div>
                    </div>

                  </div>
                </div>

                {/* Simulator visual schematic render result (7 columns) */}
                <div className="lg:col-span-7 flex flex-col justify-between bg-slate-950/20 border border-slate-800 rounded-2xl p-6 gap-6 relative overflow-hidden">
                  
                  {/* Decorative background visual canvas grids */}
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,#020617_1px,transparent_1px),linear-gradient(to_bottom,#020617_1px,transparent_1px)] bg-[size:24px_24px] opacity-10 pointer-events-none"></div>

                  <div className="space-y-2 z-10">
                    <h3 className="font-bold text-white text-base flex items-center gap-2">
                      <Layers className="w-5 h-5 text-indigo-400" />
                      Esquema de Red de Nacional Sistema
                    </h3>
                    <p className="text-xs text-slate-400">Representación visual del canal de datos desde el ejecutable cliente de Windows 11 hasta los archivos de datos SQL</p>
                  </div>

                  {/* Visual Nodes Chain Map */}
                  <div className="grid grid-cols-7 items-center gap-1 sm:gap-2 relative z-10 py-6">
                    
                    {/* Node 1: CLIENT WINDOWS PC */}
                    <div className="col-span-2 bg-slate-900 border border-slate-800 p-3 rounded-xl flex flex-col items-center gap-1.5 shadow-md">
                      <div className="p-1.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-md">
                        <Cpu className="w-4 h-4" />
                      </div>
                      <span className="text-[10px] font-bold text-white font-mono uppercase text-center truncate w-full">Cliente</span>
                      <span className="text-[8px] text-slate-400 font-mono text-center">Nacional.exe</span>
                    </div>

                    {/* Connector line 1 */}
                    <div className="col-span-1 flex flex-col items-center justify-center text-center">
                      <div className={`h-1 flex-1 w-full relative ${simServerStatus === "off" ? "bg-red-500" : "bg-emerald-500"} transition-colors`}>
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center">
                          <ArrowRight className="w-3.5 h-3.5 bg-slate-900 rounded-full text-slate-100" />
                        </div>
                      </div>
                      <span className="text-[8px] text-slate-400 font-mono mt-1">ping</span>
                    </div>

                    {/* Node 2: WINDOWS DEFENDER FIREWALL FILTER */}
                    <div className={`col-span-2 p-3 rounded-xl flex flex-col items-center gap-1.5 shadow-md relative ${
                      simServerStatus === "off"
                        ? "bg-slate-900/40 border-slate-800 opacity-40"
                        : simFirewallBlocked 
                          ? "bg-yellow-950/20 border-yellow-500/40 text-yellow-500" 
                          : "bg-emerald-950/20 border-emerald-500/40 text-emerald-500"
                    }`}>
                      <div className="p-1.5 rounded-md border text-center">
                        <ShieldAlert className="w-4 h-4" />
                      </div>
                      <span className="text-[10px] font-bold text-white font-mono uppercase text-center w-full truncate">Firewall (Win)</span>
                      <span className="text-[8px] text-slate-400 font-mono text-center">
                        {simFirewallBlocked ? "🔒 Puerto cerrado" : "🔓 Permitido"}
                      </span>
                    </div>

                    {/* Connector line 2 */}
                    <div className="col-span-1 flex flex-col items-center justify-center text-center">
                      <div className={`h-1 flex-1 w-full relative ${
                        simServerStatus === "off" || simFirewallBlocked ? "bg-red-500" : "bg-emerald-500"
                      } transition-colors`}>
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                          <ArrowRight className="w-3.5 h-3.5 bg-slate-900 rounded-full text-slate-100" />
                        </div>
                      </div>
                      <span className="text-[8px] text-slate-400 font-mono mt-1">socket</span>
                    </div>

                    {/* Node 3: DATABASE SERVICE engine */}
                    <div className={`col-span-1 p-3 rounded-xl flex flex-col items-center gap-1.5 shadow-md relative ${
                      simServerStatus === "off" || simFirewallBlocked
                        ? "bg-slate-900/40 border-slate-800 opacity-40"
                        : simServiceRunning
                          ? "bg-emerald-950/20 border-emerald-500/40 text-emerald-500"
                          : "bg-red-950/20 border-red-500/40 text-red-500"
                    }`}>
                      <div className="p-1.5 rounded-md border text-center">
                        <Database className="w-4 h-4" />
                      </div>
                      <span className="text-[10px] font-bold text-white font-mono uppercase text-center w-full truncate">Motor DB</span>
                      <span className="text-[8px] text-slate-400 font-mono text-center">
                        {simServiceRunning ? "Ejecutando" : "Detenido"}
                      </span>
                    </div>

                  </div>

                  {/* Simulator results visual box */}
                  <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-xl space-y-3 z-10 shadow-lg">
                    <span className="text-xs font-bold text-slate-300 uppercase tracking-widest font-mono">Consola de Estado del Canal de Conectividad</span>
                    {simResult && (
                      <div className="space-y-4">
                        <div className="text-xs text-slate-200 leading-relaxed font-sans">{simResult.message}</div>
                        
                        {/* Auto suggestions step box */}
                        {simResult.status === "fail" && (
                          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800/80 text-xs text-slate-300">
                            <span className="font-semibold text-yellow-400 font-mono block mb-1">💡 RECOMENDACIÓN INMEDIATA:</span>
                            {simFirewallBlocked && (
                              <span>Puedes saltar a la pestaña <strong className="text-slate-100">"3. Soluciones Directas"</strong> o generar el script para habilitar el Firewall de Windows Defender automáticamente mediante PowerShell con un par de clics directos.</span>
                            )}
                            {!simServiceRunning && !simFirewallBlocked && (
                              <span>Dirígite al Administrador de Servicios de Windows (<code>services.msc</code>) e inicia el servicio perteneciente al motor de tu base de datos (e.g. Firebird Server, MSSQLSERVER, PostgreSQL, etc.).</span>
                            )}
                            {simServerStatus === "off" && (
                              <span>Utiliza el comando <code>ping [IP_SERVIDOR]</code> en tu CMD para verificar pérdida de paquetes. Revisa cables Ethernet, el router switch local, o comprueba si la tarjeta de red del host está conectada al mismo segmento de red Wi-Fi.</span>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

              </motion.div>
            )}

          </AnimatePresence>
        </div>

        {/* Footer */}
        <footer className="border-t border-slate-800/80 pt-6 pb-2 text-center text-xs text-slate-500 flex flex-col sm:flex-row justify-between items-center gap-4" id="footer-section">
          <p>© 2026 Nacional Sistema Connection Diagnostics Utility. Todos los derechos reservados.</p>
          <div className="flex gap-4">
            <a href="https://nationalsoftwaresystems.com" target="_blank" referrerPolicy="no-referrer" className="hover:text-slate-300 transition-colors">Sitio de Soporte</a>
            <span>•</span>
            <span className="text-slate-400">Windows 11 Compatible Edition</span>
          </div>
        </footer>

      </main>

    </div>
  );
}
