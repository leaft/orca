import { requireOptionalNativeModule } from 'expo-modules-core'
import type { RecentSessionsModule } from './native'

export const recentSessionsWidget =
  requireOptionalNativeModule<RecentSessionsModule>('OrcaRecentSessions')
