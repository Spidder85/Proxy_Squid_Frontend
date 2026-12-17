import type { DemoConnection, Snapshot } from './demoSnapshots'

const COMPUTER_COUNT = 50
const SNAPSHOT_INTERVAL = 10

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function createConnection(
  computerId: number,
  port: number,
  initial: boolean,
): DemoConnection {
  const isComputer = Math.random() < 0.35

  const number = String(computerId).padStart(3, '0')

  return {
    kind: isComputer ? 'pc' : 'user',

    name: isComputer
      ? `WS-${number}`
      : `user${number}`,

    ip: `192.0.2.${computerId}`,

    port,

    durationSeconds: initial
      ? randomInt(1, 3600)
      : randomInt(0, 9),

    connectionType: Math.random() < 0.9
      ? 'HTTPS CONNECT'
      : 'HTTP',
  }
}

export function generateSnapshots(
  domainCount: number,
  size: number,
): Snapshot[] {
  const result: Snapshot[] = []

  const startTime = new Date('2026-12-16T14:32:00Z')

  let connections: DemoConnection[][] =
    Array.from({ length: domainCount }, () => [])

  let nextPort = 49152

  for (let step = 0; step < size; step++) {
    // Завершаем часть существующих соединений.
    connections = connections.map(group =>
      group
        .filter(() => Math.random() > 0.12)
        .map(connection => ({
          ...connection,
          durationSeconds:
            connection.durationSeconds + SNAPSHOT_INTERVAL,
        })),
    )

    // Создаём новые соединения.
    const newConnections = step === 0
      ? randomInt(60, 100)
      : randomInt(5, 15)

    for (let i = 0; i < newConnections; i++) {
      const computerId = randomInt(1, COMPUTER_COUNT)

      const domainIndex = randomInt(0, domainCount - 1)

      const connection = createConnection(
        computerId,
        nextPort++,
        step === 0,
      )

      connections[domainIndex]!.push(connection)
    }

    const timestamp = new Date(
      startTime.getTime() + step * SNAPSHOT_INTERVAL * 1000,
    )

    result.push({
      time: timestamp.toISOString().slice(11, 19),
      connectionsByDomain: connections,
    })
  }

  return result
}