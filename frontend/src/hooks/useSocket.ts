'use client'

import { useEffect, useRef } from 'react'
import { io, Socket } from 'socket.io-client'

const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:4000'

export function useSocket() {
  const socketRef = useRef<Socket | null>(null)

  useEffect(() => {
    socketRef.current = io(SOCKET_URL, { transports: ['websocket'] })

    return () => {
      socketRef.current?.disconnect()
    }
  }, [])

  return socketRef.current
}

// Hook spécifique dashboard — rejoint la room et écoute les événements
export function useDashboardSocket(onEvent: (event: string, data: any) => void) {
  useEffect(() => {
    const socket = io(SOCKET_URL, { transports: ['websocket'] })

    socket.emit('join:dashboard')

    socket.on('order:new',     (data) => onEvent('order:new', data))
    socket.on('order:paid',    (data) => onEvent('order:paid', data))
    socket.on('product:created', (data) => onEvent('product:created', data))

    return () => { socket.disconnect() }
  }, [onEvent])
}
