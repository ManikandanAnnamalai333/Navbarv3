// stores/ui.js — Complete Global UI Store (Pinia)
// Controls: theme, accent, nav mode/style, font size, content width,
//           sidebar width, toggles (search, notifs, badges, icons, anim,
//           compact, sticky, blur, collapse, hover-expand, nav-hide)
//           fullscreen is handled in SettingsPanel.vue directly.

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useUIStore = defineStore('ui', () => {

  // ─── Persistence helpers ────────────────────────────────
  const load = (k, fb) => {
    try { const v = localStorage.getItem(k); return v !== null ? JSON.parse(v) : fb }
    catch { return fb }
  }
  const persist = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} }

  // ─── Persisted state ────────────────────────────────────
  const theme          = ref(load('ui.theme',       'light'))   // ← default: light
  const accentId       = ref(load('ui.accentId',    'indigo'))
  const navMode        = ref(load('ui.navMode',     'side'))
  const sidebarStyle   = ref(load('ui.sideStyle',   'default'))
  const topbarStyle    = ref(load('ui.topStyle',    'default'))
  const sidebarWidth   = ref(load('ui.sideW',       240))
  const contentWidth   = ref(load('ui.contentW',    0))        // 0 = full
  const fontSize       = ref(load('ui.fontSize',    13))
  const isCollapsed    = ref(load('ui.collapsed',   false))
  const hoverExpand    = ref(load('ui.hoverExp',    false))
  const topbarBlur     = ref(load('ui.topBlur',     true))
  const showSearch     = ref(load('ui.search',      true))
  const showNotifs     = ref(load('ui.notifs',      true))
  const showBreadcrumb = ref(load('ui.breadcrumb',  true))
  const showBadges     = ref(load('ui.badges',      true))
  const showIcons      = ref(load('ui.icons',       true))
  const animEnabled    = ref(load('ui.anim',        true))
  const compactMode    = ref(load('ui.compact',     false))
  const stickyHeader   = ref(load('ui.sticky',      true))

  // ─── Runtime-only state ─────────────────────────────────
  const navHidden     = ref(false)
  const settingsOpen  = ref(false)
  const notifOpen     = ref(false)
  const profileOpen   = ref(false)
  const mobileOpen    = ref(false)
  const flyoutId      = ref(null)
  const dropId        = ref(null)
  const activeId      = ref('dashboard')

  // ─── Accent palette ─────────────────────────────────────
  const ACCENTS = {
    indigo:  { hex:'#6366f1', dark:'#4f46e5', light:'#a5b4fc', glow:'rgba(99,102,241,0.28)',  soft:'rgba(99,102,241,0.12)', badge:'rgba(99,102,241,0.15)' },
    blue:    { hex:'#3b82f6', dark:'#2563eb', light:'#60a5fa',  glow:'rgba(59,130,246,0.28)',  soft:'rgba(59,130,246,0.12)', badge:'rgba(59,130,246,0.15)' },
    violet:  { hex:'#8b5cf6', dark:'#7c3aed', light:'#c4b5fd', glow:'rgba(139,92,246,0.28)',  soft:'rgba(139,92,246,0.12)',badge:'rgba(139,92,246,0.15)' },
    cyan:    { hex:'#06b6d4', dark:'#0891b2', light:'#67e8f9',  glow:'rgba(6,182,212,0.28)',   soft:'rgba(6,182,212,0.12)', badge:'rgba(6,182,212,0.15)'  },
    emerald: { hex:'#10b981', dark:'#059669', light:'#6ee7b7',  glow:'rgba(16,185,129,0.28)',  soft:'rgba(16,185,129,0.12)',badge:'rgba(16,185,129,0.15)' },
    rose:    { hex:'#f43f5e', dark:'#e11d48', light:'#fda4af',  glow:'rgba(244,63,94,0.28)',   soft:'rgba(244,63,94,0.12)', badge:'rgba(244,63,94,0.15)'  },
    amber:   { hex:'#f59e0b', dark:'#d97706', light:'#fcd34d',  glow:'rgba(245,158,11,0.28)',  soft:'rgba(245,158,11,0.12)',badge:'rgba(245,158,11,0.15)' },
  }

  const accent = computed(() => ACCENTS[accentId.value] ?? ACCENTS.indigo)
  const isDark  = computed(() => theme.value === 'dark')

  // ─── Token map ──────────────────────────────────────────
  const tokens = computed(() => {
    const a = accent.value
    return isDark.value ? {
      bg:'#09101f', surface:'#111827', surface2:'#1a2235', surface3:'#1f2d48',
      nav:'#080e1c', navBorder:'rgba(255,255,255,0.06)', navHover:'rgba(255,255,255,0.05)',
      navActive:`${a.hex}20`, navText:'#e2e8f0', navMuted:'#3d4f6b',
      border:'rgba(255,255,255,0.07)', text:'#eef2f7', text2:'#c8d3e0', textMuted:'#4a5f7c',
      popBg:'#141f33', popBorder:'rgba(255,255,255,0.09)',
      hover:'rgba(255,255,255,0.04)', input:'rgba(255,255,255,0.06)',
      shadow:'0 24px 64px rgba(0,0,0,0.7)', shadowSm:'0 4px 20px rgba(0,0,0,0.5)', shadowMd:'0 8px 32px rgba(0,0,0,0.55)',
      scrollbar:'rgba(255,255,255,0.07)', spBg:'#111827',
      green:'#10b981', greenSoft:'rgba(16,185,129,0.13)',
      amber:'#f59e0b', amberSoft:'rgba(245,158,11,0.13)',
      red:'#ef4444',   redSoft:'rgba(239,68,68,0.13)',
      purple:'#8b5cf6',purpleSoft:'rgba(139,92,246,0.13)',
    } : {
      bg:'#f0f4fb', surface:'#ffffff', surface2:'#f7f9fc', surface3:'#eef2f8',
      nav:'#ffffff', navBorder:'rgba(0,0,0,0.07)', navHover:'rgba(0,0,0,0.04)',
      navActive:`${a.hex}10`, navText:'#1a202c', navMuted:'#8fa0b8',
      border:'rgba(0,0,0,0.08)', text:'#0f172a', text2:'#334155', textMuted:'#94a3b8',
      popBg:'#ffffff', popBorder:'rgba(0,0,0,0.08)',
      hover:'rgba(0,0,0,0.035)', input:'rgba(0,0,0,0.04)',
      shadow:'0 24px 64px rgba(0,0,0,0.12)', shadowSm:'0 4px 20px rgba(0,0,0,0.08)', shadowMd:'0 8px 32px rgba(0,0,0,0.10)',
      scrollbar:'rgba(0,0,0,0.09)', spBg:'#ffffff',
      green:'#10b981', greenSoft:'rgba(16,185,129,0.10)',
      amber:'#f59e0b', amberSoft:'rgba(245,158,11,0.10)',
      red:'#ef4444',   redSoft:'rgba(239,68,68,0.10)',
      purple:'#8b5cf6',purpleSoft:'rgba(139,92,246,0.10)',
    }
  })

  // ─── CSS variable object (spread onto #app) ─────────────
  const cssVars = computed(() => {
    const tk = tokens.value
    const a  = accent.value
    const tr = animEnabled.value ? '0.22s cubic-bezier(.4,0,.2,1)' : '0s'
    const pad = compactMode.value ? '14px' : '24px'
    return {
      // Accent
      '--accent':       a.hex,  '--accent-dark':  a.dark, '--accent-light': a.light,
      '--accent-glow':  a.glow, '--accent-soft':  a.soft, '--accent-badge': a.badge,
      // Surfaces
      '--bg':           tk.bg,  '--surface':   tk.surface, '--surface2': tk.surface2,
      '--surface3':     tk.surface3,
      // Nav
      '--nav-bg':       tk.nav,    '--nav-border':  tk.navBorder, '--nav-hover': tk.navHover,
      '--nav-active':   tk.navActive,'--nav-text':   tk.navText,  '--nav-muted': tk.navMuted,
      // Text
      '--text':         tk.text, '--text2': tk.text2, '--text-muted': tk.textMuted,
      // UI
      '--border':       tk.border, '--hover':      tk.hover, '--input-bg':   tk.input,
      '--pop-bg':       tk.popBg,  '--pop-border': tk.popBorder,
      // Shadows
      '--shadow':       tk.shadow, '--sh-sm': tk.shadowSm, '--sh-md': tk.shadowMd,
      '--sh-lg':        tk.shadow, '--sh-xl': tk.shadow,
      // Status
      '--green':        tk.green,  '--green-soft': tk.greenSoft,
      '--amber':        tk.amber,  '--amber-soft': tk.amberSoft,
      '--red':          tk.red,    '--red-soft':   tk.redSoft,
      '--purple':       tk.purple, '--purple-soft':tk.purpleSoft,
      // Layout
      '--sidebar-w':    isCollapsed.value ? '64px' : sidebarWidth.value + 'px',
      '--content-max':  contentWidth.value ? contentWidth.value + 'px' : 'none',
      '--tr':           tr,
      '--fs':           fontSize.value + 'px',
      '--pad':          pad,
      '--sp-bg':        tk.spBg,
      '--scrollbar':    tk.scrollbar,
      // Legacy intg- vars for existing components (dpreport, profile etc.)
      '--intg-accent':       a.hex,   '--intg-accent-dark':  a.dark,
      '--intg-accent-light': a.light, '--intg-accent-glow':  a.glow,
      '--intg-accent-soft':  a.soft,  '--intg-accent-badge': a.badge,
      '--intg-bg':           tk.bg,   '--intg-surface':      tk.surface,
      '--intg-surface2':     tk.surface2, '--intg-border':   tk.border,
      '--intg-text':         tk.text, '--intg-text2':        tk.text2,
      '--intg-text-muted':   tk.textMuted,
      '--intg-hover':        tk.hover,
      '--intg-green':        tk.green,  '--intg-green-soft': tk.greenSoft,
      '--intg-amber':        tk.amber,  '--intg-amber-soft': tk.amberSoft,
      '--intg-red':          tk.red,    '--intg-red-soft':   tk.redSoft,
      '--intg-purple':       tk.purple, '--intg-purple-soft':tk.purpleSoft,
      '--intg-sh-sm':        tk.shadowSm, '--intg-sh-md': tk.shadowMd,
      '--intg-sh-lg':        tk.shadow,   '--intg-sh-xl': tk.shadow,
      '--intg-transition':   tr,
      '--intg-radius':       '10px',
    }
  })

  // ─── Actions ────────────────────────────────────────────
  const setTheme        = v => { theme.value = v;         persist('ui.theme',     v) }
  const setAccent       = v => { accentId.value = v;      persist('ui.accentId',  v) }
  const setNavMode      = v => { navMode.value = v;       persist('ui.navMode',   v); flyoutId.value = null; dropId.value = null }
  const setSidebarStyle = v => { sidebarStyle.value = v;  persist('ui.sideStyle', v) }
  const setTopbarStyle  = v => { topbarStyle.value = v;   persist('ui.topStyle',  v) }
  const setSidebarWidth = v => { sidebarWidth.value = +v; persist('ui.sideW',    +v) }
  const setContentWidth = v => { contentWidth.value = +v; persist('ui.contentW', +v) }
  const setFontSize     = v => { fontSize.value = +v;     persist('ui.fontSize', +v) }

  const toggleCollapse    = () => { isCollapsed.value    = !isCollapsed.value;    persist('ui.collapsed',  isCollapsed.value) }
  const toggleHoverExpand = () => { hoverExpand.value    = !hoverExpand.value;    persist('ui.hoverExp',   hoverExpand.value) }
  const toggleTopBlur     = () => { topbarBlur.value     = !topbarBlur.value;     persist('ui.topBlur',    topbarBlur.value) }
  const toggleSearch      = () => { showSearch.value     = !showSearch.value;     persist('ui.search',     showSearch.value) }
  const toggleNotifs      = () => { showNotifs.value     = !showNotifs.value;     persist('ui.notifs',     showNotifs.value) }
  const toggleBreadcrumb  = () => { showBreadcrumb.value = !showBreadcrumb.value; persist('ui.breadcrumb', showBreadcrumb.value) }
  const toggleBadges      = () => { showBadges.value     = !showBadges.value;     persist('ui.badges',     showBadges.value) }
  const toggleIcons       = () => { showIcons.value      = !showIcons.value;      persist('ui.icons',      showIcons.value) }
  const toggleAnim        = () => { animEnabled.value    = !animEnabled.value;    persist('ui.anim',       animEnabled.value) }
  const toggleCompact     = () => { compactMode.value    = !compactMode.value;    persist('ui.compact',    compactMode.value) }
  const toggleStickyHeader= () => { stickyHeader.value   = !stickyHeader.value;   persist('ui.sticky',     stickyHeader.value) }
  const toggleNavHide     = () => { navHidden.value = !navHidden.value }

  const openFlyout   = id => { flyoutId.value = flyoutId.value === id ? null : id; dropId.value = null }
  const openDrop     = id => { dropId.value   = dropId.value   === id ? null : id; flyoutId.value = null }
  const openSettings = ()  => { settingsOpen.value = true }
  const closeSettings= ()  => { settingsOpen.value = false }
  const closeAll     = ()  => { flyoutId.value = null; dropId.value = null; profileOpen.value = false; notifOpen.value = false; mobileOpen.value = false }

  const resetSettings = () => {
    setTheme('light'); setAccent('indigo'); setNavMode('side'); setSidebarStyle('default')  // ← reset to light
    setTopbarStyle('default'); setSidebarWidth(240); setContentWidth(0); setFontSize(13)
    isCollapsed.value = false; hoverExpand.value = false; topbarBlur.value = true
    showSearch.value = true; showNotifs.value = true; showBreadcrumb.value = true
    showBadges.value = true; showIcons.value = true; animEnabled.value = true
    compactMode.value = false; stickyHeader.value = true; navHidden.value = false
  }

  return {
    theme, accentId, navMode, sidebarStyle, topbarStyle, sidebarWidth, contentWidth,
    fontSize, isCollapsed, hoverExpand, topbarBlur, showSearch, showNotifs,
    showBreadcrumb, showBadges, showIcons, animEnabled, compactMode, stickyHeader, navHidden,
    settingsOpen, notifOpen, profileOpen, mobileOpen, flyoutId, dropId, activeId,
    accent, isDark, tokens, cssVars,
    setTheme, setAccent, setNavMode, setSidebarStyle, setTopbarStyle,
    setSidebarWidth, setContentWidth, setFontSize,
    toggleCollapse, toggleHoverExpand, toggleTopBlur, toggleSearch, toggleNotifs,
    toggleBreadcrumb, toggleBadges, toggleIcons, toggleAnim, toggleCompact,
    toggleStickyHeader, toggleNavHide,
    openFlyout, openDrop, openSettings, closeSettings, closeAll, resetSettings,
  }
})