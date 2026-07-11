'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Radio, Shield, Power, Server, Settings2, HelpCircle, 
  ArrowRight, Cpu, Smartphone, Globe, ToggleLeft, ToggleRight, 
  RefreshCw, CheckCircle, Wifi, Flame, Laptop 
} from 'lucide-react';
import { cn } from '../lib/utils';

interface NetworkConfigProps {
  ports: Record<string, number>;
  onUpdatePort: (service: string, port: number) => void;
  onAddLog: (logText: string) => void;
}

export default function NetworkConfig({
  ports,
  onUpdatePort,
  onAddLog
}: NetworkConfigProps) {
  // Service status toggles
  const [services, setServices] = useState<Record<string, { enabled: boolean; desc: string; protocol: string }>>({
    dtunnel: { enabled: true, desc: 'Túnel primario de alto rendimiento con validación HWID', protocol: 'Dtunnel' },
    ssh: { enabled: true, desc: 'Acceso SSH estándar para terminales y redirección SOCKS', protocol: 'SSH / Direct' },
    httpCustom: { enabled: true, desc: 'Soporte de campo extra HWID para apps cliente como HTTP Custom', protocol: 'HTTP Custom' },
    vmess: { enabled: false, desc: 'Túnel V2Ray VMess con encriptación avanzada de paquetes', protocol: 'VMess (V2Ray)' },
    shadowsocks: { enabled: true, desc: 'Proxy Shadowsocks liviano de alto rendimiento', protocol: 'Shadowsocks' },
    socks5: { enabled: true, desc: 'Servicio SOCKS5 directo para navegadores y scripts Python', protocol: 'SOCKS5 Direct' },
  });

  const [inputPorts, setInputPorts] = useState({ ...ports });
  const [restarting, setRestarting] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleToggle = (serviceKey: string) => {
    setServices(prev => {
      const updated = {
        ...prev,
        [serviceKey]: {
          ...prev[serviceKey],
          enabled: !prev[serviceKey].enabled
        }
      };
      onAddLog(`Panel de Red: Servicio '${serviceKey}' cambiado a ${updated[serviceKey].enabled ? 'ACTIVO' : 'INACTIVO'}`);
      return updated;
    });
  };

  const handlePortChange = (serviceKey: string, value: string) => {
    const portNum = parseInt(value) || 0;
    setInputPorts(prev => ({
      ...prev,
      [serviceKey]: portNum
    }));
  };

  const handleSaveAndRestart = () => {
    setRestarting(true);
    setSaved(false);
    onAddLog('Panel de Red: Solicitando reinicio completo de servicios de túnel...');

    setTimeout(() => {
      // Apply ports
      Object.entries(inputPorts).forEach(([key, val]) => {
        onUpdatePort(key, val);
      });
      setRestarting(false);
      setSaved(true);
      onAddLog('Panel de Red: Puertos actualizados y demonios reiniciados con éxito.');
      
      setTimeout(() => setSaved(false), 3000);
    }, 1500);
  };

  return (
    <div className="space-y-8">
      
      {/* Topology Diagram (Bento visualizer) */}
      <div className="bg-[#121214] border border-[#27272A] rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
        <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-2 mb-4">
          <Wifi className="w-4 h-4 text-cyan-400 filter drop-shadow-[0_0_6px_rgba(6,182,212,0.4)]" /> Flujo de Autenticación & Red (Zero-Trust)
        </h3>

        {/* Visual pipeline */}
        <div className="relative flex flex-col md:flex-row items-center justify-between gap-6 py-6 border border-[#27272A]/50 bg-[#0A0A0B]/40 rounded-xl px-4 md:px-8">
          
          {/* Node 1: Client App */}
          <div className="flex flex-col items-center text-center z-10 w-full md:w-1/4">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-2">
              <Laptop className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-zinc-200">Cliente / HTTP Custom</span>
            <span className="text-[10px] text-zinc-500 font-mono mt-1 font-bold">user + pass + hwid</span>
          </div>

          {/* Arrow */}
          <div className="hidden md:block text-zinc-600 animate-pulse">
            <ArrowRight className="w-5 h-5" />
          </div>

          {/* Node 2: Firewall Port Check */}
          <div className="flex flex-col items-center text-center z-10 w-full md:w-1/4">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mb-2">
              <Flame className="w-6 h-6 animate-pulse" />
            </div>
            <span className="text-xs font-bold text-zinc-200">VPS Firewall (Iptables)</span>
            <span className="text-[10px] text-zinc-500 font-mono mt-1 font-bold">Filtro de Puertos Activos</span>
          </div>

          {/* Arrow */}
          <div className="hidden md:block text-zinc-600 animate-pulse">
            <ArrowRight className="w-5 h-5" />
          </div>

          {/* Node 3: Dtunnel Daemon (Authentication) */}
          <div className="flex flex-col items-center text-center z-10 w-full md:w-1/4">
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-2">
              <Shield className="w-6 h-6 animate-pulse" />
            </div>
            <span className="text-xs font-bold text-zinc-200">Dtunnel Core Validator</span>
            <span className="text-[10px] text-amber-400 font-mono mt-1 font-bold">Verificación HWID DB</span>
          </div>

          {/* Arrow */}
          <div className="hidden md:block text-zinc-600 animate-pulse">
            <ArrowRight className="w-5 h-5" />
          </div>

          {/* Node 4: Secured Internet */}
          <div className="flex flex-col items-center text-center z-10 w-full md:w-1/4">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-2">
              <Globe className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-zinc-200">Conexión Segura</span>
            <span className="text-[10px] text-emerald-400 font-mono mt-1 font-bold">Libre de Bloqueos</span>
          </div>

        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Services & Toggles (Col 2) */}
        <div className="lg:col-span-2 bg-[#121214] border border-[#27272A] rounded-2xl shadow-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#27272A] bg-[#121214]/50">
            <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-2">
              <Settings2 className="w-4 h-4 text-cyan-400" /> Servicios y Puertos VPS
            </h3>
          </div>

          <div className="p-5 divide-y divide-[#27272A]">
            {Object.entries(services).map(([key, svc]) => (
              <div key={key} className="py-4 first:pt-0 last:pb-0 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-zinc-200">{svc.protocol}</span>
                    <span className={cn(
                      "text-[9px] font-bold px-1.5 py-0.5 rounded-md font-mono",
                      svc.enabled 
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/10" 
                        : "bg-[#0A0A0B] text-zinc-500 border border-[#27272A]"
                    )}>
                      {svc.enabled ? 'ACTIVO' : 'DESACTIVADO'}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 font-sans">{svc.desc}</p>
                </div>

                <div className="flex items-center gap-4">
                  {/* Port input field */}
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-zinc-500 font-mono font-bold uppercase tracking-wider">Puerto:</span>
                    <input
                      type="number"
                      disabled={!svc.enabled}
                      value={inputPorts[key as keyof typeof inputPorts]}
                      onChange={(e) => handlePortChange(key, e.target.value)}
                      className={cn(
                        "w-20 px-2.5 py-1 bg-[#0A0A0B] border border-[#27272A] rounded-lg text-sm text-center font-mono focus:outline-none focus:border-cyan-500 text-white transition-colors",
                        !svc.enabled && "opacity-40 cursor-not-allowed"
                      )}
                    />
                  </div>

                  {/* Switch toggle */}
                  <button
                    onClick={() => handleToggle(key)}
                    className="text-zinc-400 hover:text-white transition-colors cursor-pointer"
                  >
                    {svc.enabled ? (
                      <ToggleRight className="w-8 h-8 text-cyan-400 filter drop-shadow-[0_0_4px_rgba(6,182,212,0.3)]" />
                    ) : (
                      <ToggleLeft className="w-8 h-8 text-zinc-600" />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Global Settings Actions (Col 1) */}
        <div className="bg-[#121214] border border-[#27272A] rounded-2xl p-5 shadow-xl flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-2 border-b border-[#27272A] pb-3">
              <Server className="w-4 h-4 text-amber-400" /> Control del Demonio
            </h3>

            <div className="text-xs text-zinc-400 leading-relaxed font-sans">
              El panel central sincroniza las reglas de bloqueo HWID y puertos de forma atómica en todos los servicios de túnel (Dtunnel, Shadowsocks, VMess, SSH, etc.). 
            </div>

            <div className="bg-[#0A0A0B] border border-[#27272A]/60 p-3.5 rounded-xl space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-500 font-mono font-bold">Base de Datos</span>
                <span className="text-emerald-400 font-mono font-bold">Sincronizada</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-500 font-mono font-bold">Políticas de HWID</span>
                <span className="text-emerald-400 font-mono font-bold">Carga Dinámica</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-500 font-mono font-bold">Último Reinicio</span>
                <span className="text-zinc-400 font-mono font-bold">Hace 12 horas</span>
              </div>
            </div>
          </div>

          <div className="pt-6 space-y-3">
            <button
              onClick={handleSaveAndRestart}
              disabled={restarting}
              className="w-full py-2.5 bg-cyan-500 hover:bg-cyan-400 disabled:bg-cyan-700 disabled:text-zinc-500 text-slate-950 font-bold text-sm rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 shadow-[0_0_8px_rgba(6,182,212,0.5)]"
            >
              <RefreshCw className={cn("w-4 h-4", restarting && "animate-spin")} />
              {restarting ? 'Reiniciando Demonios...' : 'Guardar y Reiniciar Red'}
            </button>

            {saved && (
              <div className="flex items-center gap-2 justify-center text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 p-2 rounded-xl font-bold font-sans">
                <CheckCircle className="w-4 h-4" /> Configuración Guardada con Éxito
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
