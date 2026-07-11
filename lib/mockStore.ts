import { TunnelUser, SessionLog, VpsMetrics, ProtocolType, ConnectionHistoryLog } from '../types/panel';

export const INITIAL_USERS: TunnelUser[] = [
  {
    id: 'user-1',
    username: 'admin_vip',
    password: 'superpassword99',
    hwid: '9F8D-7A6B-5C4E-3D2F',
    hwidRequired: true,
    protocols: ['Dtunnel', 'SSH', 'HTTP Custom'],
    expiresAt: '2027-12-31',
    status: 'Active',
    maxDevices: 2,
    activeSessionsCount: 1
  },
  {
    id: 'user-2',
    username: 'gustavo_vpn',
    password: 'securepass123',
    hwid: 'A1B2-C3D4-E5F6-G7H8',
    hwidRequired: true,
    protocols: ['Dtunnel', 'VMess', 'Shadowsocks'],
    expiresAt: '2026-10-15',
    status: 'Active',
    maxDevices: 1,
    activeSessionsCount: 1
  },
  {
    id: 'user-3',
    username: 'test_ssh',
    password: 'testpassword',
    hwid: '',
    hwidRequired: false,
    protocols: ['SSH', 'SOCKS5'],
    expiresAt: '2026-07-05',
    status: 'Active',
    maxDevices: 5,
    activeSessionsCount: 0
  },
  {
    id: 'user-4',
    username: 'expired_user',
    password: 'expiredpassword',
    hwid: 'D9E8-F7A6-B5C4-0000',
    hwidRequired: true,
    protocols: ['Dtunnel'],
    expiresAt: '2026-06-01',
    status: 'Expired',
    maxDevices: 1,
    activeSessionsCount: 0
  },
  {
    id: 'user-5',
    username: 'blocked_client',
    password: 'blockedpassword',
    hwid: 'BAD0-DEAD-BEEF-9999',
    hwidRequired: true,
    protocols: ['HTTP Custom', 'SSH'],
    expiresAt: '2026-09-01',
    status: 'Suspended',
    maxDevices: 1,
    activeSessionsCount: 0
  }
];

export const INITIAL_SESSIONS: SessionLog[] = [
  {
    id: 'sess-1',
    username: 'admin_vip',
    protocol: 'Dtunnel',
    ip: '186.23.45.192',
    hwid: '9F8D-7A6B-5C4E-3D2F',
    connectedAt: '2026-06-29T00:10:00-07:00',
    bytesSent: 345.2,
    bytesReceived: 1205.8,
    status: 'Connected'
  },
  {
    id: 'sess-2',
    username: 'gustavo_vpn',
    protocol: 'VMess',
    ip: '190.124.98.12',
    hwid: 'A1B2-C3D4-E5F6-G7H8',
    connectedAt: '2026-06-29T00:25:30-07:00',
    bytesSent: 82.5,
    bytesReceived: 412.1,
    status: 'Connected'
  }
];

export const DEFAULT_METRICS: VpsMetrics = {
  cpu: 42,
  ram: 58,
  disk: 31,
  bandwidthIn: 12.4,
  bandwidthOut: 24.8,
  uptime: '12d 4h 32m'
};

export const DEFAULT_PORTS = {
  dtunnel: 2222,
  ssh: 22,
  httpCustom: 8080,
  vmess: 443,
  shadowsocks: 8388,
  socks5: 1080
};

export const DEFAULT_BOT_SETTINGS = {
  enabled: true,
  token: '748291048:AAHjF_K-zXG3dY9N2s8mU7bLp_7rWp9L8qX',
  adminId: '98471203',
  alertOnConnect: true,
  alertOnAuthFailure: true,
  alertOnExpired: true
};

export const INITIAL_CONNECTION_LOGS: ConnectionHistoryLog[] = [
  {
    id: 'conn-1',
    timestamp: '2026-06-29T11:05:22.000Z',
    protocol: 'Dtunnel',
    username: 'admin_vip',
    hwid: '9F8D-7A6B-5C4E-3D2F',
    status: 'Success',
    ip: '186.23.45.192',
    detail: 'Autenticación aprobada (HWID Correcto)'
  },
  {
    id: 'conn-2',
    timestamp: '2026-06-29T11:32:10.000Z',
    protocol: 'VMess',
    username: 'gustavo_vpn',
    hwid: 'A1B2-C3D4-E5F6-G7H8',
    status: 'Success',
    ip: '190.124.98.12',
    detail: 'Autenticación aprobada (VMess Core)'
  },
  {
    id: 'conn-3',
    timestamp: '2026-06-29T11:45:00.000Z',
    protocol: 'Dtunnel',
    username: 'expired_user',
    hwid: 'D9E8-F7A6-B5C4-0000',
    status: 'Failure',
    ip: '200.12.33.45',
    detail: 'Acceso Denegado (Cuenta Expirada)'
  },
  {
    id: 'conn-4',
    timestamp: '2026-06-29T12:00:15.000Z',
    protocol: 'SSH',
    username: 'admin_vip',
    hwid: 'WRONG-HWID-5555',
    status: 'Failure',
    ip: '186.23.45.192',
    detail: 'Fallo de Bloqueo HWID (Dispositivo no autorizado)'
  },
  {
    id: 'conn-5',
    timestamp: '2026-06-29T12:02:40.000Z',
    protocol: 'HTTP Custom',
    username: 'unknown_client',
    hwid: 'AAAA-BBBB-CCCC-DDDD',
    status: 'Failure',
    ip: '172.56.2.19',
    detail: 'Acceso Denegado (Usuario no existe)'
  }
];

