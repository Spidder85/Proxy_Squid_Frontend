export type TrendMode = 'clients' | 'connections'

export interface TrendSample {
  time: string
  count: number
  users: number
  computers: number
}