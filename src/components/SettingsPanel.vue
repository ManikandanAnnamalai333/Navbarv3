<template>
  <Teleport to="body">
    <!-- Backdrop -->
    <Transition name="fade">
      <div v-if="ui.settingsOpen" class="sp-backdrop" @click="ui.closeSettings()" />
    </Transition>

    <!-- Panel -->
    <Transition name="sp-slide">
      <div v-if="ui.settingsOpen" class="sp-panel" :class="{ 'sp-light': !ui.isDark, 'sp-dark': ui.isDark }">

        <!-- Header -->
        <div class="sp-head">
          <div class="sp-head-left">
            <div class="sp-ico">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <circle cx="12" cy="12" r="3"/>
                <path d="M19.07 4.93l-1.41 1.41M4.93 4.93l1.41 1.41M19.07 19.07l-1.41-1.41M4.93 19.07l1.41-1.41M22 12h-2M4 12H2M12 22v-2M12 4V2"/>
              </svg>
            </div>
            <div>
              <div class="sp-title">Customize</div>
              <div class="sp-sub">Interface &amp; Preferences</div>
            </div>
          </div>
          <button class="sp-x" @click="ui.closeSettings()">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        <!-- Scrollable Body -->
        <div class="sp-body">

          <!-- Appearance -->
          <section class="sp-sec">
            <div class="sp-sec-hd">🌓 Appearance</div>
            <div class="two-col">
              <button class="theme-card" :class="{ active: !ui.isDark }" @click="ui.setTheme('light')">
                <div class="theme-thumb light-thumb">
                  <div class="tt-bar"></div>
                  <div class="tt-body"><div class="tt-side"></div><div class="tt-main"></div></div>
                </div>
                <span>Light</span>
              </button>
              <button class="theme-card" :class="{ active: ui.isDark }" @click="ui.setTheme('dark')">
                <div class="theme-thumb dark-thumb">
                  <div class="tt-bar"></div>
                  <div class="tt-body"><div class="tt-side"></div><div class="tt-main"></div></div>
                </div>
                <span>Dark</span>
              </button>
            </div>
          </section>

          <!-- Accent Color -->
          <section class="sp-sec">
            <div class="sp-sec-hd">🎨 Accent Color</div>
            <div class="swatches">
              <button
                v-for="sw in swatches" :key="sw.id"
                class="sw-btn"
                :style="{ background: sw.hex }"
                :class="{ active: ui.accentId === sw.id }"
                :title="sw.label"
                @click="ui.setAccent(sw.id)"
              >
                <svg v-if="ui.accentId === sw.id" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3.5" width="11" height="11">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              </button>
            </div>
            <div class="sw-labels">
              <span v-for="sw in swatches" :key="sw.id" :class="{ active: ui.accentId === sw.id }">{{ sw.label }}</span>
            </div>
          </section>

          <!-- Nav Layout -->
          <section class="sp-sec">
            <div class="sp-sec-hd">🧭 Navigation</div>
            <div class="two-col">
              <button class="nav-card" :class="{ active: ui.navMode === 'side' }" @click="ui.setNavMode('side')">
                <div class="nav-thumb">
                  <div class="nt-side"></div>
                  <div class="nt-body"><div class="nt-bar"></div><div class="nt-area"></div></div>
                </div>
                <span>Sidebar</span>
              </button>
              <button class="nav-card" :class="{ active: ui.navMode === 'top' }" @click="ui.setNavMode('top')">
                <div class="nav-thumb top-t">
                  <div class="nt-topbar"></div>
                  <div class="nt-area"></div>
                </div>
                <span>Top Bar</span>
              </button>
            </div>
          </section>

          <!-- Sidebar Style -->
          <Transition name="collapse">
            <section v-if="ui.navMode === 'side'" class="sp-sec">
              <div class="sp-sec-hd">🗂 Sidebar Style</div>
              <div class="four-grid">
                <button v-for="s in sideStyles" :key="s.id" class="style-pill" :class="{ active: ui.sidebarStyle === s.id }" @click="ui.setSidebarStyle(s.id)">
                  <span class="sp-name">{{ s.label }}</span>
                  <span class="sp-desc">{{ s.desc }}</span>
                </button>
              </div>
            </section>
          </Transition>

          <!-- Topbar Style -->
          <Transition name="collapse">
            <section v-if="ui.navMode === 'top'" class="sp-sec">
              <div class="sp-sec-hd">🔝 Top Bar Style</div>
              <div class="four-grid">
                <button v-for="s in topStyles" :key="s.id" class="style-pill" :class="{ active: ui.topbarStyle === s.id }" @click="ui.setTopbarStyle(s.id)">
                  <span class="sp-name">{{ s.label }}</span>
                  <span class="sp-desc">{{ s.desc }}</span>
                </button>
              </div>
            </section>
          </Transition>

          <!-- Sidebar Width -->
          <Transition name="collapse">
            <section v-if="ui.navMode === 'side' && !ui.isCollapsed" class="sp-sec">
              <div class="sp-sec-hd">📐 Sidebar Width <span class="sp-badge">{{ ui.sidebarWidth }}px</span></div>
              <div class="range-row">
                <span class="r-edge">180</span>
                <input type="range" min="180" max="320" step="10" :value="ui.sidebarWidth"
                       @input="ui.setSidebarWidth(+$event.target.value)" class="sp-range" />
                <span class="r-edge">320</span>
              </div>
            </section>
          </Transition>

          <!-- Content Width -->
          <section class="sp-sec">
            <div class="sp-sec-hd">↔️ Content Width <span class="sp-badge">{{ ui.contentWidth === 0 ? 'Full' : ui.contentWidth + 'px' }}</span></div>
            <div class="pill-row">
              <button v-for="w in contentWidths" :key="w.val" class="cw-pill" :class="{ active: ui.contentWidth === w.val }" @click="ui.setContentWidth(w.val)">{{ w.label }}</button>
            </div>
          </section>

          <!-- Font Size -->
          <section class="sp-sec">
            <div class="sp-sec-hd">🔤 Font Size <span class="sp-badge">{{ ui.fontSize }}px</span></div>
            <div class="font-ctrl">
              <button class="font-btn" @click="ui.setFontSize(Math.max(11, ui.fontSize - 1))">A−</button>
              <input type="range" min="11" max="17" step="1" :value="ui.fontSize"
                     @input="ui.setFontSize(+$event.target.value)" class="sp-range" />
              <button class="font-btn" @click="ui.setFontSize(Math.min(17, ui.fontSize + 1))">A+</button>
            </div>
            <div class="font-preview" :style="{ fontSize: ui.fontSize + 'px' }">
              The quick brown fox jumps over the lazy dog
            </div>
          </section>

          <!-- Display / Fullscreen -->
          <section class="sp-sec">
            <div class="sp-sec-hd">🖥️ Display</div>
            <button class="fs-btn" @click="toggleFullscreen">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path v-if="!isFs" d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>
                <path v-else d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/>
              </svg>
              {{ isFs ? 'Exit Full Screen' : 'Enter Full Screen' }}
              <span class="fs-kbd">F11</span>
            </button>
          </section>

          <!-- Feature Toggles -->
          <section class="sp-sec">
            <div class="sp-sec-hd">⚙️ Features</div>
            <div class="toggle-list">
              <div v-for="t in toggleList" :key="t.key" class="tgl-row" :class="{ disabled: t.disabled?.() }">
                <div class="tgl-info">
                  <span class="tgl-ico">{{ t.icon }}</span>
                  <div>
                    <div class="tgl-name">{{ t.label }}</div>
                    <div class="tgl-desc">{{ t.sub }}</div>
                  </div>
                </div>
                <button class="toggle" :class="{ on: t.get() }" :disabled="t.disabled?.()" @click="t.action()"></button>
              </div>
            </div>
          </section>

          <!-- Reset -->
          <section class="sp-sec">
            <button class="reset-btn" @click="ui.resetSettings()">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <polyline points="1 4 1 10 7 10"/>
                <path d="M3.51 15a9 9 0 1 0 .49-4.5"/>
              </svg>
              Reset to Defaults
            </button>
          </section>

        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useUIStore } from '@/stores/ui'
