'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Database, Search, FileDown, Trash2, ShieldCheck, ShieldAlert, 
  Filter, Calendar, Network, ArrowUpDown, User, Clock, Smartphone, Globe
} from 'lucide-react';
import { ConnectionHistoryLog } from '../types/panel';
import { cn } from '../lib/utils';

interface ConnectionHistoryProps {
  logs: ConnectionHistoryLog[];
  onClearLogs: () => void;
  onAddLog: (logText: string) => void;
}

export default function ConnectionHistory({
  logs,
  onClearLogs,
  onAddLog
}: ConnectionHistoryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Success' | 'Failure'>('All');
  const [protocolFilter, setProtocolFilter] = useState<string>('All');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');

  // Get unique protocols for the filter dropdown
  const uniqueProtocols = ['All', ...Array.from(new Set(logs.map(log => log.protocol)))];

  // Filter logs
  const filteredLogs = logs.filter(log => {
    const matchesSearch = 
      log.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.hwid.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.ip.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.detail.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'All' || log.status === statusFilter;
    const matchesProtocol = protocolFilter === 'All' || log.protocol === protocolFilter;

    return matchesSearch && matchesStatus && matchesProtocol;
  });

  // Sort logs
  const sortedLogs = [...filteredLogs].sort((a, b) => {
    const dateA = new Date(a.timestamp).getTime();
    const dateB = new Date(b.timestamp).getTime();
    return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
  });

  // Export to JSON file
  const handleExportJSON = () => {
    if (logs.length === 0) return;
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(logs, null, 2)
    )}`;
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', jsonString);
    downloadAnchor.setAttribute('download', `dtunnel_historial_conexiones_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    onAddLog('SISTEMA: Historial de conexiones exportado como archivo JSON.');
  };

  // Export to plain text log file
  const handleExportTXT = () => {
    if (logs.length === 0) return;
    const txtContent = logs.map(log => {
      const statusSymbol = log.status === 'Success' ? '[OK]' : '[ERROR]';
      return `${log.timestamp} ${statusSymbol} Protocolo: ${log.protocol} | Usuario: ${log.username} | IP: ${log.ip} | HWID: ${log.hwid} | Detalle: ${log.detail}`;
    }).join('\n');

    const txtBlob = `data:text/plain;charset=utf-8,${encodeURIComponent(txtContent)}`;
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', txtBlob);
    downloadAnchor.setAttribute('download', `dtunnel_conexiones_${new Date().toISOString().split('T')[0]}.log`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    onAddLog('SISTEMA: Historial de conexiones exportado como archivo .log estándar.');
  };

  const handleClearWithConfirm = () => {
    if (window.confirm('¿Está seguro de que desea eliminar permanentemente todo el historial de conexiones?')) {
      onClearLogs();
    }
  };

  // Format date elegantly
  const formatLogDate = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleString('es-ES', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });
    } catch {
      return isoString;
    }
  };

  return (
    <div className="space-y-6" id="connection-history-module">
      
      {/* Search, Filter and Actions Toolbar */}
      <div className="bg-[#121214] border border-[#27272A] p-5 rounded-2xl shadow-lg space-y-4" id="history-toolbar">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-cyan-400 filter drop-shadow-[0_0_6px_rgba(6,182,212,0.4)]" />
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-300">Base de Datos de Historial</h3>
              <p className="text-[11px] text-zinc-500 font-semibold font-mono uppercase tracking-widest mt-0.5">
                Total Registrado: {logs.length} registros &bull; Mostrando: {sortedLogs.length}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2" id="toolbar-actions">
            <button
              onClick={handleExportJSON}
              disabled={logs.length === 0}
              id="btn-export-json"
              title="Exportar base de datos a formato JSON"
              className={cn(
                "flex items-center gap-1.5 px-3 py-2 border rounded-xl text-xs font-bold transition-all cursor-pointer",
                logs.length > 0
                  ? "bg-[#0A0A0B] border-[#27272A] hover:border-zinc-700 text-zinc-300 hover:text-white"
                  : "opacity-40 cursor-not-allowed bg-[#0A0A0B]/50 border-zinc-900 text-zinc-600"
              )}
            >
              <FileDown className="w-3.5 h-3.5 text-cyan-400" /> Exportar JSON
            </button>
            <button
              onClick={handleExportTXT}
              disabled={logs.length === 0}
              id="btn-export-txt"
              title="Exportar logs legibles a archivo de texto"
              className={cn(
                "flex items-center gap-1.5 px-3 py-2 border rounded-xl text-xs font-bold transition-all cursor-pointer",
                logs.length > 0
                  ? "bg-[#0A0A0B] border-[#27272A] hover:border-zinc-700 text-zinc-300 hover:text-white"
                  : "opacity-40 cursor-not-allowed bg-[#0A0A0B]/50 border-zinc-900 text-zinc-600"
              )}
            >
              <FileDown className="w-3.5 h-3.5 text-amber-400" /> Descargar .log
            </button>
            <button
              onClick={handleClearWithConfirm}
              disabled={logs.length === 0}
              id="btn-clear-history"
              title="Borrar todos los logs de conexión"
              className={cn(
                "flex items-center gap-1.5 px-3 py-2 border rounded-xl text-xs font-bold transition-all cursor-pointer",
                logs.length > 0
                  ? "bg-rose-500/10 border-rose-500/20 hover:bg-rose-500/20 text-rose-400"
                  : "opacity-40 cursor-not-allowed bg-zinc-900/10 border-zinc-900 text-zinc-600"
              )}
            >
              <Trash2 className="w-3.5 h-3.5" /> Vaciar DB
            </button>
          </div>
        </div>

        {/* Filters Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2 border-t border-[#27272A]/40" id="filters-container">
          {/* Text Search */}
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
            <input
              type="text"
              id="search-history-input"
              placeholder="Buscar por usuario, HWID, IP o detalle..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 bg-[#0A0A0B] border border-[#27272A] rounded-xl text-xs text-[#E4E4E7] placeholder-zinc-500 focus:outline-none focus:border-cyan-500 transition-colors"
            />
          </div>

          {/* Status Filter */}
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <Filter className="w-3 h-3 text-zinc-500" />
              <label htmlFor="filter-status-select" className="text-[10px] text-zinc-500 font-mono font-bold uppercase tracking-wider">Estado</label>
            </div>
            <select
              id="filter-status-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="w-full px-2.5 py-1.5 bg-[#0A0A0B] border border-[#27272A] rounded-xl text-xs text-[#E4E4E7] outline-none focus:border-cyan-500 cursor-pointer"
            >
              <option value="All">Todos los Estados</option>
              <option value="Success">Éxitos (Éxito)</option>
              <option value="Failure">Fallos (Fallo)</option>
            </select>
          </div>

          {/* Protocol Filter */}
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <Network className="w-3 h-3 text-zinc-500" />
              <label htmlFor="filter-protocol-select" className="text-[10px] text-zinc-500 font-mono font-bold uppercase tracking-wider">Protocolo</label>
            </div>
            <select
              id="filter-protocol-select"
              value={protocolFilter}
              onChange={(e) => setProtocolFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-[#0A0A0B] border border-[#27272A] rounded-xl text-xs text-[#E4E4E7] outline-none focus:border-cyan-500 cursor-pointer"
            >
              {uniqueProtocols.map(proto => (
                <option key={proto} value={proto}>
                  {proto === 'All' ? 'Todos los Protocolos' : proto}
                </option>
              ))}
            </select>
          </div>

          {/* Sorting */}
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <ArrowUpDown className="w-3 h-3 text-zinc-500" />
              <label htmlFor="filter-sort-select" className="text-[10px] text-zinc-500 font-mono font-bold uppercase tracking-wider">Orden</label>
            </div>
            <select
              id="filter-sort-select"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as any)}
              className="w-full px-2.5 py-1.5 bg-[#0A0A0B] border border-[#27272A] rounded-xl text-xs text-[#E4E4E7] outline-none focus:border-cyan-500 cursor-pointer"
            >
              <option value="newest">Más recientes primero</option>
              <option value="oldest">Más antiguos primero</option>
            </select>
          </div>
        </div>
      </div>

      {/* Connection Log Table */}
      <div className="bg-[#121214] border border-[#27272A] rounded-2xl overflow-hidden shadow-xl" id="history-table-container">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse font-sans" id="history-table">
            <thead>
              <tr className="border-b border-[#27272A] text-zinc-500 text-[10px] font-bold uppercase tracking-wider">
                <th className="py-3 px-4">Fecha / Hora</th>
                <th className="py-3 px-4">Usuario</th>
                <th className="py-3 px-4 text-center">Protocolo</th>
                <th className="py-3 px-4">HWID Enviado</th>
                <th className="py-3 px-4">IP Origen</th>
                <th className="py-3 px-4">Estado</th>
                <th className="py-3 px-4 text-right">Mensaje / Detalle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#27272A]/40">
              {sortedLogs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-zinc-500">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <Database className="w-10 h-10 text-zinc-700 animate-pulse" />
                      <p className="font-semibold text-zinc-400">No se encontraron registros de conexión</p>
                      <p className="text-xs text-zinc-600">Intenta cambiar los filtros o realizar simulaciones de conexión en la pestaña de Cuentas.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                sortedLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-zinc-800/10 text-xs transition-colors" id={`row-${log.id}`}>
                    <td className="py-3.5 px-4 font-mono text-zinc-400 whitespace-nowrap">
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-zinc-600 shrink-0" />
                        {formatLogDate(log.timestamp)}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-zinc-200">
                      <span className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                        {log.username}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="inline-block px-2 py-0.5 rounded font-mono font-semibold text-[10px] bg-[#0A0A0B] border border-[#27272A] text-zinc-300">
                        {log.protocol}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-zinc-400 select-all max-w-[150px] truncate">
                      {log.hwid ? (
                        <span className="bg-[#0A0A0B] border border-[#27272A] px-1.5 py-0.5 rounded flex items-center gap-1 w-fit">
                          <Smartphone className="w-3 h-3 text-amber-500/70" />
                          {log.hwid}
                        </span>
                      ) : (
                        <span className="text-zinc-600 italic">Ninguno</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-zinc-400">
                      <span className="flex items-center gap-1.5">
                        <Globe className="w-3.5 h-3.5 text-zinc-600 shrink-0" />
                        {log.ip}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      {log.status === 'Success' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold text-[10px]">
                          <ShieldCheck className="w-3 h-3" /> ÉXITO
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20 font-bold text-[10px]">
                          <ShieldAlert className="w-3 h-3" /> FALLO
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right text-zinc-300 font-sans max-w-[220px] truncate" title={log.detail}>
                      {log.detail}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      
    </div>
  );
}
