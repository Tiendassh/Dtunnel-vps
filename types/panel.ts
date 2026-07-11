export type ProtocolType = 'Dtunnel' | 'SSH' | 'HTTP Custom' | 'VMess' | 'Shadowsocks' | 'SOCKS5';

export interface TunnelUser {
  id: string;
  username: string;
  password?: string;
  key?: string; // Access key
  hwid: string;
  hwidRequired: boolean;
  protocols: ProtocolType[];
  expiresAt: string; // ISO date string or 'Never'
  status: 'Active' | 'Expired' | 'Suspended';
  maxDevices: number;
  activeSessionsCount: number;
}

export interface SessionLog {
  id: string;
  username: string;
  protocol: ProtocolType;
  ip: string;
  hwid: string;
  connectedAt: string;
  bytesSent: number; // in MB
  bytesReceived: number; // in MB
  status: 'Connected' | 'Disconnected';
}

export interface VpsMetrics {
  cpu: number;
  ram: number;
  disk: number;
  bandwidthIn: number; // MB/s
  bandwidthOut: number; // MB/s
  uptime: string;
}

export interface TelegramMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
}

export interface ConnectionHistoryLog {
  id: string;
  timestamp: string; // ISO string
  protocol: ProtocolType | 'VPN' | string;
  username: string;
  hwid: string;
  status: 'Success' | 'Failure'; // éxito / fallo
  ip: string;
  detail: string;
}