const ui = useUIStore()

const isFs = ref(false)

const swatches = [
  { id:'indigo', hex:'#6366f1', label:'Indigo' },
  { id:'blue',   hex:'#3b82f6', label:'Blue'   },
  { id:'violet', hex:'#8b5cf6', label:'Violet' },
  { id:'cyan',   hex:'#06b6d4', label:'Cyan'   },
  { id:'emerald',hex:'#10b981', label:'Green'  },
  { id:'rose',   hex:'#f43f5e', label:'Rose'   },
  { id:'amber',  hex:'#f59e0b', label:'Amber'  },
]

const sideStyles = [
  { id:'default',  label:'Default',  desc:'Solid' },
  { id:'glass',    label:'Glass',    desc:'Blur'  },
  { id:'gradient', label:'Gradient', desc:'Tint'  },
  { id:'minimal',  label:'Minimal',  desc:'Clean' },
]
const topStyles = [
  { id:'default',  label:'Default',  desc:'Full'    },
  { id:'floating', label:'Float',    desc:'Lifted'  },
  { id:'compact',  label:'Compact',  desc:'Slim'    },
]
const contentWidths = [
  { label:'Full',   val:0    },
  { label:'1280px', val:1280 },
  { label:'1440px', val:1440 },
  { label:'1600px', val:1600 },
]

