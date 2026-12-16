'use client'

import { motion } from 'framer-motion'
import { useShowOnScroll } from '@/lib/useShowOnScroll'

// Colors by slide index:
// 0=Welcome Letter, 1=By the Numbers, 2=How We Judge, 3=Quick Summary,
// 4=Trend1, 5=Trend2, 6=Trend3, 7=Trend4, 8=Trend5, 9=Trend6, 10=Trend7, 11=Thank You
const SLIDE_COLORS: Record<number, string> = {
  0: '#8C001C',  // Welcome Letter — purple
  1: '#00B469',  // By the Numbers — green
  2: '#8C001C',  // How We Judge — purple
  3: '#066DBA',  // Quick Summary — blue
  4: '#8C001C',  // Trend 1 — purple
  5: '#066DBA',  // Trend 2 — blue
  6: '#D17DD0',  // Trend 3 — red/coral
  7: '#00B469',  // Trend 4 — green
  8: '#21261A',  // Trend 5 — orange
  9: '#D17DD0',  // Trend 6 — pink
  10: '#8C001C', // Trend 7 — yellow
  11: '#8C001C', // Thank You — purple
}

function getColor(index: number): string {
  return SLIDE_COLORS[index] || '#8C001C'
}

interface TrendSubnavProps {
  titles: string[]
  activeTrend: number
  onNavigate: (index: number) => void
}

export function TrendSubnav({ titles, activeTrend, onNavigate }: TrendSubnavProps) {
  const activeTitle = titles[activeTrend] || ''
  const activeColor = getColor(activeTrend)
  const { visible, pin, unpin } = useShowOnScroll()
  return (
    <motion.div
      initial={{ y: 80, opacity: 0 }}
      animate={{ y: visible ? 0 : 80, opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.55, ease: [0.4, 0, 0.2, 1] }}
      onMouseEnter={pin}
      onMouseLeave={unpin}
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 55,
        pointerEvents: visible ? 'auto' : 'none',
      }}
    >
      {/* Progress line */}
      <div style={{ position: 'relative', height: 2, background: 'rgba(33,38,26,0.06)' }}>
        <motion.div
          style={{ height: 2, background: activeColor }}
          animate={{ width: `${((activeTrend + 1) / titles.length) * 100}%` }}
          transition={{ duration: 0.8, ease: [0.23, 1, 0.32, 1] }}
        />
      </div>

      {/* Current section title */}
      <div
        style={{
          background: 'rgba(253,192,79, 0.95)',
          backdropFilter: 'blur(20px)',
          padding: '14px 0',
        }}
      >
        <div style={{ maxWidth: 1000, margin: '0 auto', padding: '0 16px' }}>
          <motion.div
            key={`section-${activeTrend}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            style={{ display: 'flex', alignItems: 'center', gap: 16 }}
          >
            <span
              style={{
                fontSize: 10,
                letterSpacing: 3,
                textTransform: 'uppercase',
                color: activeColor,
                fontWeight: 500,
              }}
            >
              {activeTitle}
            </span>
            <span
              style={{
                fontSize: 10,
                color: 'rgba(33,38,26,0.3)',
                marginLeft: 'auto',
              }}
            >
              {activeTrend + 1} / {titles.length}
            </span>
            {activeTrend > 0 && (
              <button
                onClick={() => onNavigate(0)}
                className="no-custom-cursor"
                style={{
                  background: 'none',
                  border: '1px solid rgba(33,38,26,0.3)',
                  borderRadius: 4,
                  color: 'rgba(33,38,26,0.8)',
                  fontSize: 9,
                  letterSpacing: 2,
                  textTransform: 'uppercase',
                  padding: '4px 10px',
                  cursor: 'pointer',
                  marginLeft: 8,
                }}
              >
                Home
              </button>
            )}
          </motion.div>
        </div>
      </div>
    </motion.div>
  )
}
