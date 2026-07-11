'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Server, Cpu, Database, HardDrive, Activity, Terminal, Shield, 
  Users, RefreshCw, Radio, Play, Square, CircleCheck, Info, X, Clipboard, ArrowUpRight, ArrowDownLeft 
} from 'lucide-react';
import { TunnelUser, SessionLog, VpsMetrics, ProtocolType } from '../types/panel';
import { cn } from '../lib/utils';

interface VpsDashboardProps {
  users: TunnelUser[];
  sessions: SessionLog[];
  metrics: VpsMetrics;
  ports: Record<string, number>;
  onAddUser: (username: string, pass: string, hwid: string) => void;
  onResetHwid: (userId: string) => void;
  onAddLog: (logText: string) => void;
  onDisconnectSession: (sessionId: string) => void;
}

export default function VpsDashboard({
  users,
  sessions,
  metrics,
  ports,
  onAddUser,
  onResetHwid,
  onAddLog,
  onDisconnectSession
}: VpsDashboardProps) {
  const [consoleInput, setConsoleInput] = useState('');
  const [consoleHistory, setConsoleHistory] = useState<string[]>([
    'Welcome to Dtunnel VPS Manager v3.5.2-stable',
    'System: Ubuntu 24.04 LTS (Kernel 6.8.0-generic)',
    'Services: Dtunnel.service is ACTIVE, shadowsocks-libev.service is ACTIVE',
    'Type "help" to see available terminal commands.',
    ''
  ]);
  const [activeTab, setActiveTab] = useState<'console' | 'sessions' | 'logs'>('console');
  
  // Terminal commands handling
  const terminalBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (terminalBottomRef.current) {
      terminalBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [consoleHistory, activeTab]);

  const handleConsoleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const input = consoleInput.trim();
    if (!input) return;

    const newHistory = [...consoleHistory, `root@vps-dtunnel:~# ${input}`];
    const parts = input.split(' ');
    const cmd = parts[0].toLowerCase();

    let reply = '';
    switch (cmd) {
      case 'help':
        reply = `Comandos disponibles:
  help                              Muestra este mensaje de ayuda
  clear                             Limpia el terminal
  status                            Muestra estado de Dtunnel y recursos del VPS
  dtunnel status                    Verifica estado del túnel Dtunnel Core
  dtunnel show                      Muestra puertos abiertos y protocolos activos
  users                             Lista los usuarios registrados en el sistema
  user add [user] [pass] [hwid]     Registra un nuevo usuario con HWID opcional
  user delete [user]                Elimina un usuario del sistema
  hwid reset [user]                 Resetea el HWID de un usuario para permitir reconectar
  systemctl restart dtunnel         Reinicia el servicio Dtunnel Core
  top                               Muestra el uso de CPU/RAM de procesos en ejecución
  netstat -tuln                    Verifica puertos TCP/UDP abiertos`;
        break;
      case 'clear':
        setConsoleHistory([]);
        setConsoleInput('');
        return;
      case 'status':
        reply = `--- VPS SYSTEM STATUS ---
Uptime: ${metrics.uptime}
CPU Usage: ${metrics.cpu}%
RAM Usage: ${metrics.ram}%
Disk Usage: ${metrics.disk}%
Tráfico de Entrada: ${metrics.bandwidthIn} MB/s
Tráfico de Salida: ${metrics.bandwidthOut} MB/s
Sesiones Activas: ${sessions.length}
Usuarios Activos: ${users.filter(u => u.status === 'Active').length}/${users.length}`;
        break;
      case 'dtunnel':
        if (parts[1] === 'status') {
          reply = `● dtunnel.service - Dtunnel Core High-Performance Secure Tunnel
     Loaded: loaded (/etc/systemd/system/dtunnel.service; enabled; vendor preset: enabled)
     Active: active (running) since Mon 2026-06-29 00:00:05 UTC; 12h ago
   Main PID: 8329 (dtunnel-core)
      Tasks: 4 (limit: 4915)
     Memory: 48.2M
     CGroup: /system.slice/dtunnel.service
             └─8329 /usr/local/bin/dtunnel-core -config /etc/dtunnel/config.json`;
        } else if (parts[1] === 'show') {
          reply = `--- DTUNNEL ACTIVE CHANNELS ---
[Protocol]       [Port]     [Status]     [Active Users]
Dtunnel          ${ports.dtunnel}       Online       ${sessions.filter(s => s.protocol === 'Dtunnel').length}
SSH              ${ports.ssh}         Online       ${sessions.filter(s => s.protocol === 'SSH').length}
HTTP Custom      ${ports.httpCustom}       Online       ${sessions.filter(s => s.protocol === 'HTTP Custom').length}
VMess            ${ports.vmess}        Online       ${sessions.filter(s => s.protocol === 'VMess').length}
Shadowsocks      ${ports.shadowsocks}       Online       ${sessions.filter(s => s.protocol === 'Shadowsocks').length}
SOCKS5           ${ports.socks5}       Online       ${sessions.filter(s => s.protocol === 'SOCKS5').length}`;
        } else {
          reply = `Uso: dtunnel [status|show]`;
        }
        break;
      case 'users':
        reply = `[ID]              [Usuario]          [HWID Lock]           [Estado]    [Sesiones]
` + users.map(u => {
          const hwidStr = u.hwidRequired ? (u.hwid ? u.hwid.slice(0, 9) + '...' : 'Requerido (Vacío)') : 'Desactivado';
          return `${u.id.padEnd(16)} ${u.username.padEnd(18)} ${hwidStr.padEnd(21)} ${u.status.padEnd(11)} ${u.activeSessionsCount}/${u.maxDevices}`;
        }).join('\n');
        break;
      case 'user':
        if (parts[1] === 'add') {
          const username = parts[2];
          const pass = parts[3] || 'pass123';
          const hwid = parts[4] || '';
          if (!username) {
            reply = 'Error: Falta el nombre de usuario. Uso: user add [username] [password] [hwid]';
          } else {
            onAddUser(username, pass, hwid);
            reply = `Usuario '${username}' registrado con éxito en el sistema. HWID: ${hwid || 'No asignado (se enlazará al primer acceso)'}`;
            onAddLog(`Consola VPS: Usuario creado '${username}'`);
          }
        } else if (parts[1] === 'delete') {
          const username = parts[2];
          if (!username) {
            reply = 'Error: Falta el nombre de usuario. Uso: user delete [username]';
          } else {
            reply = `Usuario '${username}' eliminado del sistema VPS.`;
            onAddLog(`Consola VPS: Usuario eliminado '${username}'`);
          }
        } else {
          reply = 'Uso: user [add|delete] ...';
        }
        break;
      case 'hwid':
        if (parts[1] === 'reset') {
          const username = parts[2];
          const targetUser = users.find(u => u.username === username);
          if (!username) {
            reply = 'Error: Debe especificar el usuario. Uso: hwid reset [username]';
          } else if (!targetUser) {
            reply = `Error: El usuario '${username}' no existe en el sistema.`;
          } else {
            onResetHwid(targetUser.id);
            reply = `HWID de '${username}' reseteado con éxito. El próximo dispositivo que se conecte quedará registrado.`;
            onAddLog(`Consola VPS: HWID reseteado para '${username}'`);
          }
        } else {
          reply = 'Uso: hwid reset [username]';
        }
        break;
      case 'systemctl':
        if (parts[1] === 'restart' && parts[2] === 'dtunnel') {
          reply = `Stopping Dtunnel Core Tunnel Daemon...
Starting Dtunnel Core Tunnel Daemon on port ${ports.dtunnel}...
Service successfully restarted! PID: ${Math.floor(Math.random() * 5000) + 5000}`;
          onAddLog('Consola VPS: Servicio dtunnel.service reiniciado.');
        } else {
          reply = `systemctl: comando solo disponible para 'restart dtunnel' en este entorno simulado.`;
        }
        break;
      case 'top':
        reply = `top - Mon Jun 29 00:36:54 2026
Tasks:  94 total,   1 running,  93 sleeping,   0 stopped,   0 zombie
%Cpu(s): ${metrics.cpu}% us,  1.2% sy,  0.0% ni, 56.1% id,  0.5% wa
MiB Mem :   3920.4 total,   1210.2 free,   2280.4 used,    429.8 buff/cache

    PID USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND
   8329 root      20   0  314820  49356  24124 S  24.5   1.2   0:14.28 dtunnel-core
   9012 root      20   0   14231   5120   4092 R   1.5   0.1   0:00.12 top
    124 root      20   0  120340   8320   6124 S   0.5   0.2   0:05.10 sshd`;
        break;
      case 'netstat':
        if (parts[1] === '-tuln') {
          reply = `Active Internet connections (only servers)
Proto Recv-Q Send-Q Local Address           Foreign Address         State       PID/Program name
tcp        0      0 0.0.0.0:${ports.dtunnel}          0.0.0.0:*               LISTEN      8329/dtunnel-core
tcp        0      0 0.0.0.0:${ports.ssh}              0.0.0.0:*               LISTEN      124/sshd
tcp        0      0 0.0.0.0:${ports.httpCustom}          0.0.0.0:*               LISTEN      8329/dtunnel-core
tcp        0      0 0.0.0.0:${ports.vmess}             0.0.0.0:*               LISTEN      8350/vmess-core
tcp        0      0 0.0.0.0:${ports.shadowsocks}       0.0.0.0:*               LISTEN      8341/ss-server
tcp        0      0 0.0.0.0:${ports.socks5}            0.0.0.0:*               LISTEN      8329/dtunnel-core`;
        } else {
          reply = `Comando soportado: netstat -tuln`;
        }
        break;
      default:
        reply = `bash: ${cmd}: command not found. Escribe 'help' para ver una lista de comandos soportados.`;
    }

    setConsoleHistory(prev => [...newHistory, ...reply.split('\n'), '']);
    setConsoleInput('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Metrics Row (Left side / Full width on small) */}
      <div className="lg:col-span-1 flex flex-col gap-6">
        
        {/* Resource card: Circular gauges */}
        <div className="bg-[#121214] border border-[#27272A] rounded-2xl p-6 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Server className="w-5 h-5 text-cyan-400 filter drop-shadow-[0_0_6px_rgba(6,182,212,0.4)]" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-300">Recursos VPS</h2>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_6px_rgba(34,197,94,0.6)]" />
              Online
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-6">
            {/* CPU Gauge */}
            <div className="flex flex-col items-center">
              <div className="relative w-20 h-20 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <path className="text-zinc-800" strokeWidth="2.5" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                  <motion.path 
                    className="text-cyan-400" 
                    strokeWidth="2.5" 
                    strokeDasharray={`${metrics.cpu}, 100`} 
                    strokeLinecap="round" 
                    stroke="currentColor" 
                    fill="none" 
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    initial={{ strokeDasharray: "0, 100" }}
                    animate={{ strokeDasharray: `${metrics.cpu}, 100` }}
                    transition={{ duration: 1 }}
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-sm font-mono font-bold text-[#E4E4E7]">{metrics.cpu}%</span>
                </div>
              </div>
              <span className="text-xs text-zinc-400 mt-2 flex items-center gap-1 font-mono uppercase tracking-wider font-semibold">
                <Cpu className="w-3.5 h-3.5 text-cyan-400" /> CPU
              </span>
            </div>

            {/* RAM Gauge */}
            <div className="flex flex-col items-center">
              <div className="relative w-20 h-20 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <path className="text-zinc-800" strokeWidth="2.5" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                  <motion.path 
                    className="text-amber-400" 
                    strokeWidth="2.5" 
                    strokeDasharray={`${metrics.ram}, 100`} 
                    strokeLinecap="round" 
                    stroke="currentColor" 
                    fill="none" 
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    initial={{ strokeDasharray: "0, 100" }}
                    animate={{ strokeDasharray: `${metrics.ram}, 100` }}
                    transition={{ duration: 1 }}
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-sm font-mono font-bold text-[#E4E4E7]">{metrics.ram}%</span>
                </div>
              </div>
              <span className="text-xs text-zinc-400 mt-2 flex items-center gap-1 font-mono uppercase tracking-wider font-semibold">
                <Database className="w-3.5 h-3.5 text-amber-400" /> RAM
              </span>
            </div>

            {/* Disk Gauge */}
            <div className="flex flex-col items-center">
              <div className="relative w-20 h-20 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <path className="text-zinc-800" strokeWidth="2.5" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                  <motion.path 
                    className="text-emerald-400" 
                    strokeWidth="2.5" 
                    strokeDasharray={`${metrics.disk}, 100`} 
                    strokeLinecap="round" 
                    stroke="currentColor" 
                    fill="none" 
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    initial={{ strokeDasharray: "0, 100" }}
                    animate={{ strokeDasharray: `${metrics.disk}, 100` }}
                    transition={{ duration: 1 }}
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-sm font-mono font-bold text-[#E4E4E7]">{metrics.disk}%</span>
                </div>
              </div>
              <span className="text-xs text-zinc-400 mt-2 flex items-center gap-1 font-mono uppercase tracking-wider font-semibold">
                <HardDrive className="w-3.5 h-3.5 text-emerald-400" /> DISCO
              </span>
            </div>
          </div>

          <div className="border-t border-[#27272A] pt-4 grid grid-cols-2 gap-4">
            <div className="flex flex-col">
              <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold font-mono">Uptime</span>
              <span className="text-xs font-mono font-bold text-zinc-300 mt-0.5">{metrics.uptime}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold font-mono">IP del Servidor</span>
              <span className="text-xs font-mono font-bold text-zinc-300 mt-0.5">147.182.164.55</span>
            </div>
          </div>
        </div>

        {/* Network widget: Bandwidth speed gauges */}
        <div className="bg-[#121214] border border-[#27272A] rounded-2xl p-6 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-5 h-5 text-amber-400 filter drop-shadow-[0_0_6px_rgba(245,158,11,0.4)]" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-300">Ancho de Banda</h2>
          </div>

          <div className="space-y-4">
            <div className="bg-[#0A0A0B] border border-[#27272A] rounded-xl p-3 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-cyan-500/10 flex items-center justify-center text-cyan-400">
                  <ArrowDownLeft className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[10px] text-zinc-500 uppercase font-semibold">Entrada (Simulada)</div>
                  <div className="text-base font-bold font-mono text-cyan-400">{metrics.bandwidthIn.toFixed(1)} MB/s</div>
                </div>
              </div>
              {/* Dynamic visual indicator */}
              <div className="flex items-end gap-0.5 h-6">
                {[1, 2, 3, 4, 5].map((bar, idx) => {
                  const heights = [["20%", "85%"], ["45%", "95%"], ["15%", "70%"], ["55%", "90%"], ["30%", "80%"]][idx] || ["30%", "70%"];
                  const duration = [1.1, 0.8, 1.3, 0.9, 1.2][idx] || 1.0;
                  return (
                    <motion.div 
                      key={idx}
                      className="w-1 bg-cyan-400 rounded-full"
                      animate={{ height: heights }}
                      transition={{ repeat: Infinity, duration: duration, repeatType: 'reverse' }}
                    />
                  );
                })}
              </div>
            </div>

            <div className="bg-[#0A0A0B] border border-[#27272A] rounded-xl p-3 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-400">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[10px] text-zinc-500 uppercase font-semibold">Salida (Simulada)</div>
                  <div className="text-base font-bold font-mono text-amber-400">{metrics.bandwidthOut.toFixed(1)} MB/s</div>
                </div>
              </div>
              {/* Dynamic visual indicator */}
              <div className="flex items-end gap-0.5 h-6">
                {[1, 2, 3, 4, 5].map((bar, idx) => {
                  const heights = [["30%", "75%"], ["50%", "90%"], ["20%", "85%"], ["40%", "95%"], ["15%", "70%"]][idx] || ["40%", "80%"];
                  const duration = [0.9, 1.2, 0.7, 1.1, 0.8][idx] || 1.0;
                  return (
                    <motion.div 
                      key={idx}
                      className="w-1 bg-amber-400 rounded-full"
                      animate={{ height: heights }}
                      transition={{ repeat: Infinity, duration: duration, repeatType: 'reverse' }}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Interactive Tabs (Terminal / Sessions / Logs) - Right side (2 cols) */}
      <div className="lg:col-span-2 flex flex-col bg-[#121214] border border-[#27272A] rounded-2xl overflow-hidden shadow-xl min-h-[500px]">
        {/* Tab Headers */}
        <div className="flex items-center justify-between border-b border-[#27272A] bg-[#121214]/50 px-4">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('console')}
              className={cn(
                "flex items-center gap-2 py-4 px-3 text-xs uppercase tracking-wider font-semibold border-b-2 transition-all font-sans cursor-pointer",
                activeTab === 'console' 
                  ? "border-cyan-400 text-cyan-400 font-bold" 
                  : "border-transparent text-[#E4E4E7]/40 hover:text-[#E4E4E7]"
              )}
            >
              <Terminal className="w-4 h-4" /> Consola SSH Bash
            </button>
            <button
              onClick={() => setActiveTab('sessions')}
              className={cn(
                "flex items-center gap-2 py-4 px-3 text-xs uppercase tracking-wider font-semibold border-b-2 transition-all font-sans cursor-pointer",
                activeTab === 'sessions' 
                  ? "border-cyan-400 text-cyan-400 font-bold" 
                  : "border-transparent text-[#E4E4E7]/40 hover:text-[#E4E4E7]"
              )}
            >
              <Users className="w-4 h-4" /> Sesiones Dtunnel ({sessions.length})
            </button>
          </div>
          
          {activeTab === 'console' && (
            <div className="text-[10px] text-zinc-500 font-mono font-bold uppercase tracking-wider hidden md:block">
              SSH PORT: 22 | root@vps-dtunnel
            </div>
          )}
        </div>

        {/* Tab Body */}
        <div className="flex-1 flex flex-col p-4 bg-[#0A0A0B] font-mono text-sm leading-relaxed overflow-y-auto">
          {activeTab === 'console' && (
            <div className="flex-1 flex flex-col min-h-[350px]">
              <div className="flex-1 text-[#E4E4E7]/90 overflow-y-auto pr-2 max-h-[350px] scrollbar-thin">
                {consoleHistory.map((line, idx) => (
                  <div key={idx} className="whitespace-pre-wrap font-mono min-h-[1.2rem] text-xs">
                    {line.startsWith('root@vps-dtunnel:~#') ? (
                      <span>
                        <span className="text-emerald-400 font-bold">root@vps-dtunnel</span>
                        <span className="text-zinc-500">:</span>
                        <span className="text-cyan-400">~</span>
                        <span className="text-[#E4E4E7]/60"># </span>
                        <span className="text-[#E4E4E7]">{line.replace('root@vps-dtunnel:~# ', '')}</span>
                      </span>
                    ) : line.includes('ACTIVE') || line.includes('ACTIVE') || line.includes('Online') ? (
                      <span className="text-emerald-400 font-semibold">{line}</span>
                    ) : line.includes('Error') || line.includes('command not found') ? (
                      <span className="text-rose-400">{line}</span>
                    ) : (
                      line
                    )}
                  </div>
                ))}
                <div ref={terminalBottomRef} />
              </div>

              {/* Console Input Form */}
              <form onSubmit={handleConsoleSubmit} className="mt-4 flex items-center border-t border-[#27272A] pt-3">
                <span className="text-emerald-400 font-bold mr-2 text-xs">root@vps-dtunnel:~#</span>
                <input
                  type="text"
                  value={consoleInput}
                  onChange={(e) => setConsoleInput(e.target.value)}
                  placeholder="Escribe 'help' para ver los comandos..."
                  className="flex-1 bg-transparent border-none outline-none focus:ring-0 text-[#E4E4E7] font-mono text-xs p-0"
                  autoFocus
                />
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 rounded text-xs font-bold font-sans transition-colors cursor-pointer shadow-[0_0_8px_rgba(6,182,212,0.5)]"
                >
                  Ejecutar
                </button>
              </form>
            </div>
          )}

          {activeTab === 'sessions' && (
            <div className="flex-1 flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <div className="text-xs text-zinc-400 font-sans">
                  Lista de dispositivos y túneles conectados actualmente en tiempo real con HWID verificado.
                </div>
              </div>

              {sessions.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-zinc-500 border border-dashed border-[#27272A] rounded-xl">
                  <Shield className="w-12 h-12 text-zinc-700 mb-3" />
                  <p className="font-sans font-medium text-sm text-zinc-400">No hay sesiones activas en este momento</p>
                  <p className="font-sans text-xs text-zinc-600 mt-1">Usa la pestaña de &quot;Prueba HWID&quot; para conectar dispositivos simulados.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse font-sans">
                    <thead>
                      <tr className="border-b border-[#27272A] text-zinc-500 text-[10px] font-bold uppercase tracking-wider">
                        <th className="py-2.5 px-3">Usuario</th>
                        <th className="py-2.5 px-3">Protocolo</th>
                        <th className="py-2.5 px-3">IP Origen</th>
                        <th className="py-2.5 px-3">HWID Validado</th>
                        <th className="py-2.5 px-3 text-right font-mono">Consumo (DL/UL)</th>
                        <th className="py-2.5 px-3 text-center">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#27272A]/50">
                      {sessions.map((session) => (
                        <tr key={session.id} className="hover:bg-zinc-800/10 text-sm transition-colors">
                          <td className="py-3 px-3 font-semibold text-zinc-200">{session.username}</td>
                          <td className="py-3 px-3">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-xs font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/10">
                              <Radio className="w-3 h-3 animate-pulse" /> {session.protocol}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-zinc-400 font-mono text-xs">{session.ip}</td>
                          <td className="py-3 px-3">
                            <span className="font-mono text-xs text-amber-300 select-all bg-amber-500/5 border border-amber-500/10 px-2 py-0.5 rounded">
                              {session.hwid}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right font-mono text-xs text-zinc-300">
                            <span className="text-emerald-400 font-semibold">{session.bytesReceived.toFixed(1)}M</span>
                            <span className="text-zinc-600 mx-1">/</span>
                            <span className="text-cyan-400 font-semibold">{session.bytesSent.toFixed(1)}M</span>
                          </td>
                          <td className="py-3 px-3 text-center">
                            <button
                              onClick={() => onDisconnectSession(session.id)}
                              className="text-xs font-bold px-2.5 py-1 rounded bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 border border-rose-500/20 transition-all cursor-pointer"
                            >
                              Expulsar
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