// Removed: hoverExpand toggle (unwanted), navHide toggle (unwanted)
const toggleList = computed(() => [
  { key:'search',    icon:'🔍', label:'Search Bar',       sub:'Search in navigation',          get:()=>ui.showSearch,     action:()=>ui.toggleSearch()      },
  { key:'notifs',    icon:'🔔', label:'Notifications',    sub:'Bell &amp; notification panel', get:()=>ui.showNotifs,     action:()=>ui.toggleNotifs()      },
  { key:'breadcrumb',icon:'🍞', label:'Breadcrumb',       sub:'Page path in header',           get:()=>ui.showBreadcrumb, action:()=>ui.toggleBreadcrumb()  },
  { key:'badges',    icon:'🏷️', label:'Nav Badges',       sub:'Count badges on menu items',    get:()=>ui.showBadges,     action:()=>ui.toggleBadges()      },
  { key:'icons',     icon:'🧩', label:'Nav Icons',        sub:'Icons in sidebar menu',         get:()=>ui.showIcons,      action:()=>ui.toggleIcons(),      disabled:()=>ui.navMode!=='side' },
  { key:'collapsed', icon:'◀️', label:'Collapse Sidebar', sub:'Icon-only compact mode',        get:()=>ui.isCollapsed,    action:()=>ui.toggleCollapse(),   disabled:()=>ui.navMode!=='side' },
  { key:'topBlur',   icon:'✨', label:'Backdrop Blur',    sub:'Frosted glass navbar',          get:()=>ui.topbarBlur,     action:()=>ui.toggleTopBlur()     },
  { key:'sticky',    icon:'📌', label:'Sticky Header',    sub:'Pin header while scrolling',    get:()=>ui.stickyHeader,   action:()=>ui.toggleStickyHeader()},
  { key:'compact',   icon:'🗜️', label:'Compact Mode',     sub:'Reduce all padding &amp; spacing', get:()=>ui.compactMode, action:()=>ui.toggleCompact()   },
  { key:'anim',      icon:'🎬', label:'Animations',       sub:'Enable all transitions',        get:()=>ui.animEnabled,    action:()=>ui.toggleAnim()        },
])

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen?.().then(() => { isFs.value = true }).catch(() => {})
  } else {
    document.exitFullscreen?.().then(() => { isFs.value = false }).catch(() => {})
  }
}
const onFsChange = () => { isFs.value = !!document.fullscreenElement }
function onKeyDown(e) {
  if (e.key === 'F11') { e.preventDefault(); toggleFullscreen() }
}
onMounted(() => {
  document.addEventListener('fullscreenchange', onFsChange)
  document.addEventListener('keydown', onKeyDown)
})
onBeforeUnmount(() => {
  document.removeEventListener('fullscreenchange', onFsChange)
  document.removeEventListener('keydown', onKeyDown)
})
</script>

