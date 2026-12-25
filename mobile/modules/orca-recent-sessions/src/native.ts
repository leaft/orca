export type RecentSessionsModule = {
  installed(): Promise<boolean>
  publish(snapshot: string): Promise<void>
  forget(hostId: string): Promise<void>
}

export const recentSessionsWidget: RecentSessionsModule | null = null
