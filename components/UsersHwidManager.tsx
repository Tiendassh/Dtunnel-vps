'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, Key, Shield, ShieldAlert, ShieldCheck, CheckCircle2, AlertCircle, Trash2, 
  UserPlus, RefreshCw, Smartphone, KeyRound, Clock, Eye, EyeOff, Search, Settings2, Globe 
} from 'lucide-react';
import { TunnelUser, SessionLog, ProtocolType } from '../types/panel';
import { cn } from '../lib/utils';

interface UsersHwidManagerProps {
  users: TunnelUser[];
  sessions: SessionLog[];
  onAddUser: (username: string, pass: string, hwid: string, expiresAt: string, protocols: ProtocolType[], maxDevices: number) => void;
  onDeleteUser: (userId: string) => void;
  onResetHwid: (userId: string) => void;
  onToggleHwidRequired: (userId: string) => void;
  onUpdateUserStatus: (userId: string, status: 'Active' | 'Expired' | 'Suspended') => void;
  onAddSession: (session: Omit<SessionLog, 'id' | 'connectedAt' | 'bytesSent' | 'bytesReceived' | 'status'>) => void;
  onAddLog: (logText: string) => void;
  onAddConnectionLog: (username: string, protocol: string, hwid: string, status: 'Success' | 'Failure', ip: string, detail: string) => void;
}

