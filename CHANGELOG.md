# Historial de Cambios (CHANGELOG) - Nacional Sistema Diagnostics

Este documento registra los cambios progresivos, soluciones de compatibilidad y parches de infraestructura aplicados al **Nacional Sistema Connection Auditor & Diagnostic Tool** para su despliegue en ambientes locales y entornos de producción en la nube (como Vercel y Cloud Run).

---

## [1.2.0] - 2026-06-13 (Actual)

### 🚀 Agregado
- **Generador de Comandos de Firewall Personalizados**: Se añadió un panel dinámico e interactivo en la pestaña **"3. Soluciones Directas"** donde puedes escribir cualquier número de puerto personalizado (como el `9000`, `3306`, etc.), protocolo (`TCP` o `UDP`) y un nombre identificador para generar instantáneamente el comando PowerShell preciso de Firewall de Windows Defender listo para copiar.
- **Acceso rápido de selección**: Los puertos definidos en el configurador principal (Tab #1) ahora se cargan como accesos rápidos en la herramienta de solución para generar los comandos de forma optimizada y en un solo clic.
- **Dosis de Control Visual**: Se implementó una etiqueta de versión visible en el panel superior (Header) para guiar la autoría técnica del diagnóstico.

---

## [1.1.0] - 2026-06-13

### 🛠️ Corregido & Mejorado
- **Soporte de API Endpoint Multi-Plataforma**: Se estructuraron los archivos de backend necesarios tanto para el servidor local unificado en `server.ts` como para la arquitectura Serverless sobre Vercel mediante `/api/analyze.ts` (con políticas de CORS y de métodos seguras).
- **Control de Ingress y reescrituras de Vercel**: Se integró el archivo de ruteo universal `/vercel.json` para mapear las llamadas `/api/*` y delegarlas sanamente manteniendo la SPA funcionando de punta a punta.
- **Correcciones JSX cruciales**: Se repararon desajustes del cierre de etiquetas JSX (`<main>` y `<div>`) y sincronización de animaciones en `App.tsx` para asegurar compilación 100% limpia.

---

## [1.0.0] - 2026-06-13

### 🎉 Lanzamiento Inicial
- **Interfaz React + Tailwind de Vanguardia**: Diseño del panel con look moderno y minimalista, paleta de colores de alto contraste optimizado para entornos de soporte informático en Windows 11.
- **Generación Dinámica de Script PowerShell**: Un script exhaustivo capaz de validar el Eco ICMP (Ping), evaluar la disponibilidad de múltiples socket TCP (Firebird, SQL Server, Postgres, MariaDB) y diagnosticar el estado de los servicios locales y perfiles de Windows Defender.
- **Modelo de Diagnóstico de IA**: Integración transparente e idílica del SDK `@google/genai` con `Gemini 3.5 Flash` para el análisis empático de los logs recuperados por el usuario.
- **Simulador de Red Local**: Un playground interactivo para reproducir fallas de conectividad comunes a modo interactivo (Servidores inactivos, Firewall activo, Servicio apagado) con propósitos de capacitación y depuración rápida.

---

*Desarrollado y mantenido con absoluta pasión y precisión técnica.*
