export interface ActiveConnection {
  id: string
  clientName: string
  clientKind: 'user' | 'pc'
  clientIp: string
  clientPort: number
  domain: string
  connectionType: 'HTTP' | 'HTTPS CONNECT'
  durationSeconds: number
}