export default function UsersHwidManager({
  users,
  sessions,
  onAddUser,
  onDeleteUser,
  onResetHwid,
  onToggleHwidRequired,
  onUpdateUserStatus,
  onAddSession,
  onAddLog,
  onAddConnectionLog
}: UsersHwidManagerProps) {
  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  
  // New User Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newHwid, setNewHwid] = useState('');
  const [newHwidRequired, setNewHwidRequired] = useState(true);
  const [newMaxDevices, setNewMaxDevices] = useState(1);
  const [newExpiresAt, setNewExpiresAt] = useState('2026-12-31');
  const [selectedProtocols, setSelectedProtocols] = useState<ProtocolType[]>(['Dtunnel', 'HTTP Custom', 'SSH']);

  // Connection Simulator State
  const [simUsername, setSimUsername] = useState('');
  const [simPassword, setSimPassword] = useState('');
  const [simHwid, setSimHwid] = useState('');
  const [simProtocol, setSimProtocol] = useState<ProtocolType>('Dtunnel');
  const [simIp, setSimIp] = useState('186.43.120.74');
  const [simResult, setSimResult] = useState<{
    success: boolean;
    message: string;
    detail?: string;
  } | null>(null);

  // Toggle protocol checkbox
  const toggleProtocolSelection = (proto: ProtocolType) => {
    if (selectedProtocols.includes(proto)) {
      setSelectedProtocols(prev => prev.filter(p => p !== proto));
    } else {
      setSelectedProtocols(prev => [...prev, proto]);
    }
  };

  const handleCreateUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUsername.trim()) return;

    onAddUser(
      newUsername.trim(),
      newPassword.trim() || 'pass123',
      newHwid.trim(),
      newExpiresAt,
      selectedProtocols,
      newMaxDevices
    );

    // Reset Form
    setNewUsername('');
    setNewPassword('');
    setNewHwid('');
    setNewMaxDevices(1);
    setShowAddForm(false);
    onAddLog(`Panel Web: Nuevo usuario registrado '${newUsername}' con HWID ${newHwid ? 'predefinido' : 'dinámico'}`);
  };

  const handleSimulateConnection = (e: React.FormEvent) => {
    e.preventDefault();
    setSimResult(null);

    const user = users.find(u => u.username === simUsername);

    if (!user) {
      setSimResult({
        success: false,
        message: 'Acceso Denegado',
        detail: 'El nombre de usuario especificado no existe en el servidor VPS.'
      });
      onAddLog(`Fallo de Autenticación: Usuario '${simUsername}' no existe (IP: ${simIp})`);
      onAddConnectionLog(simUsername || 'unknown_client', simProtocol, simHwid, 'Failure', simIp, 'El nombre de usuario especificado no existe en el servidor VPS.');
      return;
    }

    if (user.status === 'Suspended') {
      setSimResult({
        success: false,
        message: 'Acceso Denegado (Cuenta Suspendida)',
        detail: 'Esta cuenta ha sido inhabilitada por el administrador.'
      });
      onAddLog(`Fallo de Autenticación: Cuenta suspendida '${simUsername}' (IP: ${simIp})`);
      onAddConnectionLog(simUsername, simProtocol, simHwid, 'Failure', simIp, 'Acceso Denegado (Cuenta Suspendida por Administrador)');
      return;
    }

    if (user.status === 'Expired') {
      setSimResult({
        success: false,
        message: 'Acceso Denegado (Cuenta Expirada)',
        detail: `La validez de esta cuenta expiró el ${user.expiresAt}.`
      });
      onAddLog(`Fallo de Autenticación: Cuenta expirada '${simUsername}' (IP: ${simIp})`);
      onAddConnectionLog(simUsername, simProtocol, simHwid, 'Failure', simIp, `Acceso Denegado (Cuenta Expirada el ${user.expiresAt})`);
      return;
    }

    if (simPassword !== user.password) {
      setSimResult({
        success: false,
        message: 'Acceso Denegado',
        detail: 'La clave de acceso ingresada es incorrecta.'
      });
      onAddLog(`Fallo de Autenticación: Clave inválida para '${simUsername}' (IP: ${simIp})`);
      onAddConnectionLog(simUsername, simProtocol, simHwid, 'Failure', simIp, 'La clave de acceso ingresada es incorrecta.');
      return;
    }

    if (!user.protocols.includes(simProtocol)) {
      setSimResult({
        success: false,
        message: 'Acceso Denegado (Protocolo No Autorizado)',
        detail: `Esta cuenta no tiene habilitado el acceso para el protocolo ${simProtocol}.`
      });
      onAddLog(`Fallo de Autenticación: Protocolo ${simProtocol} no habilitado para '${simUsername}'`);
      onAddConnectionLog(simUsername, simProtocol, simHwid, 'Failure', simIp, `Protocolo ${simProtocol} no autorizado para esta cuenta.`);
      return;
    }

    // HWID Authentication Engine
    if (user.hwidRequired) {
      if (!simHwid) {
        setSimResult({
          success: false,
          message: 'Acceso Denegado (Falta HWID)',
          detail: 'Este protocolo requiere el parámetro extra de identificación de hardware (HWID).'
        });
        onAddLog(`Fallo de Autenticación: Intento de conexión sin HWID por '${simUsername}'`);
        onAddConnectionLog(simUsername, simProtocol, '', 'Failure', simIp, 'Falta de identificación de hardware (HWID requerido).');
        return;
      }

      if (!user.hwid) {
        // Dynamic binding: First connection binds the HWID automatically!
        user.hwid = simHwid; // Bind inside store
        onAddLog(`Registro HWID: Dispositivo de hardware enlazado automáticamente a '${simUsername}' -> [${simHwid}]`);
      } else if (user.hwid !== simHwid) {
        setSimResult({
          success: false,
          message: 'Fallo de Bloqueo HWID',
          detail: `Este equipo no está autorizado. Registrado con el HWID: ${user.hwid}. HWID enviado: ${simHwid}.`
        });
        onAddLog(`Bloqueo HWID: '${simUsername}' intentó conectarse desde equipo no autorizado [${simHwid}]`);
        onAddConnectionLog(simUsername, simProtocol, simHwid, 'Failure', simIp, `Fallo de Bloqueo HWID. Esperado: ${user.hwid}`);
        return;
      }
    }

    // Concurrent devices limit check
    const currentSessions = sessions.filter(s => s.username === user.username && s.status === 'Connected');
    if (currentSessions.length >= user.maxDevices) {
      setSimResult({
        success: false,
        message: 'Límite de Dispositivos Excedido',
        detail: `Esta cuenta ya tiene el máximo permitido de ${user.maxDevices} sesiones activas simultáneas.`
      });
      onAddLog(`Límite Excedido: '${simUsername}' rechazado por límite de dispositivos (${user.maxDevices})`);
      onAddConnectionLog(simUsername, simProtocol, simHwid, 'Failure', simIp, `Límite de Dispositivos Excedido (Máx: ${user.maxDevices})`);
      return;
    }

    // Successful Auth!
    setSimResult({
      success: true,
      message: 'Conexión Exitosa',
      detail: `Autenticación aprobada para ${user.username} mediante el protocolo ${simProtocol}.`
    });

    onAddSession({
      username: user.username,
      protocol: simProtocol,
      ip: simIp,
      hwid: user.hwidRequired ? simHwid : 'SINF-HWID-BYPASS'
    });

    onAddLog(`Túnel Conectado: '${simUsername}' conectado vía ${simProtocol} (IP: ${simIp}, HWID: ${simHwid || 'None'})`);
    onAddConnectionLog(simUsername, simProtocol, user.hwidRequired ? simHwid : 'SINF-HWID-BYPASS', 'Success', simIp, 'Autenticación aprobada y túnel establecido.');
  };

  const filteredUsers = users.filter(user => 
    user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (user.hwid && user.hwid.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-8">
      
      {/* Search and Action Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#121214] border border-[#27272A] p-4 rounded-2xl shadow-lg">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-zinc-500" />
          <input
            type="text"
            placeholder="Buscar por usuario o HWID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-[#0A0A0B] border border-[#27272A] rounded-xl text-sm text-[#E4E4E7] placeholder-zinc-500 focus:outline-none focus:border-cyan-500 transition-colors"
          />
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 rounded-xl font-bold text-sm transition-all cursor-pointer shadow-[0_0_8px_rgba(6,182,212,0.5)]"
        >
          <UserPlus className="w-4 h-4" /> Registrar Cuenta VPS
        </button>
      </div>

      {/* Add User Expandable Form */}
      <AnimatePresence>
        {showAddForm && (
          <motion.form
            onSubmit={handleCreateUserSubmit}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="bg-[#121214] border border-[#27272A] p-6 rounded-2xl shadow-xl space-y-4 overflow-hidden"
          >
            <div className="flex items-center justify-between border-b border-[#27272A] pb-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-cyan-400 filter drop-shadow-[0_0_6px_rgba(6,182,212,0.4)]" /> Nuevo Usuario VPS
              </h3>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="text-zinc-500 hover:text-[#E4E4E7] text-xs font-semibold uppercase tracking-wider cursor-pointer"
              >
                Cancelar
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-[10px] text-zinc-500 mb-1 font-mono font-bold tracking-wider uppercase">USUARIO</label>
                <input
                  type="text"
                  required
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  placeholder="ej. pedro_socks"
                  className="w-full px-3 py-2 bg-[#0A0A0B] border border-[#27272A] rounded-xl text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-cyan-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-[10px] text-zinc-500 mb-1 font-mono font-bold tracking-wider uppercase">CLAVE / CONTRASEÑA</label>
                <input
                  type="text"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="ej. secreta99"
                  className="w-full px-3 py-2 bg-[#0A0A0B] border border-[#27272A] rounded-xl text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-cyan-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-[10px] text-zinc-500 mb-1 font-mono font-bold tracking-wider uppercase">HWID (OPCIONAL)</label>
                <input
                  type="text"
                  value={newHwid}
                  onChange={(e) => setNewHwid(e.target.value)}
                  placeholder="Dejar vacío para registrar al primer acceso"
                  className="w-full px-3 py-2 bg-[#0A0A0B] border border-[#27272A] rounded-xl text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-cyan-500 transition-all font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div>
                <label className="block text-[10px] text-zinc-500 mb-1 font-mono font-bold tracking-wider uppercase">FECHA EXPIRACIÓN</label>
                <input
                  type="date"
                  value={newExpiresAt}
                  onChange={(e) => setNewExpiresAt(e.target.value)}
                  className="w-full px-3 py-2 bg-[#0A0A0B] border border-[#27272A] rounded-xl text-sm text-white focus:outline-none focus:border-cyan-500 transition-all font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] text-zinc-500 mb-1 font-mono font-bold tracking-wider uppercase">LÍMITE DE DISPOSITIVOS</label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={newMaxDevices}
                  onChange={(e) => setNewMaxDevices(parseInt(e.target.value) || 1)}
                  className="w-full px-3 py-2 bg-[#0A0A0B] border border-[#27272A] rounded-xl text-sm text-white focus:outline-none focus:border-cyan-500 transition-all font-mono"
                />
              </div>

              <div className="flex items-center gap-2 h-full pt-4">
                <input
                  type="checkbox"
                  id="hwid_req"
                  checked={newHwidRequired}
                  onChange={(e) => setNewHwidRequired(e.target.checked)}
                  className="rounded border-[#27272A] bg-[#0A0A0B] text-cyan-500 focus:ring-cyan-500/20 w-4.5 h-4.5 cursor-pointer"
                />
                <label htmlFor="hwid_req" className="text-sm text-zinc-300 font-sans cursor-pointer select-none font-medium">
                  Requerir bloqueo HWID
                </label>
              </div>
            </div>

            {/* Protocol Multi-Select */}
            <div className="pt-2">
              <label className="block text-[10px] text-zinc-500 mb-2 font-mono font-bold tracking-wider uppercase">PROTOCOLOS AUTORIZADOS</label>
              <div className="flex flex-wrap gap-2">
                {(['Dtunnel', 'SSH', 'HTTP Custom', 'VMess', 'Shadowsocks', 'SOCKS5'] as ProtocolType[]).map((proto) => {
                  const active = selectedProtocols.includes(proto);
                  return (
                    <button
                      key={proto}
                      type="button"
                      onClick={() => toggleProtocolSelection(proto)}
                      className={cn(
                        "px-3 py-1.5 rounded-lg border text-xs font-bold transition-all cursor-pointer",
                        active 
                          ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-400" 
                          : "bg-[#0A0A0B] border-[#27272A] text-zinc-500 hover:text-zinc-400"
                      )}
                    >
                      {proto}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-3 flex justify-end">
              <button
                type="submit"
                className="px-5 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm rounded-xl transition-all cursor-pointer shadow-[0_0_8px_rgba(6,182,212,0.5)]"
              >
                Guardar Cuenta
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Users Database Table (Span 2) */}
        <div className="xl:col-span-2 bg-[#121214] border border-[#27272A] rounded-2xl overflow-hidden shadow-xl">
          <div className="px-5 py-4 border-b border-[#27272A] bg-[#121214]/50">
            <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-2">
              <Users className="w-4 h-4 text-cyan-400 filter drop-shadow-[0_0_6px_rgba(6,182,212,0.4)]" /> Base de Datos de Usuarios VPS ({filteredUsers.length})
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse font-sans">
              <thead>
                <tr className="border-b border-[#27272A] text-zinc-500 text-[10px] font-bold uppercase tracking-wider">
                  <th className="py-3 px-4">Usuario / Clave</th>
                  <th className="py-3 px-4 text-center">HWID Autenticado</th>
                  <th className="py-3 px-4">Protocolos Habilitados</th>
                  <th className="py-3 px-4 text-center">Estado / Expiración</th>
                  <th className="py-3 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#27272A]/40">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-zinc-800/10 text-sm transition-colors">
                    <td className="py-4.5 px-4">
                      <div className="font-bold text-zinc-200">{user.username}</div>
                      <div className="text-xs text-zinc-500 flex items-center gap-1 font-mono mt-0.5">
                        <Key className="w-3 h-3 text-cyan-400" /> {user.password}
                      </div>
                    </td>
                    <td className="py-4.5 px-4 text-center">
                      <div className="flex flex-col items-center gap-1">
                        <button
                          onClick={() => onToggleHwidRequired(user.id)}
                          className={cn(
                            "px-2.5 py-0.5 rounded-full text-[10px] font-bold border transition-all cursor-pointer",
                            user.hwidRequired
                              ? "bg-amber-500/10 border-amber-500/20 text-amber-400"
                              : "bg-[#0A0A0B] border border-[#27272A] text-zinc-500"
                          )}
                        >
                          HWID: {user.hwidRequired ? 'ACTIVADO' : 'EXCLUIDO'}
                        </button>
                        {user.hwidRequired && (
                          <div className="font-mono text-[11px] text-zinc-400 mt-1 select-all">
                            {user.hwid ? (
                              <span className="bg-[#0A0A0B] px-1.5 py-0.5 rounded border border-[#27272A]">{user.hwid}</span>
                            ) : (
                              <span className="text-amber-500/80 italic font-sans text-[10px]">Esperando enlace...</span>
                            )}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="py-4.5 px-4">
                      <div className="flex flex-wrap gap-1 max-w-[200px]">
                        {user.protocols.map((proto) => (
                          <span key={proto} className="text-[10px] bg-[#0A0A0B] border border-[#27272A] text-zinc-300 px-1.5 py-0.5 rounded font-mono font-semibold">
                            {proto}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-4.5 px-4 text-center">
                      <div className="flex flex-col items-center">
                        <select
                          value={user.status}
                          onChange={(e) => onUpdateUserStatus(user.id, e.target.value as any)}
                          className={cn(
                            "text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#0A0A0B] border outline-none cursor-pointer",
                            user.status === 'Active' && "text-emerald-400 border-emerald-500/20",
                            user.status === 'Expired' && "text-rose-400 border-rose-500/20",
                            user.status === 'Suspended' && "text-amber-400 border-amber-500/20"
                          )}
                        >
                          <option value="Active">Activo</option>
                          <option value="Expired">Expirado</option>
                          <option value="Suspended">Suspendido</option>
                        </select>
                        <span className="text-[10px] text-zinc-500 font-mono mt-1 flex items-center gap-1 font-semibold">
                          <Clock className="w-3 h-3 text-zinc-600" /> {user.expiresAt}
                        </span>
                      </div>
                    </td>
                    <td className="py-4.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {user.hwidRequired && user.hwid && (
                          <button
                            onClick={() => onResetHwid(user.id)}
                            title="Resetear HWID para enlazar un nuevo dispositivo"
                            className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20 hover:bg-amber-500/20 transition-all cursor-pointer text-xs flex items-center gap-1 font-bold"
                          >
                            <Smartphone className="w-3.5 h-3.5" /> Reset HWID
                          </button>
                        )}
                        <button
                          onClick={() => onDeleteUser(user.id)}
                          title="Eliminar usuario"
                          className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20 hover:bg-rose-500/20 transition-all cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* HWID Connection Simulator (Col 1) */}
        <div className="bg-[#121214] border border-[#27272A] rounded-2xl shadow-xl flex flex-col overflow-hidden">
          <div className="px-5 py-4 border-b border-[#27272A] bg-[#121214]/50">
            <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-amber-400 filter drop-shadow-[0_0_6px_rgba(245,158,11,0.4)]" /> Simulador de Conexión HWID
            </h3>
          </div>

          <form onSubmit={handleSimulateConnection} className="p-5 space-y-4 flex-1 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="text-xs text-zinc-400">
                Prueba la lógica de autenticación VPS del lado del cliente. Envía credenciales y firma de HWID para simular acceso seguro.
              </div>

              <div>
                <label className="block text-[10px] text-zinc-500 mb-1 font-mono font-bold tracking-wider uppercase">USUARIO</label>
                <select
                  required
                  value={simUsername}
                  onChange={(e) => {
                    setSimUsername(e.target.value);
                    const selected = users.find(u => u.username === e.target.value);
                    if (selected) {
                      setSimPassword(selected.password || '');
                      setSimHwid(selected.hwid || '9F8D-7A6B-5C4E-3D2F'); // Default fill to test matching
                    }
                  }}
                  className="w-full px-3 py-2 bg-[#0A0A0B] border border-[#27272A] rounded-xl text-sm text-[#E4E4E7] outline-none focus:border-cyan-500 transition-all cursor-pointer"
                >
                  <option value="">-- Seleccionar Usuario --</option>
                  {users.map(u => (
                    <option key={u.id} value={u.username} className="bg-[#121214] text-[#E4E4E7]">{u.username} ({u.status})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] text-zinc-500 mb-1 font-mono font-bold tracking-wider uppercase">CONTRASEÑA ENVIADA</label>
                <input
                  type="text"
                  required
                  value={simPassword}
                  onChange={(e) => setSimPassword(e.target.value)}
                  placeholder="ej. password"
                  className="w-full px-3 py-2 bg-[#0A0A0B] border border-[#27272A] rounded-xl text-sm text-white focus:outline-none focus:border-cyan-500 transition-all font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-zinc-500 mb-1 font-mono font-bold tracking-wider uppercase">PROTOCOL</label>
                  <select
                    value={simProtocol}
                    onChange={(e) => setSimProtocol(e.target.value as ProtocolType)}
                    className="w-full px-2 py-2 bg-[#0A0A0B] border border-[#27272A] rounded-xl text-xs text-slate-200 outline-none focus:border-cyan-500 cursor-pointer"
                  >
                    <option value="Dtunnel" className="bg-[#121214]">Dtunnel (Core)</option>
                    <option value="HTTP Custom" className="bg-[#121214]">HTTP Custom</option>
                    <option value="SSH" className="bg-[#121214]">SSH Estándar</option>
                    <option value="VMess" className="bg-[#121214]">VMess (V2Ray)</option>
                    <option value="Shadowsocks" className="bg-[#121214]">Shadowsocks</option>
                    <option value="SOCKS5" className="bg-[#121214]">SOCKS5</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] text-zinc-500 mb-1 font-mono font-bold tracking-wider uppercase">IP SIMULADA</label>
                  <input
                    type="text"
                    required
                    value={simIp}
                    onChange={(e) => setSimIp(e.target.value)}
                    className="w-full px-2 py-2 bg-[#0A0A0B] border border-[#27272A] rounded-xl text-xs text-[#E4E4E7] focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-[10px] text-zinc-500 font-mono font-bold tracking-wider uppercase">HWID ENVIADO (HARDWARE ID)</label>
                  <button 
                    type="button"
                    onClick={() => {
                      const list = ['A1B2-C3D4-E5F6-G7H8', '9F8D-7A6B-5C4E-3D2F', '8F5G-1H3J-9K2L-6M4N', 'ERR0-MALO-DISP-0000'];
                      setSimHwid(list[Math.floor(Math.random() * list.length)]);
                    }}
                    className="text-[10px] text-cyan-400 hover:underline cursor-pointer font-semibold"
                  >
                    Generar aleatorio
                  </button>
                </div>
                <input
                  type="text"
                  required
                  value={simHwid}
                  onChange={(e) => setSimHwid(e.target.value)}
                  placeholder="ej. 9F8D-7A6B-5C4E-3D2F"
                  className="w-full px-3 py-2 bg-[#0A0A0B] border border-[#27272A] rounded-xl text-sm text-white focus:outline-none focus:border-cyan-500 transition-all font-mono"
                />
              </div>
            </div>

            <div className="pt-4 space-y-4">
              <button
                type="submit"
                className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-[0_0_8px_rgba(245,158,11,0.5)]"
              >
                <ShieldCheck className="w-4 h-4" /> Probar Autenticación
              </button>

              <AnimatePresence>
                {simResult && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className={cn(
                      "p-3.5 rounded-xl border text-xs leading-relaxed font-sans flex items-start gap-3",
                      simResult.success 
                        ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-300" 
                        : "bg-rose-500/10 border-rose-500/20 text-rose-300"
                    )}
                  >
                    {simResult.success ? (
                      <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <div className="font-bold text-sm">{simResult.message}</div>
                      <div className="text-zinc-400 mt-1 font-sans">{simResult.detail}</div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </form>
        </div>

      </div>

    </div>
  );
}
