import { useSyncExternalStore } from 'react'

export type FlavorId = 'voltagem' | 'maracuja' | 'melancia' | 'limao'
export type Flavor = {
  id: FlavorId
  name: string
  note: string
  /* label colours: base, deep shade, ink on the label */
  base: string
  deep: string
  ink: string
  /* page tint while this flavour is on screen */
  tint: string
}

export const FLAVORS: Flavor[] = [
  { id: 'voltagem', name: 'Voltagem', note: 'O original. Cítrico seco, com fundo de tutti-frutti e final amargo leve.', base: '#1d3fd6', deep: '#0b1d78', ink: '#ffffff', tint: '#dfe5f4' },
  { id: 'maracuja', name: 'Maracujá', note: 'Maracujá azedinho com um toque de manga. O mais pedido no verão.', base: '#f2a900', deep: '#b36a00', ink: '#1a1200', tint: '#f3ead6' },
  { id: 'melancia', name: 'Melancia', note: 'Melancia gelada com hortelã no final. Doce sem enjoar.', base: '#e2345a', deep: '#8f1131', ink: '#ffffff', tint: '#f3dfe3' },
  { id: 'limao', name: 'Limão', note: 'Limão-taiti com casca ralada. O mais refrescante dos quatro.', base: '#2f9e44', deep: '#145a24', ink: '#ffffff', tint: '#dfece1' },
]

type State = { flavor: FlavorId }
let state: State = { flavor: 'voltagem' }
const subs = new Set<() => void>()

export const getState = () => state
export function setState(p: Partial<State>) {
  state = { ...state, ...p }
  subs.forEach((f) => f())
}
export function useStore<T>(sel: (s: State) => T): T {
  return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => sel(state))
}
export const flavorOf = (id: FlavorId) => FLAVORS.find((f) => f.id === id)!
