<template>
  <div id="app" :style="ui.cssVars" :class="appClass">

    <!-- ── Side nav mode ── -->
    <template v-if="ui.navMode === 'side' && !ui.navHidden">
      <SideNav />
      <SideFlyout />
      <MainArea />
    </template>

    <!-- ── Top nav mode ── -->
    <template v-else-if="ui.navMode === 'top' && !ui.navHidden">
      <div class="top-layout">
        <TopNav />
        <div class="top-content">
          <div class="top-inner" :style="topContentStyle">
            <router-view />
          </div>
        </div>
      </div>
      <SettingsPanel />
    </template>

    <!-- ── Nav hidden (focus mode) ── -->
    <template v-else>
      <div class="focus-layout">
        <div class="focus-header">
          <button class="focus-show-btn" @click="ui.toggleNavHide()">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="3" y1="6" x2="21" y2="6"/>
              <line x1="3" y1="12" x2="21" y2="12"/>
              <line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
            Show Navigation
          </button>
          <button class="focus-settings-btn" @click="ui.openSettings()">⚙</button>
        </div>
        <div class="focus-content" :style="topContentStyle">
          <router-view />
        </div>
      </div>
      <SettingsPanel />
    </template>

  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useUIStore } from '@/stores/ui'
import SideNav      from '@/components/nav/SideNav.vue'
import TopNav       from '@/components/nav/TopNav.vue'
import SideFlyout   from '@/components/nav/SideFlyout.vue'
import MainArea     from '@/components/MainArea.vue'
import SettingsPanel from '@/components/SettingsPanel.vue'

const ui = useUIStore()

const appClass = computed(() => ({
  'theme-dark':  ui.isDark,
  'theme-light': !ui.isDark,
  'compact':     ui.compactMode,
  'no-anim':     !ui.animEnabled,
}))

const topContentStyle = computed(() => ({
  maxWidth: ui.contentWidth ? ui.contentWidth + 'px' : 'none',
  margin:   ui.contentWidth ? '0 auto' : undefined,
  padding:  `var(--pad, 24px)`,
}))
</script>

<style>
/* ── Global Resets ─────────────────────────────────── */
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

html {
  font-size: var(--fs, 13px);
  height: 100%;
}
body {
  height: 100%; overflow: hidden;
  font-family: 'Sora', 'DM Sans', 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
  background: var(--bg, #09101f);
  color: var(--text, #eef2f7);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  line-height: 1.55;
}

/* ── App Shell ─────────────────────────────────────── */
#app {
  display: flex;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
  background: var(--bg);
  color: var(--text);
  transition: background var(--tr, .22s), color var(--tr, .22s);
}

/* No animation class */
.no-anim *, .no-anim *::before, .no-anim *::after { transition: none !important; animation: none !important; }

/* ── Top layout ────────────────────────────────────── */
.top-layout { display: flex; flex-direction: column; width: 100%; height: 100%; overflow: hidden; }
.top-content { flex: 1; overflow-y: auto; scrollbar-width: thin; scrollbar-color: var(--scrollbar) transparent; }
.top-inner   { min-height: 100%; }

/* ── Focus (nav-hidden) layout ─────────────────────── */
.focus-layout { display: flex; flex-direction: column; width: 100%; height: 100%; overflow: hidden; }
.focus-header {
  height: 48px; background: var(--surface); border-bottom: 1px solid var(--border);
  display: flex; align-items: center; justify-content: space-between; padding: 0 20px;
  flex-shrink: 0;
}
.focus-show-btn {
  display: flex; align-items: center; gap: 7px;
  padding: 6px 14px; border-radius: 8px; border: 1px solid var(--border);
  background: transparent; color: var(--text-muted);
  font-size: 12.5px; font-weight: 700; font-family: inherit; cursor: pointer; transition: all .18s;
}
.focus-show-btn:hover { border-color: var(--accent); color: var(--accent); }
.focus-settings-btn {
  width: 32px; height: 32px; border-radius: 8px; border: 1px solid var(--border);
  background: transparent; color: var(--text-muted); font-size: 14px;
  display: flex; align-items: center; justify-content: center; cursor: pointer; transition: all .18s;
}
.focus-settings-btn:hover { border-color: var(--accent); color: var(--accent); }
.focus-content { flex: 1; overflow-y: auto; scrollbar-width: thin; }

/* ── Scrollbars ────────────────────────────────────── */
::-webkit-scrollbar       { width: 5px; height: 5px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: var(--scrollbar); border-radius: 3px; }
::-webkit-scrollbar-thumb:hover { background: var(--accent-soft); }

/* ── Buttons / inputs global reset ────────────────── */
button { cursor: pointer; font-family: inherit; }
input, select, textarea { font-family: inherit; }

/* ── Content max-width ─────────────────────────────── */
.m-body {
  flex: 1;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: var(--scrollbar) transparent;
}
</style>
