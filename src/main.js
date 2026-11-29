import './style.css'
import gsap from 'gsap'
import Lenis from 'lenis'
import { Group as THREE_Group } from 'three'
import { site } from './content.js'
import { makePoster } from './posters.js'
import { createScene } from './scene.js'
import { createHero } from './variants.js'
import { createWork } from './work.js'

const $ = (s, el = document) => el.querySelector(s)
const $$ = (s, el = document) => [...el.querySelectorAll(s)]
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const ease = (t) => t * t * (3 - 2 * t)
const lerp = (a, b, t) => a + (b - a) * t
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
const coarse = matchMedia('(pointer: coarse)').matches
const mobile = coarse || innerWidth < 760
const projects = site.projects
const pad = (n) => String(n).padStart(2, '0')

// ── content ─────────────────────────────────────────────────
function renderContent() {
  $$('[data-name]').forEach((el) => (el.textContent = site.name))
  $$('[data-year]').forEach((el) => (el.textContent = site.year))
  $('[data-role]').textContent = site.role
  $('[data-tagline]').textContent = site.tagline
  $('[data-about-lead]').textContent = site.about.lead
  $('[data-about-body]').innerHTML = site.about.body.map((p) => `<p data-reveal>${esc(p)}</p>`).join('')
  $('[data-facts]').innerHTML = site.about.facts
    .map(([k, v]) => `<div data-reveal><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`)
    .join('')
  $('[data-total]').textContent = pad(projects.length)
  $('.work-index').innerHTML = projects
    .map((p, i) => `<li><button type="button" data-i="${i}"><span>${pad(i + 1)}</span>${esc(p.title)}</button></li>`)
    .join('')
  $('[data-contact-title]').innerHTML = site.contact.headline
    .map((l, i, a) => `<span class="line" data-reveal>${i === a.length - 1 ? `<em>${esc(l)}</em>` : esc(l)}</span>`)
    .join('')
  const mail = $('[data-mail]')
  mail.textContent = site.contact.email
  mail.href = `mailto:${site.contact.email}`
  $('[data-socials]').innerHTML = site.contact.socials
    .map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)} ↗</a></li>`)
    .join('')
  $('[data-location]').textContent = site.contact.location
}
renderContent()

// ── reveal on scroll ────────────────────────────────────────
const io = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('in')
        io.unobserve(e.target)
      }
    }),
  { threshold: 0.2 },
)
$$('[data-reveal]').forEach((el, i) => {
  el.style.setProperty('--d', `${(i % 5) * 70}ms`)
  io.observe(el)
})

// ── smooth scroll ───────────────────────────────────────────
const lenis = reduced ? null : new Lenis({ lerp: 0.09, autoRaf: false })
const scrollTo = (target) =>
  lenis ? lenis.scrollTo(target, { duration: 1.6 }) : window.scrollTo({ top: typeof target === 'number' ? target : target.offsetTop })
$$('a[href^="#"]').forEach((a) =>
  a.addEventListener('click', (e) => {
    const el = $(a.getAttribute('href'))
    if (!el) return
    e.preventDefault()
    scrollTo(el)
  }),
)

// ── project detail overlay ──────────────────────────────────
const detail = $('.detail')
let posterUrls = []
let lastFocus = null
function openDetail(i) {
  const p = projects[i]
  if (!p) return
  $('.detail-art img').src = posterUrls[i]
  $('.detail-art img').alt = `${p.title} — ${p.discipline}`
  $('[data-d-eyebrow]').textContent = `${pad(i + 1)} — ${p.discipline}`
  $('[data-d-title]').textContent = p.title
  $('[data-d-desc]').textContent = p.description
  $('[data-d-facts]').innerHTML = [
    ['Client', p.client],
    ['Year', p.year],
    ['Discipline', p.discipline],
  ]
    .map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`)
    .join('')
  lastFocus = document.activeElement
  detail.classList.add('open')
  detail.setAttribute('aria-hidden', 'false')
  document.documentElement.classList.add('detail-open')
  lenis?.stop()
  $('.detail-close').focus()
}
function closeDetail() {
  if (!detail.classList.contains('open')) return
  detail.classList.remove('open')
  detail.setAttribute('aria-hidden', 'true')
  document.documentElement.classList.remove('detail-open')
  lenis?.start()
  lastFocus?.focus?.()
}
$('.detail-close').addEventListener('click', closeDetail)
addEventListener('keydown', (e) => e.key === 'Escape' && closeDetail())

