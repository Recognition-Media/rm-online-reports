'use client'

import { createContext, useContext } from 'react'
import type { MapCopy } from './types'

/** The report's CMS copy ("Interactive Map" tab), for report-specific pieces (e.g. W31's drawers) to lay over their code text. */
export const MapCopyContext = createContext<MapCopy | null>(null)
export const useMapCopy = () => useContext(MapCopyContext)
