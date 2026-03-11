<template>
  <div class="main" :class="{ compact: ui.compactMode }">

    <!-- ── Page Header ── -->
    <div v-if="ui.navMode === 'side'" class="m-header" :class="{ sticky: ui.stickyHeader, scrolled: scrolled }">

      <!-- Left: hamburger + breadcrumb -->
      <div class="m-header-left">
        <button class="icon-btn" @click="ui.toggleNavHide()" title="Toggle sidebar">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="3" y1="6" x2="21" y2="6"/>
            <line x1="3" y1="12" x2="21" y2="12"/>
            <line x1="3" y1="18" x2="21" y2="18"/>
          </svg>
        </button>

        <div v-if="ui.showBreadcrumb" class="breadcrumb">
          <span class="bc-root">Integrated</span>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="9 18 15 12 9 6"/>
          </svg>
          <span class="bc-page">{{ currentPageTitle }}</span>
        </div>
      </div>

      <!-- Right: search, theme toggle, bell, settings, user -->
      <div class="m-header-right">

        <!-- Search -->
        <div v-if="ui.showSearch" class="hdr-search" :class="{ focused: searchFocused }">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            type="text" placeholder="Search..." v-model="searchQuery"
            @focus="searchFocused = true" @blur="searchFocused = false"
          />
        </div>

        <!-- Theme Toggle -->
        <button
          class="icon-btn theme-toggle"
          :title="ui.isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'"
          @click="ui.setTheme(ui.isDark ? 'light' : 'dark')"
        >
          <!-- Sun icon (shown in dark mode → click to go light) -->
          <Transition name="theme-icon" mode="out-in">
            <svg v-if="ui.isDark" key="sun" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="5"/>
              <line x1="12" y1="1"  x2="12" y2="3"/>
              <line x1="12" y1="21" x2="12" y2="23"/>
              <line x1="4.22" y1="4.22"  x2="5.64" y2="5.64"/>
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
              <line x1="1"  y1="12" x2="3"  y2="12"/>
              <line x1="21" y1="12" x2="23" y2="12"/>
              <line x1="4.22"  y1="19.78" x2="5.64"  y2="18.36"/>
              <line x1="18.36" y1="5.64"   x2="19.78" y2="4.22"/>
            </svg>
            <!-- Moon icon (shown in light mode → click to go dark) -->
            <svg v-else key="moon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
            </svg>
          </Transition>
        </button>

        <!-- Notification Bell -->
        <div v-if="ui.showNotifs" class="notif-wrap" ref="notifWrapRef">
          <button class="icon-btn" :class="{ active: ui.notifOpen }" @click="ui.notifOpen = !ui.notifOpen">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
            </svg>
            <span class="notif-dot"></span>
          </button>
          <NotificationsPanel :open="ui.notifOpen" @close="ui.notifOpen = false" />
        </div>

        <!-- Settings -->
        <button class="icon-btn" @click="ui.openSettings()" title="Settings">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="3"/>
            <path d="M19.07 4.93l-1.41 1.41M4.93 4.93l1.41 1.41M19.07 19.07l-1.41-1.41M4.93 19.07l1.41-1.41M22 12h-2M4 12H2M12 22v-2M12 4V2"/>
          </svg>
        </button>

        <!-- User avatar -->
        <button class="hdr-avatar" @click="goProfile">
          <span>MK</span>
        </button>

      </div>
    </div>

    <!-- ── Content Area ── -->
    <div class="m-content" ref="contentRef" @scroll="onScroll">
      <div class="m-inner" :style="contentStyle">
        <router-view />
      </div>
    </div>

    <!-- Settings Panel -->
    <SettingsPanel />

  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUIStore } from '@/stores/ui'
import SettingsPanel from '@/components/SettingsPanel.vue'
import NotificationsPanel from '@/components/NotificationsPanel.vue'

const ui = useUIStore()
const router = useRouter()
const route  = useRoute()

const searchQuery   = ref('')
const searchFocused = ref(false)
const scrolled      = ref(false)
const contentRef    = ref(null)
const notifWrapRef  = ref(null)

const PAGE_TITLES = {
  '/':            'Dashboard',
  '/Dp-Reports':  'DP Reports',
  '/profile':     'My Profile',
}

const currentPageTitle = computed(() =>
  PAGE_TITLES[route.path] || route.name || 'Dashboard'
)

const contentStyle = computed(() => ({
  maxWidth: ui.contentWidth ? ui.contentWidth + 'px' : 'none',
  margin:   ui.contentWidth ? '0 auto' : undefined,
  padding:  `var(--pad, 24px)`,
}))

