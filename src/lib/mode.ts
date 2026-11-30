import { createContext, useContext } from 'react'
import type { LayoutMode } from './useLayoutMode'

export const ModeContext = createContext<LayoutMode>('bare')
export const useMode = () => useContext(ModeContext)
