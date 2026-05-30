import { onMounted, onUnmounted } from 'vue'
import {
  onNewHotspot,
  onNotification,
  subscribeToKeywords,
  disconnectSocket,
  type HotspotEvent,
  type NotificationEvent,
} from '@/services/socket'

export function useSocket(options: {
  onHotspot: (hotspot: HotspotEvent) => void
  onNotif: (notification: NotificationEvent) => void
  keywords: () => string[]
}) {
  let unsubHotspot: (() => void) | null = null
  let unsubNotif: (() => void) | null = null

  function subscribe(keywords: string[]) {
    if (keywords.length > 0) {
      subscribeToKeywords(keywords)
    }
  }

  onMounted(() => {
    unsubHotspot = onNewHotspot((hotspot) => {
      options.onHotspot(hotspot)
    })

    unsubNotif = onNotification((notification) => {
      options.onNotif(notification)
    })
  })

  onUnmounted(() => {
    unsubHotspot?.()
    unsubNotif?.()
    disconnectSocket()
  })

  return { subscribe }
}
