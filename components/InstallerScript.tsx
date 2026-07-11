'use client';

import React, { useState } from 'react';
import { 
  FileCode, Clipboard, Check, HelpCircle, Info, Download, 
  Terminal, ShieldCheck, Cpu, Database, Server 
} from 'lucide-react';
import { cn } from '../lib/utils';

interface InstallerScriptProps {
  ports: Record<string, number>;
}

export default function InstallerScript({ ports }: InstallerScriptProps) {
  const [copied, setCopied] = useState(false);
  const [activeCodeTab, setActiveCodeTab] = useState<'shell' | 'python'>('shell');

  const installScript = `#!/bin/bash
# =========================================================================
#   Dtunnel High-Performance Tunnel & HWID Authentication Installer v3.5
#   Sistemas Soportados: Ubuntu 20.04 / 22.04 / 24.04 LTS
# =========================================================================

# Configuración de Puertos
DTUNNEL_PORT=${ports.dtunnel}
HTTP_CUSTOM_PORT=${ports.httpCustom}
SSH_PORT=${ports.ssh}
SHADOWSOCKS_PORT=${ports.shadowsocks}

# 1. Preparar Sistema e Instalar Dependencias
echo -e "\\e[1;36m[+] Actualizando sistema e instalando dependencias básicas...\\e[0m"
apt-get update -y
apt-get install -y curl jq python3 python3-pip iptables coreutils libsodium23

# 2. Descargar y Configurar Dtunnel Core Binario
echo -e "\\e[1;36m[+] Descargando binario oficial de Dtunnel Core...\\e[0m"
DTUNNEL_BIN="/usr/local/bin/dtunnel-core"
curl -s -L "https://github.com/dtunnel/core/releases/latest/download/dtunnel-linux-amd64" -o $DTUNNEL_BIN
chmod +x $DTUNNEL_BIN

# 3. Crear Estructura de Directorios y Base Ligera
mkdir -p /etc/dtunnel
cat <<EOF > /etc/dtunnel/config.json
{
  "server_port": $DTUNNEL_PORT,
  "http_port": $HTTP_CUSTOM_PORT,
  "ssh_port": $SSH_PORT,
  "shadowsocks_port": $SHADOWSOCKS_PORT,
  "hwid_enforced": true,
  "auth_endpoint": "https://147.182.164.55/api/hwid-auth"
}
EOF

# 4. Crear Script Local de Validación HWID (Python Core Validator)
cat <<'EOF' > /etc/dtunnel/validate_hwid.py
import sys
import json
import urllib.request

def validate(username, password, hwid):
    url = "https://147.182.164.55/api/hwid-auth"
    payload = json.dumps({
        "username": username,
        "password": password,
        "hwid": hwid
    }).encode('utf-8')
    
    req = urllib.request.Request(url, data=payload, headers={'Content-Type': 'application/json'}, method='POST')
    try:
        with urllib.request.urlopen(req, timeout=5) as response:
            res_data = json.loads(response.read().decode('utf-8'))
            return res_data.get("authorized", False), res_data.get("reason", "OK")
    except Exception as e:
        return False, f"Error de Red: {str(e)}"

if __name__ == "__main__":
    if len(sys.argv) < 4:
        print("Usage: validate_hwid.py [user] [pass] [hwid]")
        sys.exit(1)
    
    authorized, reason = validate(sys.argv[1], sys.argv[2], sys.argv[3])
    if authorized:
        print("AUTH_SUCCESS")
        sys.exit(0)
    else:
        print(f"AUTH_FAILED: {reason}")
        sys.exit(1)
EOF
chmod +x /etc/dtunnel/validate_hwid.py

# 5. Crear el Servicio Systemd para Dtunnel
echo -e "\\e[1;36m[+] Registrando demonio dtunnel.service en Systemd...\\e[0m"
cat <<EOF > /etc/systemd/system/dtunnel.service
[Unit]
Description=Dtunnel Core High-Performance Secure Tunnel
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=/etc/dtunnel
ExecStart=/usr/local/bin/dtunnel-core -config /etc/dtunnel/config.json -validator /etc/dtunnel/validate_hwid.py
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
EOF

# 6. Configurar Reglas de Firewall (Iptables)
echo -e "\\e[1;36m[+] Configurando políticas de firewall y puertos...\\e[0m"
iptables -A INPUT -p tcp --dport $DTUNNEL_PORT -j ACCEPT
iptables -A INPUT -p tcp --dport $HTTP_CUSTOM_PORT -j ACCEPT
iptables -A INPUT -p tcp --dport $SHADOWSOCKS_PORT -j ACCEPT

# 7. Iniciar Servicios
systemctl daemon-reload
systemctl enable dtunnel.service
systemctl restart dtunnel.service

echo -e "\\e[1;32m━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\\e[0m"
echo -e "\\e[1;32m  ¡Dtunnel VPS & Módulo de Validación HWID Instalado!\\e[0m"
echo -e "\\e[1;32m  Puerto Dtunnel Core: $DTUNNEL_PORT\\e[0m"
echo -e "\\e[1;32m  Puerto HTTP Custom (Extra HWID): $HTTP_CUSTOM_PORT\\e[0m"
echo -e "\\e[1;32m━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\\e[0m"
`;

  const pythonClientCode = `import uuid
import hashlib
import urllib.request
import json

def get_hwid():
    """Genera una firma de hardware única y persistente para esta máquina"""
    # Combina UUID de placa madre o MAC con algoritmo robusto
    mac = uuid.getnode()
    mac_hash = hashlib.sha256(str(mac).encode()).hexdigest().upper()
    # Formatea al estilo: XXXX-XXXX-XXXX-XXXX
    return "-".join([mac_hash[i:i+4] for i in range(0, 16, 4)])

def connect_dtunnel_vps(username, password, vps_ip, port=2222):
    client_hwid = get_hwid()
    print(f"[*] Identificando Hardware ID local: {client_hwid}")
    
    url = f"http://{vps_ip}:{port}/api/connect"
    payload = {
        "username": username,
        "password": password,
        "hwid": client_hwid,
        "protocol": "Dtunnel"
    }
    
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode('utf-8'),
        headers={'Content-Type': 'application/json'}
    )
    
    try:
        print(f"[*] Estableciendo enlace Zero-Trust con Dtunnel Daemon en {vps_ip}:{port}...")
        with urllib.request.urlopen(req, timeout=8) as response:
            res = json.loads(response.read().decode('utf-8'))
            if res.get("status") == "success":
                print("[+] Conexión AUTORIZADA.")
                print(f"[+] Canal de túnel encriptado listo para navegación.")
                return True
            else:
                print(f"[-] ERROR: {res.get('message')} - {res.get('detail')}")
                return False
    except Exception as e:
        print(f"[-] Fallo crítico de conexión de túnel: {str(e)}")
        return False

# Ejemplo de uso
if __name__ == "__main__":
    connect_dtunnel_vps("gustavo_vpn", "securepass123", "147.182.164.55")
`;

  const handleCopyCode = () => {
    const code = activeCodeTab === 'shell' ? installScript : pythonClientCode;
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Code Viewer (Col 2) */}
      <div className="lg:col-span-2 bg-[#121214] border border-[#27272A] rounded-2xl flex flex-col overflow-hidden shadow-xl">
        <div className="px-5 py-3 border-b border-[#27272A] bg-[#121214]/50 flex items-center justify-between">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveCodeTab('shell')}
              className={cn(
                "px-3.5 py-1.5 rounded-lg text-xs font-semibold font-mono border transition-all cursor-pointer",
                activeCodeTab === 'shell'
                  ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-400"
                  : "bg-[#0A0A0B] border border-[#27272A] text-zinc-500 hover:text-zinc-400"
              )}
            >
              install.sh (Shell)
            </button>
            <button
              onClick={() => setActiveCodeTab('python')}
              className={cn(
                "px-3.5 py-1.5 rounded-lg text-xs font-semibold font-mono border transition-all cursor-pointer",
                activeCodeTab === 'python'
                  ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-400"
                  : "bg-[#0A0A0B] border border-[#27272A] text-zinc-500 hover:text-zinc-400"
              )}
            >
              client.py (Python)
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyCode}
              className="p-2 bg-[#0A0A0B] border border-[#27272A] hover:border-zinc-700 text-zinc-400 hover:text-[#E4E4E7] rounded-lg transition-all text-xs flex items-center gap-1.5 font-sans font-bold cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Clipboard className="w-4 h-4" />}
              {copied ? 'Copiado!' : 'Copiar Código'}
            </button>
          </div>
        </div>

        {/* Code Content */}
        <div className="flex-1 bg-[#0A0A0B] p-4 font-mono text-xs text-zinc-300 overflow-auto max-h-[480px] scrollbar-thin select-all">
          <pre className="font-mono leading-relaxed whitespace-pre">
            {activeCodeTab === 'shell' ? installScript : pythonClientCode}
          </pre>
        </div>
      </div>

      {/* Guide Card (Col 1) */}
      <div className="bg-[#121214] border border-[#27272A] rounded-2xl p-5 shadow-xl flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-cyan-400">
            <FileCode className="w-5 h-5 filter drop-shadow-[0_0_4px_rgba(6,182,212,0.4)]" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-300">Guía de Despliegue</h3>
          </div>

          <div className="text-xs text-zinc-400 leading-relaxed font-sans space-y-3">
            <p>
              Sigue estas instrucciones para desplegar el túnel de alto rendimiento Dtunnel con bloqueo HWID en tu servidor VPS y conectar tus clientes de forma segura:
            </p>

            <div className="space-y-2 pt-2">
              <div className="flex gap-2.5">
                <span className="w-5 h-5 rounded-full bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 font-mono text-[10px] font-bold shrink-0">1</span>
                <div>
                  <strong className="text-zinc-200">Accede a tu VPS:</strong> Conéctate mediante SSH como usuario root a tu servidor.
                </div>
              </div>

              <div className="flex gap-2.5">
                <span className="w-5 h-5 rounded-full bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 font-mono text-[10px] font-bold shrink-0">2</span>
                <div>
                  <strong className="text-zinc-200">Ejecuta el Instalador:</strong> Copia el script <code className="text-amber-400 bg-[#0A0A0B] px-1.5 py-0.5 rounded border border-[#27272A]/40 text-[10px] font-mono">install.sh</code>, pégalo en tu consola y ejecútalo con <code className="text-amber-400 bg-[#0A0A0B] px-1.5 py-0.5 rounded border border-[#27272A]/40 text-[10px] font-mono">bash install.sh</code>.
                </div>
              </div>

              <div className="flex gap-2.5">
                <span className="w-5 h-5 rounded-full bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 font-mono text-[10px] font-bold shrink-0">3</span>
                <div>
                  <strong className="text-zinc-200">Prueba los clientes:</strong> Usa el script de Python provisto en tus programas cliente para auto-generar la firma de HWID del hardware y conectarte.
                </div>
              </div>
            </div>
          </div>

          <div className="bg-[#0A0A0B] border border-[#27272A] p-3 rounded-xl flex items-start gap-2 text-[11px] text-zinc-400 font-sans leading-relaxed">
            <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <div>
              El instalador configura un daemon de validación local que consulta la base de datos atómica de tu panel VPS para decidir si el HWID del dispositivo cliente coincide con el registrado.
            </div>
          </div>
        </div>

        <div className="pt-6">
          <a
            href={`data:text/plain;charset=utf-8,${encodeURIComponent(activeCodeTab === 'shell' ? installScript : pythonClientCode)}`}
            download={activeCodeTab === 'shell' ? 'install.sh' : 'client.py'}
            className="w-full py-2.5 bg-[#0A0A0B] border border-[#27272A] hover:border-zinc-700 text-zinc-300 hover:text-white transition-all rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow"
          >
            <Download className="w-4 h-4 text-cyan-400" /> Descargar Archivo
          </a>
        </div>
      </div>

    </div>
  );
}
