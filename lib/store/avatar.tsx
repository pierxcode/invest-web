"use client"

import { createContext, useCallback, useContext, useEffect, useState } from "react"

// Profile picture stored on-device (resized data URL). Available app-wide.
const KEY = "invest.avatar"

interface Ctx {
  avatar: string | null
  setAvatar: (dataUrl: string | null) => void
}

const AvatarContext = createContext<Ctx>({ avatar: null, setAvatar: () => {} })

export function AvatarProvider({ children }: { children: React.ReactNode }) {
  const [avatar, setA] = useState<string | null>(null)

  useEffect(() => {
    try {
      const v = localStorage.getItem(KEY)
      if (v) setA(v)
    } catch {
      /* ignore */
    }
  }, [])

  const setAvatar = useCallback((dataUrl: string | null) => {
    setA(dataUrl)
    try {
      if (dataUrl) localStorage.setItem(KEY, dataUrl)
      else localStorage.removeItem(KEY)
    } catch {
      /* ignore (quota) */
    }
  }, [])

  return <AvatarContext.Provider value={{ avatar, setAvatar }}>{children}</AvatarContext.Provider>
}

export function useAvatar() {
  return useContext(AvatarContext)
}

/** Resize an image File to a square data URL (~160px) so it fits in localStorage. */
export function fileToAvatar(file: File, size = 160): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement("canvas")
        canvas.width = size
        canvas.height = size
        const ctx = canvas.getContext("2d")
        if (!ctx) return reject(new Error("no ctx"))
        const min = Math.min(img.width, img.height)
        const sx = (img.width - min) / 2
        const sy = (img.height - min) / 2
        ctx.drawImage(img, sx, sy, min, min, 0, 0, size, size)
        resolve(canvas.toDataURL("image/jpeg", 0.82))
      }
      img.onerror = reject
      img.src = reader.result as string
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}
