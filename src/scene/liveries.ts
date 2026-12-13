export type Livery = {
  id: string
  body: string
  nose: string
  cover: string
  wing: string
  accent: string
  number: string
  tcam: string
  /** silver = Mercedes side stripes, lime = Aston pinstripe, red = Red Bull nose wedge */
  mark: 'silver' | 'lime' | 'red' | 'white'
  /** 2026: bull — короткий понтон и широкий нос, ferrari — длинный понтон, merc — высокий нос и широкий понтон, aston — узкий понтон */
  shape: 'bull' | 'ferrari' | 'merc' | 'aston'
}

/** Цвета сезона 2026 по фото в references/cars, без спонсорских надписей. */
export const RED_BULL: Livery = {
  id: 'red-bull',
  body: '#1e3a8a',
  nose: '#f0c014',
  cover: '#e10600',
  wing: '#12141c',
  accent: '#f0c014',
  number: '3',
  tcam: '#111111',
  mark: 'red',
  shape: 'bull',
}

export const FERRARI: Livery = {
  id: 'ferrari',
  body: '#d40000',
  nose: '#d40000',
  cover: '#f4f4f4',
  wing: '#141414',
  accent: '#f4f4f4',
  number: '16',
  tcam: '#111111',
  mark: 'white',
  shape: 'ferrari',
}

export const MERCEDES: Livery = {
  id: 'mercedes',
  body: '#161616',
  nose: '#1c1c1c',
  cover: '#d5d8dc',
  wing: '#101010',
  accent: '#2ec4b6',
  number: '12',
  tcam: '#e2c200',
  mark: 'silver',
  shape: 'merc',
}

export const ASTON: Livery = {
  id: 'aston',
  body: '#0c6e48',
  nose: '#0c6e48',
  cover: '#0e7d52',
  wing: '#121212',
  accent: '#d6ef3a',
  number: '14',
  tcam: '#e2c200',
  mark: 'lime',
  shape: 'aston',
}
