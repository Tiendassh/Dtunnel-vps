'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, Bot, HelpCircle, UserCheck, Shield, KeyRound, 
  Settings, RefreshCw, Radio, Bell, Terminal, Eye, Sparkles 
} from 'lucide-react';
import { TunnelUser, TelegramMessage, ProtocolType } from '../types/panel';
import { cn } from '../lib/utils';

interface TelegramBotSimProps {
  users: TunnelUser[];
  onAddUser: (username: string, pass: string, hwid: string) => void;
  onResetHwid: (userId: string) => void;
  onAddLog: (logText: string) => void;
}

export default function TelegramBotSim({
  users,
  onAddUser,
  onResetHwid,
  onAddLog
}: TelegramBotSimProps) {
  // Config state
  const [botToken, setBotToken] = useState('748291048:AAHjF_K-zXG3dY9N2s8mU7bLp_7rWp9L8qX');
  const [adminId, setAdminId] = useState('98471203');
  const [alertOnConnect, setAlertOnConnect] = useState(true);
  const [alertOnAuthFailure, setAlertOnAuthFailure] = useState(true);

  // Bot chat simulator
  const [messages, setMessages] = useState<TelegramMessage[]>([
    { id: '1', sender: 'bot', text: '🤖 ¡Hola! Soy el Bot de Administración de Dtunnel VPS.\n\nUsa /help para ver los comandos disponibles para controlar tus cuentas, túneles y bloquear dispositivos por HWID de forma segura.', timestamp: '00:00' }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const text = inputText.trim();
    if (!text) return;

    const userMsgId = Date.now().toString();
    const now = new Date();
    const timestampStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    // Add user message
    setMessages(prev => [...prev, {
      id: userMsgId,
      sender: 'user',
      text,
      timestamp: timestampStr
    }]);
    
    setInputText('');
    setIsTyping(true);

    // Simulate bot thinking and replying
    setTimeout(() => {
      setIsTyping(false);
      const parts = text.split(' ');
      const command = parts[0].toLowerCase();
      let replyText = '';

      switch (command) {
        case '/start':
        case '/help':
          replyText = `📱 *Comandos del Bot de Dtunnel* 📱
━━━━━━━━━━━━━━━━━━━━
/status   - Estado en tiempo real del VPS
/usuarios - Listar cuentas registradas
/add \`[user]\` \`[pass]\` - Crear una cuenta VPS
/reset \`[user]\`  - Resetear candado HWID de un usuario
/ping     - Probar ping de respuesta
━━━━━━━━━━━━━━━━━━━━
_Bot enlazado de forma atómica a la Base de Datos_`;
          break;
        case '/ping':
          replyText = `🏓 *Pong!*
Conexión activa con el VPS Dtunnel Core. Latencia: \`14ms\`.`;
          break;
        case '/status':
          const activeSess = users.filter(u => u.activeSessionsCount > 0).length;
          replyText = `📊 *ESTADO DEL VPS* 📊
━━━━━━━━━━━━━━━━━━━━
• *CPU:* \`42%\` | *RAM:* \`58%\`
• *Tráfico:* \`37.2 MB/s\`
• *Sesiones Dtunnel:* \`${activeSess} activas\`
• *Total Usuarios:* \`${users.length} cuentas\``;
          break;
        case '/usuarios':
          replyText = `👥 *CUENTAS REGISTRADAS* 👥
━━━━━━━━━━━━━━━━━━━━
` + users.map(u => {
            const hwStr = u.hwidRequired ? (u.hwid ? `🔒 \`${u.hwid.slice(0, 9)}...\`` : '🔒 _Espera enlace_') : '🔓 _Libre_';
            const statusEmoji = u.status === 'Active' ? '🟢' : u.status === 'Expired' ? '🔴' : '🟡';
            return `${statusEmoji} *${u.username}* | Vence: \`${u.expiresAt}\`\n  └─ HWID: ${hwStr}`;
          }).join('\n━━━━━━━━━━━━━━━━━━━━\n');
          break;
        case '/add':
          const username = parts[1];
          const password = parts[2] || 'pass999';
          if (!username) {
            replyText = `❌ *Error:* Falta el nombre de usuario.\n\nUso: \`/add [usuario] [clave]\``;
          } else {
            onAddUser(username, password, '');
            replyText = `✅ *Usuario Creado*
━━━━━━━━━━━━━━━━━━━━
• *Usuario:* \`${username}\`
• *Clave:* \`${password}\`
• *HWID:* _Enlace dinámico activo_ (se enlazará automáticamente al primer dispositivo que se conecte).`;
            onAddLog(`Bot de Telegram: Usuario registrado '${username}'`);
          }
          break;
        case '/reset':
          const userToReset = parts[1];
          const target = users.find(u => u.username === userToReset);
          if (!userToReset) {
            replyText = `❌ *Error:* Debe especificar el usuario.\n\nUso: \`/reset [usuario]\``;
          } else if (!target) {
            replyText = `❌ *Error:* El usuario \`${userToReset}\` no existe.`;
          } else {
            onResetHwid(target.id);
            replyText = `🔄 *HWID Reseteado*
El candado de hardware para *${userToReset}* ha sido liberado. El próximo dispositivo que establezca conexión quedará enlazado de forma exclusiva.`;
            onAddLog(`Bot de Telegram: HWID reseteado para '${userToReset}'`);
          }
          break;
        default:
          replyText = `❓ *Comando no reconocido.* 
Escribe /help para ver la lista de comandos soportados en el panel de control de Dtunnel VPS.`;
      }

      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        sender: 'bot',
        text: replyText,
        timestamp: timestampStr
      }]);

    }, 800);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Settings Block (Col 1) */}
      <div className="bg-[#121214] border border-[#27272A] rounded-2xl p-5 shadow-xl flex flex-col justify-between">
        <div className="space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-2 border-b border-[#27272A] pb-3">
            <Settings className="w-4 h-4 text-cyan-400 filter drop-shadow-[0_0_6px_rgba(6,182,212,0.4)]" /> Configuración Bot Telegram
          </h3>

          <div className="text-xs text-zinc-400 leading-relaxed font-sans">
            El bot de Telegram permite a tus revendedores o a ti mismo gestionar usuarios, liberar HWID y monitorizar el VPS mediante chat en tiempo real.
          </div>

          <div className="space-y-3 pt-2">
            <div>
              <label className="block text-[10px] text-zinc-500 font-mono font-bold tracking-wider uppercase mb-1">TELEGRAM BOT TOKEN</label>
              <input
                type="text"
                value={botToken}
                onChange={(e) => setBotToken(e.target.value)}
                className="w-full px-3 py-1.5 bg-[#0A0A0B] border border-[#27272A] rounded-lg text-xs text-zinc-300 focus:outline-none focus:border-cyan-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-[10px] text-zinc-500 font-mono font-bold tracking-wider uppercase mb-1">ID ADMINISTRADOR</label>
              <input
                type="text"
                value={adminId}
                onChange={(e) => setAdminId(e.target.value)}
                className="w-full px-3 py-1.5 bg-[#0A0A0B] border border-[#27272A] rounded-lg text-xs text-zinc-300 focus:outline-none focus:border-cyan-500 font-mono"
              />
            </div>
          </div>

          <div className="space-y-3 pt-3 border-t border-[#27272A]">
            <h4 className="text-[10px] text-zinc-500 font-mono font-bold uppercase tracking-wider">Alertas Activas</h4>
            
            <div className="flex items-center gap-2.5">
              <input
                type="checkbox"
                id="alert_conn"
                checked={alertOnConnect}
                onChange={(e) => setAlertOnConnect(e.target.checked)}
                className="rounded border-[#27272A] bg-[#0A0A0B] text-cyan-500 focus:ring-cyan-500/20 w-4.5 h-4.5 cursor-pointer"
              />
              <label htmlFor="alert_conn" className="text-xs text-zinc-300 font-sans cursor-pointer select-none flex items-center gap-1.5">
                <Bell className="w-3.5 h-3.5 text-zinc-500" /> Alertas al conectar
              </label>
            </div>

            <div className="flex items-center gap-2.5">
              <input
                type="checkbox"
                id="alert_fail"
                checked={alertOnAuthFailure}
                onChange={(e) => setAlertOnAuthFailure(e.target.checked)}
                className="rounded border-[#27272A] bg-[#0A0A0B] text-cyan-500 focus:ring-cyan-500/20 w-4.5 h-4.5 cursor-pointer"
              />
              <label htmlFor="alert_fail" className="text-xs text-zinc-300 font-sans cursor-pointer select-none flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-zinc-500" /> Fallos de HWID / Auth
              </label>
            </div>
          </div>
        </div>

        <div className="pt-6">
          <div className="bg-[#0A0A0B] border border-[#27272A] p-3 rounded-xl flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[11px] font-sans text-zinc-400 font-semibold">Servicio Bot Webhook: <strong className="text-emerald-400">ONLINE</strong></span>
          </div>
        </div>
      </div>

      {/* Interactive Telegram Simulator Chat (Col 2) */}
      <div className="lg:col-span-2 bg-[#121214] border border-[#27272A] rounded-2xl shadow-xl flex flex-col overflow-hidden h-[500px]">
        {/* Telegram App Header */}
        <div className="bg-[#17212B] px-4 py-3 flex items-center gap-3 border-b border-[#0D1621]">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-cyan-600 to-sky-400 flex items-center justify-center text-white shadow">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-zinc-100 text-sm flex items-center gap-1">
              Dtunnel Admin Bot <Sparkles className="w-3 h-3 text-cyan-400 animate-pulse" />
            </div>
            <div className="text-xs text-cyan-400 font-bold">bot @DtunnelAdminVPS</div>
          </div>
        </div>

        {/* Chat Message Window */}
        <div className="flex-1 bg-[#0A0A0B] p-4 overflow-y-auto space-y-4 scrollbar-thin scrollbar-thumb-[#27272A]">
          {messages.map((msg) => (
            <div 
              key={msg.id} 
              className={cn(
                "flex flex-col max-w-[85%]",
                msg.sender === 'user' ? "ml-auto items-end" : "mr-auto items-start"
              )}
            >
              <div 
                className={cn(
                  "px-3.5 py-2 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap select-text font-sans shadow-sm border",
                  msg.sender === 'user' 
                    ? "bg-[#1C3A5E] border-[#315E8E] text-white rounded-tr-none" 
                    : "bg-[#121214] border-[#27272A] text-[#E4E4E7] rounded-tl-none"
                )}
              >
                {/* Parse Markdown-like bold strings for the bot responses */}
                {msg.sender === 'bot' ? (
                  msg.text.split('\n').map((line, idx) => {
                    return (
                      <div key={idx} className="min-h-[1.2rem]">
                        {line.startsWith('•') || line.startsWith('🟢') || line.startsWith('🔴') || line.startsWith('🟡') ? (
                          <span className="text-zinc-200">
                            {line}
                          </span>
                        ) : (
                          <span>{line}</span>
                        )}
                      </div>
                    );
                  })
                ) : (
                  msg.text
                )}
              </div>
              <span className="text-[10px] text-zinc-500 mt-1 font-mono font-semibold">{msg.timestamp}</span>
            </div>
          ))}

          {isTyping && (
            <div className="flex items-center gap-1.5 bg-[#121214] px-4 py-2.5 rounded-full mr-auto text-xs text-zinc-400 border border-[#27272A] animate-pulse">
              <span className="font-semibold">Escribiendo</span>
              <span className="flex gap-0.5 mt-1">
                <span className="w-1 h-1 rounded-full bg-zinc-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1 h-1 rounded-full bg-zinc-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1 h-1 rounded-full bg-zinc-400 animate-bounce" style={{ animationDelay: '300ms' }} />
              </span>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Telegram Input Bar */}
        <form onSubmit={handleSendMessage} className="bg-[#17212B] px-3 py-2.5 flex items-center gap-2 border-t border-[#0D1621]">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Escribe un comando (ej. /usuarios, /help)..."
            className="flex-1 bg-[#24303F] text-zinc-200 text-sm px-4 py-2 rounded-xl outline-none border-none placeholder-zinc-500 focus:ring-1 focus:ring-cyan-500/20"
          />
          <button
            type="submit"
            className="w-9 h-9 rounded-full bg-cyan-500 hover:bg-cyan-400 flex items-center justify-center text-slate-950 transition-colors cursor-pointer shrink-0 shadow-[0_0_8px_rgba(6,182,212,0.5)]"
          >
            <Send className="w-4 h-4 ml-0.5" />
          </button>
        </form>
      </div>

    </div>
  );
}
