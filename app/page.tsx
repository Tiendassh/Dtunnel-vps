'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Server, Users, Radio, Bot, FileCode, Shield, Activity, 
  Terminal, HardDrive, Cpu, Database, Network, KeyRound, Globe, 
  AlertCircle, ChevronRight, Menu, X, Info 
} from 'lucide-react';

import { TunnelUser, SessionLog, VpsMetrics, ProtocolType, ConnectionHistoryLog } from '../types/panel';
import { 
  INITIAL_USERS, INITIAL_SESSIONS, DEFAULT_METRICS, 
  DEFAULT_PORTS, DEFAULT_BOT_SETTINGS, INITIAL_CONNECTION_LOGS
} from '../lib/mockStore';
import { cn } from '../lib/utils';

// Subcomponents
import VpsDashboard from '../components/VpsDashboard';
import UsersHwidManager from '../components/UsersHwidManager';
import NetworkConfig from '../components/NetworkConfig';
import TelegramBotSim from '../components/TelegramBotSim';
import InstallerScript from '../components/InstallerScript';
import ConnectionHistory from '../components/ConnectionHistory';

export default function Page() {
  const [users, setUsers] = useState<TunnelUser[]>([]);
  const [sessions, setSessions] = useState<SessionLog[]>([]);
  const [metrics, setMetrics] = useState<VpsMetrics>(DEFAULT_METRICS);
  const [ports, setPorts] = useState(DEFAULT_PORTS);
  const [connectionLogs, setConnectionLogs] = useState<ConnectionHistoryLog[]>([]);
  const [logs, setLogs] = useState<string[]>([
    '00:36:54 [SISTEMA] Sistema operativo cargado con éxito.',
    '00:36:54 [RED] Servidor Dtunnel Core escuchando en puerto 2222.',
    '00:36:55 [RED] Proxy Shadowsocks iniciado en puerto 8388.',
    '00:36:55 [SEGURIDAD] Reglas de Firewall (Iptables) aplicadas con éxito.',
    '00:36:55 [SISTEMA] Sincronización con el Bot de Telegram establecida.'
  ]);
  const [activeTab, setActiveTab] = useState<'vps' | 'users' | 'history' | 'network' | 'telegram' | 'installer'>('vps');
  const [mounted, setMounted] = useState(false);

  // Load from local storage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedUsers = localStorage.getItem('dtunnel_users');
      const storedSessions = localStorage.getItem('dtunnel_sessions');
      const storedPorts = localStorage.getItem('dtunnel_ports');
      const storedConnLogs = localStorage.getItem('dtunnel_connection_history');

      setTimeout(() => {
        if (storedUsers) {
          setUsers(JSON.parse(storedUsers));
        } else {
          setUsers(INITIAL_USERS);
          localStorage.setItem('dtunnel_users', JSON.stringify(INITIAL_USERS));
        }

        if (storedSessions) {
          setSessions(JSON.parse(storedSessions));
        } else {
          setSessions(INITIAL_SESSIONS);
          localStorage.setItem('dtunnel_sessions', JSON.stringify(INITIAL_SESSIONS));
        }

        if (storedPorts) {
          setPorts(JSON.parse(storedPorts));
        } else {
          setPorts(DEFAULT_PORTS);
        }

        if (storedConnLogs) {
          setConnectionLogs(JSON.parse(storedConnLogs));
        } else {
          setConnectionLogs(INITIAL_CONNECTION_LOGS);
          localStorage.setItem('dtunnel_connection_history', JSON.stringify(INITIAL_CONNECTION_LOGS));
        }

        setMounted(true);
      }, 0);
    }
  }, []);

  // Save to local storage on edits
  const saveUsers = (updatedUsers: TunnelUser[]) => {
    setUsers(updatedUsers);
    localStorage.setItem('dtunnel_users', JSON.stringify(updatedUsers));
  };

  const saveSessions = (updatedSessions: SessionLog[]) => {
    setSessions(updatedSessions);
    localStorage.setItem('dtunnel_sessions', JSON.stringify(updatedSessions));
  };

  const saveConnectionLogs = (updatedLogs: ConnectionHistoryLog[]) => {
    setConnectionLogs(updatedLogs);
    localStorage.setItem('dtunnel_connection_history', JSON.stringify(updatedLogs));
  };

  const handleAddConnectionLog = (
    username: string,
    protocol: string,
    hwid: string,
    status: 'Success' | 'Failure',
    ip: string,
    detail: string
  ) => {
    const newLog: ConnectionHistoryLog = {
      id: `conn-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      protocol,
      username,
      hwid,
      status,
      ip,
      detail
    };
    setConnectionLogs(prev => {
      const updated = [newLog, ...prev];
      localStorage.setItem('dtunnel_connection_history', JSON.stringify(updated));
      return updated;
    });
  };

  const handleClearConnectionLogs = () => {
    saveConnectionLogs([]);
    addLog('SISTEMA: Base de datos de historial de conexiones vaciada.');
  };

  // Add system logs helper
  const addLog = (logText: string) => {
    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
    setLogs(prev => [`${timeStr} ${logText}`, ...prev].slice(0, 100)); // limit to 100 entries
  };

  // Core functions to propagate through views
  const handleAddUser = (
    username: string, 
    pass: string, 
    hwid: string, 
    expiresAt: string = '2026-12-31', 
    protocols: ProtocolType[] = ['Dtunnel', 'HTTP Custom', 'SSH'],
    maxDevices: number = 1
  ) => {
    const newUser: TunnelUser = {
      id: `user-${Date.now()}`,
      username,
      password: pass,
      hwid,
      hwidRequired: true,
      protocols,
      expiresAt,
      status: 'Active',
      maxDevices,
      activeSessionsCount: 0
    };
    const updated = [newUser, ...users];
    saveUsers(updated);
  };

  const handleDeleteUser = (userId: string) => {
    const target = users.find(u => u.id === userId);
    if (!target) return;
    
    const updated = users.filter(u => u.id !== userId);
    saveUsers(updated);
    
    // Disconnect active sessions for deleted user
    const updatedSessions = sessions.filter(s => s.username !== target.username);
    saveSessions(updatedSessions);

    addLog(`SISTEMA: Cuenta eliminada '${target.username}' y sesiones expulsadas.`);
  };

  const handleResetHwid = (userId: string) => {
    const updated = users.map(u => {
      if (u.id === userId) {
        return { ...u, hwid: '' }; // Clear HWID to allow dynamic binding
      }
      return u;
    });
    saveUsers(updated);
  };

  const handleToggleHwidRequired = (userId: string) => {
    const updated = users.map(u => {
      if (u.id === userId) {
        return { ...u, hwidRequired: !u.hwidRequired };
      }
      return u;
    });
    saveUsers(updated);
  };

  const handleUpdateUserStatus = (userId: string, status: 'Active' | 'Expired' | 'Suspended') => {
    const updated = users.map(u => {
      if (u.id === userId) {
        return { ...u, status };
      }
      return u;
    });
    saveUsers(updated);

    if (status !== 'Active') {
      // Disconnect sessions
      const targetUser = users.find(u => u.id === userId);
      if (targetUser) {
        const updatedSessions = sessions.filter(s => s.username !== targetUser.username);
        saveSessions(updatedSessions);
        addLog(`SEGURIDAD: Sesiones expulsadas para '${targetUser.username}' debido a cambio de estado.`);
      }
    }
  };

  const handleAddSession = (sessionData: Omit<SessionLog, 'id' | 'connectedAt' | 'bytesSent' | 'bytesReceived' | 'status'>) => {
    const now = new Date();
    const newSession: SessionLog = {
      ...sessionData,
      id: `sess-${Date.now()}`,
      connectedAt: now.toISOString(),
      bytesSent: Math.random() * 5 + 1,
      bytesReceived: Math.random() * 25 + 5,
      status: 'Connected'
    };
    const updated = [newSession, ...sessions];
    saveSessions(updated);

    // Increment user active session count
    const updatedUsers = users.map(u => {
      if (u.username === sessionData.username) {
        return { ...u, activeSessionsCount: u.activeSessionsCount + 1 };
      }
      return u;
    });
    saveUsers(updatedUsers);
  };

  const handleDisconnectSession = (sessionId: string) => {
    const sessionToKill = sessions.find(s => s.id === sessionId);
    if (!sessionToKill) return;

    const updated = sessions.filter(s => s.id !== sessionId);
    saveSessions(updated);

    // Decrement user active sessions
    const updatedUsers = users.map(u => {
      if (u.username === sessionToKill.username) {
        return { ...u, activeSessionsCount: Math.max(0, u.activeSessionsCount - 1) };
      }
      return u;
    });
    saveUsers(updatedUsers);
    
    addLog(`SEGURIDAD: Sesión '${sessionToKill.username}' desde IP ${sessionToKill.ip} expulsada por administrador.`);
  };

  const handleUpdatePort = (service: string, port: number) => {
    const updatedPorts = { ...ports, [service]: port };
    setPorts(updatedPorts);
    localStorage.setItem('dtunnel_ports', JSON.stringify(updatedPorts));
  };

  // Simulate traffic fluctuate
  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics(prev => {
        const cpuNoise = Math.floor(Math.random() * 11) - 5; // -5 to +5
        const ramNoise = Math.floor(Math.random() * 5) - 2; // -2 to +2
        
        const isTrafficIn = Math.random() > 0.3;
        const bwInNoise = isTrafficIn ? (Math.random() * 6 - 3) : 0;
        const bwOutNoise = isTrafficIn ? (Math.random() * 12 - 6) : 0;

        return {
          ...prev,
          cpu: Math.max(10, Math.min(95, prev.cpu + cpuNoise)),
          ram: Math.max(20, Math.min(90, prev.ram + ramNoise)),
          bandwidthIn: Math.max(0.5, prev.bandwidthIn + bwInNoise),
          bandwidthOut: Math.max(1.0, prev.bandwidthOut + bwOutNoise)
        };
      });

      // Simulating traffic consumed on active connection sessions
      setSessions(prev => {
        const updated = prev.map(s => {
          if (s.status === 'Connected') {
            return {
              ...s,
              bytesSent: s.bytesSent + Math.random() * 0.4,
              bytesReceived: s.bytesReceived + Math.random() * 1.5
            };
          }
          return s;
        });
        localStorage.setItem('dtunnel_sessions', JSON.stringify(updated));
        return updated;
      });

    }, 3000);

    return () => clearInterval(interval);
  }, []);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-[#0A0A0B] flex flex-col items-center justify-center font-mono text-cyan-400">
        <Server className="w-10 h-10 animate-spin mb-3 text-cyan-500 filter drop-shadow-[0_0_8px_rgba(6,182,212,0.6)]" />
        <p className="text-sm tracking-wider uppercase">Iniciando Dtunnel VPS Panel...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-[#E4E4E7] font-sans flex flex-col">
      
      {/* Immersive Dark Nav Bar */}
      <header className="border-b border-[#27272A] bg-[#121214]/90 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-600 to-amber-500 p-0.5 shadow-[0_0_12px_rgba(6,182,212,0.15)]">
              <div className="w-full h-full bg-[#0A0A0B] rounded-[10px] flex items-center justify-center">
                <Network className="w-4 h-4 text-cyan-400" />
              </div>
            </div>
            <div>
              <h1 className="text-sm font-bold uppercase tracking-widest text-[#E4E4E7] flex items-center gap-1.5 font-mono">
                Dtunnel <span className="text-cyan-400 drop-shadow-[0_0_8px_rgba(6,182,212,0.4)]">Core</span>
              </h1>
              <p className="text-[10px] text-zinc-500 font-semibold uppercase tracking-widest">VPS & HWID ADMIN PANEL v3.5</p>
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-6 text-xs font-mono">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(34,197,94,0.6)] animate-pulse" />
              <span className="text-zinc-400">Daemon:</span>
              <span className="text-emerald-400 font-bold uppercase">Activo</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="w-3.5 h-3.5 text-amber-500" />
              <span className="text-zinc-400">HWID Policy:</span>
              <span className="text-amber-500 font-bold uppercase">Strict Verification</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 space-y-6">
        
        {/* Navigation Tabs (Cyberpunk style) */}
        <div className="flex flex-wrap gap-2 border-b border-[#27272A] pb-2">
          <button
            onClick={() => setActiveTab('vps')}
            className={cn(
              "px-4 py-2.5 rounded-xl text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer flex items-center gap-2 border",
              activeTab === 'vps' 
                ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-400 font-bold shadow-[0_0_10px_rgba(6,182,212,0.15)]" 
                : "bg-[#121214]/60 border-transparent text-zinc-400 hover:text-[#E4E4E7] hover:bg-zinc-800"
            )}
          >
            <Server className="w-4 h-4" /> Servidor & Consola
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={cn(
              "px-4 py-2.5 rounded-xl text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer flex items-center gap-2 border",
              activeTab === 'users' 
                ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-400 font-bold shadow-[0_0_10px_rgba(6,182,212,0.15)]" 
                : "bg-[#121214]/60 border-transparent text-zinc-400 hover:text-[#E4E4E7] hover:bg-zinc-800"
            )}
          >
            <Users className="w-4 h-4" /> Cuentas & HWID Lock
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={cn(
              "px-4 py-2.5 rounded-xl text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer flex items-center gap-2 border",
              activeTab === 'history' 
                ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-400 font-bold shadow-[0_0_10px_rgba(6,182,212,0.15)]" 
                : "bg-[#121214]/60 border-transparent text-zinc-400 hover:text-[#E4E4E7] hover:bg-zinc-800"
            )}
          >
            <Database className="w-4 h-4" /> Historial Conexiones
          </button>
          <button
            onClick={() => setActiveTab('network')}
            className={cn(
              "px-4 py-2.5 rounded-xl text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer flex items-center gap-2 border",
              activeTab === 'network' 
                ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-400 font-bold shadow-[0_0_10px_rgba(6,182,212,0.15)]" 
                : "bg-[#121214]/60 border-transparent text-zinc-400 hover:text-[#E4E4E7] hover:bg-zinc-800"
            )}
          >
            <Radio className="w-4 h-4" /> Gestión de Red
          </button>
          <button
            onClick={() => setActiveTab('telegram')}
            className={cn(
              "px-4 py-2.5 rounded-xl text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer flex items-center gap-2 border",
              activeTab === 'telegram' 
                ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-400 font-bold shadow-[0_0_10px_rgba(6,182,212,0.15)]" 
                : "bg-[#121214]/60 border-transparent text-zinc-400 hover:text-[#E4E4E7] hover:bg-zinc-800"
            )}
          >
            <Bot className="w-4 h-4" /> Bot de Telegram
          </button>
          <button
            onClick={() => setActiveTab('installer')}
            className={cn(
              "px-4 py-2.5 rounded-xl text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer flex items-center gap-2 border",
              activeTab === 'installer' 
                ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-400 font-bold shadow-[0_0_10px_rgba(6,182,212,0.15)]" 
                : "bg-[#121214]/60 border-transparent text-zinc-400 hover:text-[#E4E4E7] hover:bg-zinc-800"
            )}
          >
            <FileCode className="w-4 h-4" /> Script Instalador
          </button>
        </div>

        {/* Content Stages */}
        <div className="min-h-[500px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'vps' && (
                <VpsDashboard
                  users={users}
                  sessions={sessions}
                  metrics={metrics}
                  ports={ports}
                  onAddUser={handleAddUser}
                  onResetHwid={handleResetHwid}
                  onAddLog={addLog}
                  onDisconnectSession={handleDisconnectSession}
                />
              )}

              {activeTab === 'users' && (
                <UsersHwidManager
                  users={users}
                  sessions={sessions}
                  onAddUser={handleAddUser}
                  onDeleteUser={handleDeleteUser}
                  onResetHwid={handleResetHwid}
                  onToggleHwidRequired={handleToggleHwidRequired}
                  onUpdateUserStatus={handleUpdateUserStatus}
                  onAddSession={handleAddSession}
                  onAddLog={addLog}
                  onAddConnectionLog={handleAddConnectionLog}
                />
              )}

              {activeTab === 'history' && (
                <ConnectionHistory
                  logs={connectionLogs}
                  onClearLogs={handleClearConnectionLogs}
                  onAddLog={addLog}
                />
              )}

              {activeTab === 'network' && (
                <NetworkConfig
                  ports={ports}
                  onUpdatePort={handleUpdatePort}
                  onAddLog={addLog}
                />
              )}

              {activeTab === 'telegram' && (
                <TelegramBotSim
                  users={users}
                  onAddUser={handleAddUser}
                  onResetHwid={handleResetHwid}
                  onAddLog={addLog}
                />
              )}

              {activeTab === 'installer' && (
                <InstallerScript ports={ports} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Persistent Bottom Console Audit Log */}
        <div className="bg-[#121214] border border-[#27272A] rounded-xl overflow-hidden shadow-xl mt-6">
          <div className="px-5 py-3 border-b border-[#27272A] bg-[#0E0E10] flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5 font-mono">
              <Terminal className="w-4 h-4 text-cyan-400" /> Registro de Seguridad y Eventos VPS
            </h3>
            <span className="text-[10px] text-zinc-500 font-mono font-semibold uppercase tracking-wider">Últimas conexiones y bloqueos HWID</span>
          </div>
          <div className="bg-[#0A0A0B] p-4 h-32 overflow-y-auto font-mono text-xs text-zinc-400 space-y-1 scrollbar-thin select-text">
            {logs.map((log, idx) => (
              <div key={idx} className={cn(
                "hover:bg-zinc-800/25 px-2 py-0.5 rounded transition-colors",
                log.includes('Fallo') || log.includes('Bloqueo') || log.includes('eliminada') ? "text-rose-400" :
                log.includes('Conectado') || log.includes('enlazado') || log.includes('éxito') ? "text-emerald-400" :
                log.includes('SISTEMA') ? "text-cyan-400" : "text-zinc-400"
              )}>
                {log}
              </div>
            ))}
          </div>
        </div>

      </main>

      {/* Humble Footer */}
      <footer className="border-t border-[#27272A] py-6 bg-[#0E0E10] mt-auto">
        <div className="max-w-7xl mx-auto px-4 md:px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-[11px] text-zinc-500 font-mono font-semibold tracking-wider uppercase">
            SISTEMA: <span className="text-zinc-400">v2.0.4-stable</span> &bull; BASE DE DATOS: <span className="text-zinc-400 font-mono">SQLite (Lightweight)</span>
          </div>
          <div className="text-[11px] text-zinc-500 font-mono">
            Creado en Google AI Studio &bull; 01100100 01110100 01110101 01101110 01101110 01100101 01101100
          </div>
        </div>
      </footer>

    </div>
  );
}