function onScroll(e) { scrolled.value = e.target.scrollTop > 8 }

function goProfile() {
  try { router.push('/profile') } catch {}
}

function handleClickOutside(e) {
  if (notifWrapRef.value && !notifWrapRef.value.contains(e.target)) {
    ui.notifOpen = false
  }
}

onMounted(()    => document.addEventListener('mousedown', handleClickOutside))
onBeforeUnmount(()=> document.removeEventListener('mousedown', handleClickOutside))
</script>

<style scoped>
.main {
  flex: 1; display: flex; flex-direction: column; overflow: hidden;
  background: var(--bg); transition: all var(--tr);
}

/* ── Header ── */
.m-header {
  height: 56px; background: var(--surface); border-bottom: 1px solid var(--border);
  display: flex; align-items: center; padding: 0 20px; gap: 10px;
  flex-shrink: 0; transition: box-shadow var(--tr), background var(--tr);
  z-index: 10;
}
.m-header.sticky   { position: sticky; top: 0; }
.m-header.scrolled { box-shadow: var(--sh-sm); }
.compact .m-header { height: 48px; padding: 0 14px; }

.m-header-left  { display: flex; align-items: center; gap: 10px; flex: 1; min-width: 0; }
.m-header-right { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }

/* Breadcrumb */
.breadcrumb { display: flex; align-items: center; gap: 5px; font-size: 12.5px; }
.bc-root { color: var(--text-muted); }
.bc-page { color: var(--text); font-weight: 700; }

/* ── Icon button ── */
.icon-btn {
  width: 34px; height: 34px; border-radius: 9px;
  border: 1px solid var(--border); background: transparent;
  color: var(--text-muted); display: flex; align-items: center; justify-content: center;
  cursor: pointer; transition: all var(--tr); position: relative;
}
.icon-btn:hover, .icon-btn.active {
  border-color: var(--accent); color: var(--accent); background: var(--accent-soft);
}

/* ── Theme toggle special styling ── */
.theme-toggle {
  overflow: hidden;
}
/* Sun ray glow in dark mode on hover */
.theme-toggle:hover {
  border-color: var(--accent);
  color: var(--accent);
  background: var(--accent-soft);
}

/* Icon swap animation */
.theme-icon-enter-active,
.theme-icon-leave-active { transition: opacity .18s ease, transform .18s ease; }
.theme-icon-enter-from   { opacity: 0; transform: rotate(-30deg) scale(0.7); }
.theme-icon-leave-to     { opacity: 0; transform: rotate(30deg)  scale(0.7); }

/* Notification dot */
.notif-dot {
  width: 8px; height: 8px; border-radius: 50%; background: var(--red);
  position: absolute; top: 4px; right: 4px; border: 2px solid var(--surface);
}

/* Search */
.hdr-search {
  display: flex; align-items: center; gap: 7px;
  background: var(--input-bg); border: 1px solid var(--border);
  border-radius: 9px; padding: 0 11px; height: 34px;
  transition: all var(--tr); color: var(--text-muted);
  width: 180px;
}
.hdr-search.focused {
  border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-soft);
  color: var(--text); width: 220px;
}
.hdr-search input {
  background: transparent; border: none; outline: none;
  font-size: 12.5px; color: var(--text); font-family: inherit; width: 100%;
}
.hdr-search input::placeholder { color: var(--text-muted); }

/* User avatar */
.hdr-avatar {
  width: 34px; height: 34px; border-radius: 9px;
  background: linear-gradient(135deg, var(--accent), var(--accent-dark));
  display: flex; align-items: center; justify-content: center;
  color: #fff; font-size: 11px; font-weight: 800;
  border: none; cursor: pointer; transition: all var(--tr);
  font-family: 'Sora', sans-serif;
}
.hdr-avatar:hover { transform: scale(1.06); box-shadow: 0 4px 12px var(--accent-glow); }

/* Notif wrap */
.notif-wrap { position: relative; }

/* Content */
.m-content { flex: 1; overflow-y: auto; scrollbar-width: thin; scrollbar-color: var(--scrollbar) transparent; }
.m-inner   { min-height: 100%; }

@media (max-width: 768px) {
  .m-header { padding: 0 12px; height: 50px; }
  .hdr-search { width: 120px; }
  .hdr-search.focused { width: 150px; }
  .bc-root, .breadcrumb svg { display: none; }
}
</style>