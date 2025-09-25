import type { ComponentType } from 'react'

export type ModalMap = {
  'placeholder.modal': { param: string }
}

export type ModalKey = keyof ModalMap

export type ModalComponentProps<K extends ModalKey> = {
  data: ModalMap[K]
  close: () => void
}

export type ModalRegistry = {
  [K in ModalKey]: {
    title: string
    component: ComponentType<ModalComponentProps<K>>
    contentClassName?: string
    size?: 'sm' | 'md' | 'lg' | 'xl' | 'full'
  }
}

type AnyModalConfig = {
  title: string
  component: ComponentType<{ data?: unknown; close: () => void }>
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full'
}

const typedRegistry: ModalRegistry = {
  'placeholder.modal': {
    title: 'Attempt Details',
    component: () => null,
    size: 'xl'
  }
}

export function getModalConfig(key: string | undefined | null): (AnyModalConfig & { contentClassName?: string; size?: 'sm' | 'md' | 'lg' | 'xl' | 'full' }) | null {
  if (!key) return null
  const registry = typedRegistry as Record<ModalKey, AnyModalConfig & { contentClassName?: string; size?: 'sm' | 'md' | 'lg' | 'xl' | 'full' }>
  // @ts-expect-error runtime key lookup
  return registry[key] ?? null
}
