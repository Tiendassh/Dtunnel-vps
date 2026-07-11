# Dtunnel VPS & HWID Admin Panel - Instrucciones del Proyecto

Este archivo define las especificaciones del sistema de túneles y autenticación mediante HWID (Hardware ID), alineado con los requerimientos acordados.

## 📂 Autenticación y Protocolos

- **Propósito del HWID**: Usar HWID exclusivamente para autenticar y validar que el dispositivo que se conecta esté autorizado al utilizar cualquiera de los protocolos de conexión. No se utiliza para control general extra, sino como un candado de seguridad por dispositivo.
- **Integración con Dtunnel**: Integrado de forma nativa como el componente y protocolo principal del gestor de túneles y proxies.
- **Reconocimiento del Campo Extra HWID**: Capacidad de reconocer de forma automática el parámetro o campo extra `hwid` enviado desde aplicaciones cliente como **HTTP Custom**.
- **Compatibilidad General**: 
  - VPN estándar y conexiones habituales.
  - Cuentas de SSH comunes y normales.
  - Programas y scripts automatizados en Python.
  - Todo túnel establecido mediante la lógica de Dtunnel.
- **Lógica Compartida**: La misma base de datos, lista de usuarios, claves y reglas de HWID son compartidas e integradas de forma uniforme en:
  - El instalador automatizado (`install.sh`).
  - El generador de cuentas y claves de acceso.
  - El Bot de Telegram para control y alertas.
  - El Panel Web del VPS (monitoreo de tráfico, sesiones y consolas).

## 🧩 Estructura de Módulos

1. **Módulo de Autenticación + HWID**:
   - Campos de validación: `usuario` + `clave` + `HWID`.
   - Soporte para limitar dispositivos simultáneos por cuenta.
   - Restablecimiento o borrado de HWID asociado (para cambio de equipo).

2. **Gestión de Túneles (Dtunnel Core)**:
   - Administrador de protocolos (SOCKS5, HTTP, VMess, Shadowsocks, SSH, Dtunnel).
   - Administración de puertos y estado de los servicios.

3. **Panel de Control VPS (Web UI)**:
   - Monitoreo en tiempo real de consumo de recursos (CPU, RAM, Disco) y de ancho de banda.
   - Terminal/Consola interactiva simulada (Soporte de comandos como `systemctl status dtunnel`, `dtunnel show`, `add-user`, etc.).
   - Visor de sesiones activas conectadas.

4. **Bot de Telegram**:
   - Permite crear, expirar, consultar y alertar sobre conexiones y uso de cuentas.
   - Simulación integrada de interacción con el bot para pruebas directas en el panel.

5. **Instalador (`install.sh`)**:
   - Generación dinámica de script instalador con dependencias, binarios de Dtunnel y configuración de validación HWID.
