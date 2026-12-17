import { generateSnapshots } from './demoSimulator'

export const domains = [
  'docs.example.org',
  'updates.example.org',
  'portal.example.org',
  'mail.example.org',
]

export interface DemoClient {
  kind: 'user' | 'pc'
  name: string
}

export interface DemoConnection extends DemoClient {
  ip: string
  port: number
  durationSeconds: number
  connectionType: 'HTTP' | 'HTTPS CONNECT'
}

export interface Snapshot {
  time: string
  connectionsByDomain: DemoConnection[][]
}

export const snapshots: Snapshot[] = generateSnapshots(
  domains.length,
  360,
)