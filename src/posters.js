// Generated placeholder artwork. Used only while a project has no `image`.
const W = 900
const H = 1200
const SERIF = '"Instrument Serif", Georgia, serif'
const SANS = '"Schibsted Grotesk", system-ui, sans-serif'

const styles = {
  orb(x, p, c) {
    const g = x.createRadialGradient(W * 0.42, 430, 20, W / 2, 480, 330)
    g.addColorStop(0, '#ffd08a')
    g.addColorStop(0.55, c.accent)
    g.addColorStop(1, '#b3200a')
    x.fillStyle = g
    x.beginPath()
    x.arc(W / 2, 480, 310, 0, Math.PI * 2)
    x.fill()
    x.fillStyle = c.fg
    x.font = `italic 210px ${SERIF}`
    x.textAlign = 'center'
    x.fillText(p.title, W / 2, 1000)
  },
  numeral(x, p, c) {
    x.strokeStyle = 'rgba(246,239,228,.35)'
    x.lineWidth = 2
    for (let i = 1; i < 6; i++) {
      x.beginPath()
      x.moveTo((W / 6) * i, 0)
      x.lineTo((W / 6) * i, H)
      x.stroke()
    }
    x.fillStyle = c.accent
    x.font = `900px ${SERIF}`
    x.textAlign = 'center'
    x.fillText('12', W / 2 - 10, 930)
    x.fillStyle = c.fg
    x.font = `italic 120px ${SERIF}`
    x.textAlign = 'left'
    x.fillText('Noon', 60, 160)
    x.font = `120px ${SERIF}`
    x.fillText('Quarterly', 60, 270)
  },
  arcs(x, p, c) {
    const cols = [c.fg, c.accent, c.fg, c.accent, c.fg]
    cols.forEach((col, i) => {
      x.fillStyle = col
      x.beginPath()
      x.arc(W / 2, 880, 400 - i * 78, Math.PI, 0)
      x.fill()
    })
    x.fillStyle = c.bg
    x.fillRect(W / 2 - 400, 880, 800, 4)
    x.fillStyle = c.fg
    x.font = `150px ${SERIF}`
    x.textAlign = 'center'
    x.fillText('Kiln', W / 2, 250)
    x.font = `italic 90px ${SERIF}`
    x.fillText('& Co.', W / 2, 350)
  },
  waves(x, p, c) {
    for (let r = 0; r < 13; r++) {
      const y0 = 330 + r * 56
      x.strokeStyle = r % 4 === 2 ? c.accent : c.fg
      x.lineWidth = 16
      x.beginPath()
      for (let i = 0; i <= W; i += 6) {
        const y = y0 + Math.sin(i / 70 + r * 0.55) * (10 + r * 3.2)
        i ? x.lineTo(i, y) : x.moveTo(i, y)
      }
      x.stroke()
    }
    x.fillStyle = c.fg
    x.font = `italic 190px ${SERIF}`
    x.textAlign = 'left'
    x.fillText('Low', 56, 190)
    x.font = `190px ${SERIF}`
    x.textAlign = 'right'
    x.fillText('Tide', W - 56, 290)
  },
  rings(x, p, c) {
    for (let i = 0; i < 9; i++) {
      x.strokeStyle = i === 3 ? c.accent : c.fg
      x.lineWidth = i === 3 ? 10 : 2.5
      x.beginPath()
      x.arc(W / 2, 520, 70 + i * 42, 0, Math.PI * 2)
      x.stroke()
    }
    x.fillStyle = c.accent
    x.font = `150px ${SERIF}`
    x.textAlign = 'center'
    x.fillText('A', W / 2, 568)
    x.fillStyle = c.fg
    x.font = `italic 120px ${SERIF}`
    x.fillText('Atlas Hotel', W / 2, 1040)
  },
  specimen(x, p, c) {
    x.fillStyle = c.fg
    x.font = `640px ${SERIF}`
    x.textAlign = 'left'
    x.fillText('Aa', 30, 620)
    x.font = `italic 96px ${SERIF}`
    const rows = ['ABCDEFGHIJKLM', 'nopqrstuvwxyz', '0123456789 &?!']
    rows.forEach((r, i) => x.fillText(r, 56, 800 + i * 104))
    x.fillRect(56, 680, W - 112, 6)
  },
}

export function makePoster(project, index) {
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const x = canvas.getContext('2d')
  const c = project.poster
  x.fillStyle = c.bg
  x.fillRect(0, 0, W, H)
  x.textBaseline = 'alphabetic'
  ;(styles[c.style] || styles.orb)(x, project, c)

  // shared footer line
  x.fillStyle = c.fg
  x.font = `500 21px ${SANS}`
  try {
    x.letterSpacing = '3px'
  } catch {}
  x.textAlign = 'left'
  x.fillText(project.discipline.toUpperCase(), 56, H - 52)
  x.textAlign = 'right'
  x.fillText(`${String(index + 1).padStart(2, '0')} — ${project.year}`, W - 56, H - 52)
  return canvas
}