<style scoped>
/* ── Panel shell ──────────────────────────────────────── */
.sp-backdrop {
  position: fixed; inset: 0; z-index: 498;
}

.sp-panel {
  position: fixed; top: 0; right: 0; bottom: 0; width: 310px; z-index: 500;
  display: flex; flex-direction: column;
  font-size: var(--fs, 13px);
  transition: background var(--tr, .22s), border-color var(--tr, .22s);
}

/* ── Light mode panel ── */
.sp-light {
  background: #ffffff;
  border-left: 1px solid rgba(0, 0, 0, 0.09);
  box-shadow: -4px 0 32px rgba(0, 0, 0, 0.10);
  color: #0f172a;
}

/* ── Dark mode panel ── */
.sp-dark {
  background: #111827;
  border-left: 1px solid rgba(255, 255, 255, 0.07);
  box-shadow: -4px 0 32px rgba(0, 0, 0, 0.60);
  color: #eef2f7;
}

/* ── Head ── */
.sp-head {
  display: flex; align-items: center; justify-content: space-between;
  padding: 15px 16px;
  flex-shrink: 0;
}

.sp-light .sp-head { border-bottom: 1px solid rgba(0, 0, 0, 0.08); }
.sp-dark  .sp-head { border-bottom: 1px solid rgba(255, 255, 255, 0.07); }

.sp-head-left { display: flex; align-items: center; gap: 10px; }

.sp-ico {
  width: 34px; height: 34px; border-radius: 9px;
  background: var(--accent-badge);
  display: flex; align-items: center; justify-content: center;
  color: var(--accent); flex-shrink: 0;
}