// ── boot ────────────────────────────────────────────────────
const about = $('#about')
const work = $('#work')
const contact = $('#contact')
const sticky = $('.work-sticky')
const hero = $('.hero')
const cursor = $('.cursor')
const root = document.documentElement

let activeIdx = -1
function setActive(i) {
  if (i === activeIdx) return
  activeIdx = i
  const p = projects[i]
  const cap = $('.caption')
  cap.classList.remove('swap')
  void cap.offsetWidth
  cap.classList.add('swap')
  $('[data-count]').textContent = pad(i + 1)
  $('[data-title]').textContent = p.title
  $('[data-meta]').textContent = `${p.discipline} · ${p.year}`
  $$('.work-index button').forEach((b, k) => b.classList.toggle('on', k === i))
}
$('.caption-open').addEventListener('click', () => openDetail(Math.max(0, activeIdx)))
$('.work-index').addEventListener('click', (e) => {
  const b = e.target.closest('button')
  if (!b) return
  const i = +b.dataset.i
  if (i === activeIdx) return openDetail(i)
  const top = work.offsetTop + (i / (projects.length - 1)) * (work.offsetHeight - innerHeight)
  scrollTo(top)
})

async function boot() {
  await Promise.race([
    Promise.all([
      document.fonts.load('italic 100px "Instrument Serif"'),
      document.fonts.load('100px "Instrument Serif"'),
      document.fonts.load('500 20px "Schibsted Grotesk"'),
    ]),
    new Promise((r) => setTimeout(r, 2500)),
  ]).catch(() => {})

  const posters = projects.map((p, i) => (p.image ? null : makePoster(p, i)))
  posterUrls = projects.map((p, i) => p.image || posters[i].toDataURL('image/jpeg', 0.9))
  const sources = projects.map((p, i) => p.image || posters[i])

  let gl
  try {
    gl = createScene($('#stage'), { mobile })
  } catch (err) {
    console.warn('WebGL unavailable, using the static layout.', err)
    root.classList.add('no-webgl')
    $('.work-grid').innerHTML = projects
      .map(
        (p, i) =>
          `<button type="button" data-i="${i}"><img src="${posterUrls[i]}" alt="${esc(p.title)}" /><span>${esc(p.title)}</span></button>`,
      )
      .join('')
    $('.work-grid').addEventListener('click', (e) => {
      const b = e.target.closest('button')
      if (b) openDetail(+b.dataset.i)
    })
    document.body.classList.remove('loading')
    return
  }

  const { renderer, scene, camera, glow, dust } = gl
  const hero3d = createHero({ mobile, reduced, pixelRatio: renderer.getPixelRatio() })
  const rGroup = new THREE_Group()
  rGroup.add(hero3d.object)
  scene.add(rGroup)
  glow.visible = hero3d.glow
  dust.visible = hero3d.dust
  const workScene = createWork(scene, camera, sources, { fade: hero3d.fade })

  // intro: the R assembles out of its own debris
  const state = { intro: reduced ? 0 : 1.25 }
  document.body.classList.remove('loading')
  if (!reduced) gsap.to(state, { intro: 0, duration: 3.2, ease: 'expo.inOut', delay: 0.15 })

  const pointer = { x: 0, y: 0, tx: 0, ty: 0, cx: innerWidth / 2, cy: innerHeight / 2, mx: innerWidth / 2, my: innerHeight / 2 }
  let overUI = false
  addEventListener('pointermove', (e) => {
    pointer.tx = (e.clientX / innerWidth) * 2 - 1
    pointer.ty = (e.clientY / innerHeight) * 2 - 1
    pointer.mx = e.clientX
    pointer.my = e.clientY
    overUI = !!e.target.closest?.('a, button, .detail')
    cursor.classList.toggle('is-link', overUI)
  })

  let hovered = -1
  addEventListener('click', (e) => {
    if (e.target.closest('a, button, .detail') || !sticky.classList.contains('live')) return
    const i = workScene.pick((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1)
    if (i >= 0) openDetail(i)
  })

  const t0 = performance.now()
  function frame(now) {
    requestAnimationFrame(frame)
    lenis?.raf(now)
    const time = (now - t0) / 1000
    const vh = innerHeight
    const aTop = about.getBoundingClientRect().top
    const w = work.getBoundingClientRect()
    const cTop = contact.getBoundingClientRect().top

    const explodeIn = ease(clamp((vh - aTop) / vh))
    const re = ease(clamp((vh - cTop) / vh))
    const vis = clamp((vh * 0.7 - w.top) / (vh * 0.7)) * (1 - clamp((vh - cTop) / (vh * 0.55)))
    const workT = clamp(-w.top / (w.height - vh))
    const scrollExplode = explodeIn * (1 - re) * (1 + 0.4 * vis)
    const explode = reduced ? 0 : Math.max(scrollExplode, state.intro)
    const e1 = Math.min(1, explode)

    pointer.x = lerp(pointer.x, pointer.tx, 0.06)
    pointer.y = lerp(pointer.y, pointer.ty, 0.06)


    const aspect = camera.aspect
    const fit = clamp(aspect / 1.3, 0.55, 1)
    const wide = aspect > 1
    rGroup.scale.setScalar(fit * (wide ? 1 : lerp(1, 0.8, re)))
    // rest centred for the hero; step aside for the contact text
    const visW = 2 * 9 * Math.tan((35 * Math.PI) / 360) * aspect
    rGroup.position.x = wide ? lerp(visW * 0.1, visW * 0.22, re) * (1 - e1 * (1 - re)) : 0
    rGroup.position.y = wide ? 0 : lerp(0.55, 1.5, re)
    rGroup.rotation.y = (reduced ? 0 : Math.sin(time * 0.35) * 0.32 * (1 - e1)) + pointer.x * 0.35
    rGroup.rotation.x = pointer.y * 0.18
    const reading = explodeIn * (1 - re)
    hero3d.update({ explode, scrollExplode, reading, re, vis, time, visW, wide })

    glow.position.x = rGroup.position.x
    glow.position.y = rGroup.position.y
    glow.material.opacity = (0.28 + 0.5 * re) * (1 - e1) * (reduced ? 1 - reading : 1)
    dust.rotation.y = time * 0.01 + pointer.x * 0.05
    dust.rotation.x = pointer.y * 0.03

    camera.position.x = pointer.x * 0.45
    camera.position.y = -pointer.y * 0.3
    camera.position.z = lerp(9, 7, reduced ? clamp(vis + explodeIn * (1 - re)) : e1)
    camera.lookAt(0, 0, 0)

    const detailOpen = detail.classList.contains('open')
    hovered = workScene.update({ vis, t: workT, pointer, canHover: !coarse && !overUI && !detailOpen })
    setActive(Math.round(workT * (projects.length - 1)))

    sticky.style.setProperty('--vis', vis.toFixed(3))
    sticky.classList.toggle('live', vis > 0.6)
    hero.style.setProperty('--fade', (1 - clamp(scrollY / (vh * 0.55))).toFixed(3))

    if (!coarse) {
      pointer.cx = lerp(pointer.cx, pointer.mx, 0.2)
      pointer.cy = lerp(pointer.cy, pointer.my, 0.2)
      cursor.style.transform = `translate3d(${pointer.cx}px, ${pointer.cy}px, 0)`
      cursor.classList.toggle('is-view', hovered >= 0)
    }

    renderer.render(scene, camera)
  }
  requestAnimationFrame(frame)
}

boot()