.sp-title { font-size: 14px; font-weight: 800; line-height: 1.2; }
.sp-light .sp-title { color: #0f172a; }
.sp-dark  .sp-title { color: #eef2f7; }

.sp-sub { font-size: 10px; margin-top: 2px; }
.sp-light .sp-sub { color: #94a3b8; }
.sp-dark  .sp-sub { color: #4a5f7c; }

.sp-x {
  width: 28px; height: 28px; border-radius: 7px;
  background: transparent; cursor: pointer;
  display: flex; align-items: center; justify-content: center; transition: all .18s;
}
.sp-light .sp-x { border: 1px solid rgba(0,0,0,0.10); color: #94a3b8; }
.sp-light .sp-x:hover { background: rgba(0,0,0,0.05); color: #0f172a; }
.sp-dark  .sp-x { border: 1px solid rgba(255,255,255,0.08); color: #4a5f7c; }
.sp-dark  .sp-x:hover { background: rgba(255,255,255,0.05); color: #eef2f7; }

/* ── Body ── */
.sp-body {
  flex: 1; overflow-y: auto; padding: 12px 14px;
  scrollbar-width: thin;
}
.sp-light .sp-body { scrollbar-color: rgba(0,0,0,0.12) transparent; }
.sp-dark  .sp-body { scrollbar-color: rgba(255,255,255,0.08) transparent; }

.sp-sec { margin-bottom: 20px; }

.sp-sec-hd {
  font-size: 9.5px; font-weight: 800; text-transform: uppercase; letter-spacing: 1.3px;
  margin-bottom: 10px;
  display: flex; align-items: center; justify-content: space-between;
}
.sp-light .sp-sec-hd { color: #94a3b8; }
.sp-dark  .sp-sec-hd { color: #4a5f7c; }

.sp-badge {
  font-size: 10px; font-weight: 700; color: var(--accent);
  text-transform: none; letter-spacing: 0; background: var(--accent-badge);
  padding: 1px 7px; border-radius: 8px;
}

/* ── Theme cards ── */
.two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; }

.theme-card {
  border-radius: 10px; border: 2px solid transparent;
  padding: 9px 7px 8px; display: flex; flex-direction: column; align-items: center; gap: 7px;
  cursor: pointer; font-size: 11px; font-weight: 700;
  font-family: inherit; transition: all .18s;
}
.sp-light .theme-card { background: #f7f9fc; border-color: rgba(0,0,0,0.08); color: #334155; }
.sp-dark  .theme-card { background: #1a2235; border-color: rgba(255,255,255,0.07); color: #c8d3e0; }
.theme-card.active { border-color: var(--accent); background: var(--accent-soft); color: var(--accent); }

.theme-thumb { width: 100%; height: 44px; border-radius: 6px; overflow: hidden; display: flex; flex-direction: column; }
.light-thumb { background: #eef2f8; }
.dark-thumb  { background: #09101f; }
.tt-bar { height: 8px; flex-shrink: 0; }
.light-thumb .tt-bar { background: #dde4ef; }
.dark-thumb  .tt-bar { background: #111827; }
.tt-body { flex: 1; display: flex; gap: 2px; padding: 2px; }
.tt-side { width: 12px; border-radius: 2px; }
.light-thumb .tt-side { background: #dde4ef; }
.dark-thumb  .tt-side { background: #080e1c; }
.tt-main { flex: 1; border-radius: 2px; }
.light-thumb .tt-main { background: #ffffff; }
.dark-thumb  .tt-main { background: #111827; }

/* ── Swatches ── */
.swatches { display: flex; gap: 7px; flex-wrap: wrap; }
.sw-btn {
  width: 28px; height: 28px; border-radius: 50%; border: none; cursor: pointer;
  display: flex; align-items: center; justify-content: center; transition: all .18s;
}
.sw-btn.active { box-shadow: 0 0 0 3px var(--surface, #fff), 0 0 0 5px currentColor; transform: scale(1.1); }
.sw-labels { display: flex; gap: 7px; margin-top: 5px; flex-wrap: wrap; }
.sw-labels span { font-size: 8.5px; font-weight: 600; width: 28px; text-align: center; }
.sp-light .sw-labels span { color: #94a3b8; }
.sp-dark  .sw-labels span { color: #4a5f7c; }
.sw-labels span.active { color: var(--accent); font-weight: 800; }

/* ── Nav mode cards ── */
.nav-card {
  border-radius: 10px; border: 2px solid transparent;
  padding: 9px 7px 8px; display: flex; flex-direction: column; align-items: center; gap: 7px;
  cursor: pointer; font-size: 11px; font-weight: 700;
  font-family: inherit; transition: all .18s;
}
.sp-light .nav-card { background: #f7f9fc; border-color: rgba(0,0,0,0.08); color: #334155; }
.sp-dark  .nav-card { background: #1a2235; border-color: rgba(255,255,255,0.07); color: #c8d3e0; }
.nav-card.active { border-color: var(--accent); background: var(--accent-soft); color: var(--accent); }

.nav-thumb { width: 72px; height: 38px; border-radius: 5px; padding: 3px; display: flex; gap: 2px; }
.sp-light .nav-thumb { background: #eef2f8; }
.sp-dark  .nav-thumb { background: #1f2d48; }
.top-t { flex-direction: column; gap: 2px; }
.nt-side { width: 12px; background: var(--accent-soft); border-radius: 2px; }
.nt-body { flex: 1; display: flex; flex-direction: column; gap: 2px; }
.nt-topbar { height: 8px; background: var(--accent-soft); border-radius: 2px; flex-shrink: 0; }
.sp-light .nt-bar { height: 5px; background: rgba(0,0,0,0.10); border-radius: 2px; flex-shrink: 0; }
.sp-dark  .nt-bar { height: 5px; background: rgba(255,255,255,0.08); border-radius: 2px; flex-shrink: 0; }
.sp-light .nt-area { flex: 1; background: rgba(0,0,0,0.07); border-radius: 2px; opacity: .7; }
.sp-dark  .nt-area { flex: 1; background: rgba(255,255,255,0.06); border-radius: 2px; opacity: .7; }

/* ── Style pills ── */
.four-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }
.style-pill {
  border-radius: 9px; border: 2px solid transparent;
  padding: 9px 10px; display: flex; flex-direction: column; gap: 2px;
  cursor: pointer; text-align: left; font-family: inherit; transition: all .18s;
}
.sp-light .style-pill { background: #f7f9fc; border-color: rgba(0,0,0,0.08); }
.sp-dark  .style-pill { background: #1a2235; border-color: rgba(255,255,255,0.07); }
.style-pill.active { border-color: var(--accent); background: var(--accent-soft); }

.sp-name { font-size: 11.5px; font-weight: 700; }
.sp-light .sp-name { color: #0f172a; }
.sp-dark  .sp-name  { color: #eef2f7; }
.sp-desc { font-size: 9.5px; }
.sp-light .sp-desc { color: #94a3b8; }
.sp-dark  .sp-desc  { color: #4a5f7c; }
.style-pill.active .sp-name { color: var(--accent); }

/* ── Range ── */
.range-row, .font-ctrl { display: flex; align-items: center; gap: 7px; }
.r-edge { font-size: 9.5px; flex-shrink: 0; }
.sp-light .r-edge { color: #94a3b8; }
.sp-dark  .r-edge { color: #4a5f7c; }
.sp-range { flex: 1; accent-color: var(--accent); cursor: pointer; height: 4px; }

.font-btn {
  padding: 3px 8px; border-radius: 6px;
  font-size: 11px; font-weight: 800; font-family: inherit; cursor: pointer; transition: all .18s;
}
.sp-light .font-btn { border: 1px solid rgba(0,0,0,0.10); background: #f7f9fc; color: #94a3b8; }
.sp-light .font-btn:hover { border-color: var(--accent); color: var(--accent); }
.sp-dark  .font-btn { border: 1px solid rgba(255,255,255,0.08); background: #1a2235; color: #4a5f7c; }
.sp-dark  .font-btn:hover { border-color: var(--accent); color: var(--accent); }

.font-preview {
  margin-top: 8px; padding: 7px 9px; border-radius: 7px;
  font-style: italic; line-height: 1.5; transition: font-size .2s;
}
.sp-light .font-preview { background: #f7f9fc; color: #94a3b8; }
.sp-dark  .font-preview { background: #1a2235; color: #4a5f7c; }

/* ── Content width pills ── */
.pill-row { display: flex; gap: 6px; flex-wrap: wrap; }
.cw-pill {
  padding: 4px 11px; border-radius: 18px; border: 1.5px solid transparent;
  background: transparent;
  font-size: 10.5px; font-weight: 700; font-family: inherit; cursor: pointer; transition: all .18s;
}
.sp-light .cw-pill { border-color: rgba(0,0,0,0.10); color: #94a3b8; }
.sp-dark  .cw-pill { border-color: rgba(255,255,255,0.08); color: #4a5f7c; }
.cw-pill.active { border-color: var(--accent); color: var(--accent); background: var(--accent-soft); }

/* ── Fullscreen button ── */
.fs-btn {
  width: 100%; display: flex; align-items: center; justify-content: center; gap: 7px;
  padding: 10px; border-radius: 9px; border: 1.5px solid var(--accent);
  background: var(--accent-soft); color: var(--accent);
  font-size: 12.5px; font-weight: 700; font-family: inherit; cursor: pointer; transition: all .18s;
}
.fs-btn:hover { background: var(--accent); color: #fff; }
.fs-btn:hover .fs-kbd { background: rgba(255,255,255,0.2); color: #fff; border-color: rgba(255,255,255,0.3); }
.fs-kbd {
  margin-left: auto; font-size: 9.5px; font-weight: 800; letter-spacing: .5px;
  padding: 2px 6px; border-radius: 5px; border: 1px solid var(--accent);
  background: transparent; color: var(--accent); transition: all .18s;
}

/* ── Toggles ── */
.toggle-list { display: flex; flex-direction: column; }
.tgl-row {
  display: flex; align-items: center; justify-content: space-between;
  padding: 8px 0; gap: 8px;
}
.sp-light .tgl-row { border-bottom: 1px solid rgba(0,0,0,0.07); }
.sp-dark  .tgl-row { border-bottom: 1px solid rgba(255,255,255,0.06); }
.tgl-row:last-child { border-bottom: none; }
.tgl-row.disabled { opacity: .4; }
.tgl-info { display: flex; align-items: center; gap: 8px; min-width: 0; flex: 1; }
.tgl-ico  { font-size: 13px; width: 18px; text-align: center; flex-shrink: 0; }
.tgl-name { font-size: 12px; font-weight: 600; white-space: nowrap; }
.sp-light .tgl-name { color: #334155; }
.sp-dark  .tgl-name { color: #c8d3e0; }
.tgl-desc { font-size: 9.5px; margin-top: 1px; }
.sp-light .tgl-desc { color: #94a3b8; }
.sp-dark  .tgl-desc { color: #4a5f7c; }

.toggle {
  width: 38px; height: 21px; border-radius: 10.5px;
  border: none; position: relative; cursor: pointer; transition: background .2s; flex-shrink: 0;
}
.sp-light .toggle     { background: rgba(0,0,0,0.12); }
.sp-dark  .toggle     { background: rgba(255,255,255,0.12); }
.toggle.on            { background: var(--accent) !important; }
.toggle:disabled      { cursor: not-allowed; }
.toggle::after {
  content: ''; position: absolute; top: 2.5px; left: 2.5px;
  width: 16px; height: 16px; border-radius: 50%; background: #fff;
  box-shadow: 0 1px 4px rgba(0,0,0,.2); transition: transform .2s;
}
.toggle.on::after { transform: translateX(17px); }

/* ── Reset ── */
.reset-btn {
  width: 100%; display: flex; align-items: center; justify-content: center; gap: 7px;
  padding: 10px; border-radius: 9px;
  font-size: 12.5px; font-weight: 700; font-family: inherit; cursor: pointer; transition: all .18s;
}
.sp-light .reset-btn { border: 1px solid rgba(0,0,0,0.10); background: #f7f9fc; color: #94a3b8; }
.sp-light .reset-btn:hover { border-color: #ef4444; color: #ef4444; background: rgba(239,68,68,0.07); }
.sp-dark  .reset-btn { border: 1px solid rgba(255,255,255,0.08); background: #1a2235; color: #4a5f7c; }
.sp-dark  .reset-btn:hover { border-color: #ef4444; color: #ef4444; background: rgba(239,68,68,0.10); }

/* ── Transitions ── */
.sp-slide-enter-active, .sp-slide-leave-active { transition: transform .28s cubic-bezier(.4,0,.2,1); }
.sp-slide-enter-from,   .sp-slide-leave-to     { transform: translateX(100%); }
.fade-enter-active, .fade-leave-active { transition: opacity .2s; }
.fade-enter-from,   .fade-leave-to     { opacity: 0; }
.collapse-enter-active, .collapse-leave-active { transition: all .22s ease; overflow: hidden; }
.collapse-enter-from,   .collapse-leave-to     { opacity: 0; max-height: 0; margin-bottom: 0 !important; }
.collapse-enter-to,     .collapse-leave-from   { max-height: 300px; }
</style>