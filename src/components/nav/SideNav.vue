<template>
  <aside
    class="sidenav"
    :class="[
      `style-${ui.sidebarStyle}`,
      { 'is-collapsed': effectiveCollapsed, 'is-dark': ui.isDark }
    ]"
    :style="navStyle"
    @mouseenter="handleMouseEnter"
    @mouseleave="handleMouseLeave"
  >
    <!-- Accent edge line -->
    <div class="sn-edge" />

    <!-- ── Header ── -->
    <div class="sn-header">
      <div class="sn-logo">
        <div class="logo-gem">
          <span>IE</span>
        </div>
        <Transition name="fade-slide">
          <div v-if="!effectiveCollapsed" class="logo-text">
            <span class="logo-name">Integrated</span>
            <span class="logo-badge">ENTERPRISE</span>
          </div>
        </Transition>
      </div>
      <Transition name="fade-slide">
        <button
          v-if="!effectiveCollapsed"
          class="collapse-btn"
          @click="ui.toggleCollapse()"
          title="Collapse sidebar"
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
        </button>
      </Transition>
    </div>

    <!-- ── Search ── -->
    <Transition name="height-fade">
      <div v-if="ui.showSearch && !effectiveCollapsed" class="sn-search">
        <div class="search-inner" :class="{ focused: searchFocused }">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search modules…"
            @focus="searchFocused = true"
            @blur="searchFocused = false"
          />
          <button v-if="searchQuery" class="search-clear" @click="searchQuery = ''">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
      </div>
    </Transition>

    <!-- Collapsed search icon -->
    <div v-if="ui.showSearch && effectiveCollapsed" class="sn-collapsed-search" @click="ui.toggleCollapse()">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
        <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
      </svg>
    </div>

    <!-- ── Nav Scroll Area ── -->
    <div class="sn-scroll">
      <div v-for="group in filteredNav" :key="group.group" class="nav-group">

        <!-- Group label -->
        <Transition name="fade-slide">
          <div v-if="!effectiveCollapsed" class="group-label">{{ group.group }}</div>
        </Transition>
        <div v-if="effectiveCollapsed" class="group-divider" />

        <!-- Nav items -->
        <div
          v-for="link in group.links"
          :key="link.id"
          class="nav-item"
          :title="effectiveCollapsed ? link.label : undefined"
        >
          <!-- Active indicator -->
          <div v-if="ui.activeId === link.id || ui.flyoutId === link.id" class="active-bar" />

          <button
            class="nav-btn"
            :class="{ active: ui.activeId === link.id || ui.flyoutId === link.id, 'is-open': ui.flyoutId === link.id }"
            @click="handleNavClick(link.id)"
          >
            <!-- Icon -->
            <div v-if="ui.showIcons" class="nav-icon" :class="{ active: ui.activeId === link.id }">
              {{ link.icon }}
            </div>

            <!-- Label + chevron -->
            <Transition name="fade-slide">
              <div v-if="!effectiveCollapsed" class="nav-label-wrap">
                <span class="nav-label">{{ link.label }}</span>
                <span v-if="ui.showBadges && link.badge" class="nav-badge">{{ link.badge }}</span>
                <svg
                  class="nav-chev"
                  :class="{ rotated: ui.flyoutId === link.id }"
                  viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"
                >
                  <polyline points="6 9 12 15 18 9"/>
                </svg>
              </div>
            </Transition>

            <!-- Collapsed badge dot -->
            <span v-if="effectiveCollapsed && ui.showBadges && link.badge" class="badge-dot" />
          </button>
        </div>
      </div>

      <!-- Empty state -->
      <div v-if="filteredNav.length === 0 && !effectiveCollapsed" class="search-empty">
        <span>No results for "{{ searchQuery }}"</span>
      </div>
    </div>

    <!-- ── Footer ── -->
    <div class="sn-footer">
      <!-- Quick action buttons -->
      <Transition name="height-fade">
        <div v-if="!effectiveCollapsed" class="footer-actions">
          <button class="footer-btn" @click="ui.openSettings()" title="Settings">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="3"/>
              <path d="M19.07 4.93l-1.41 1.41M4.93 4.93l1.41 1.41M19.07 19.07l-1.41-1.41M4.93 19.07l1.41-1.41M22 12h-2M4 12H2M12 22v-2M12 4V2"/>
            </svg>
            <span>Settings</span>
          </button>
          <button v-if="ui.isCollapsed" class="footer-btn expand-btn" @click="ui.toggleCollapse()" title="Expand">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <polyline points="9 18 15 12 9 6"/>
            </svg>
          </button>
        </div>
      </Transition>

      <!-- User row -->
      <div class="user-row" ref="userRowRef">
        <button
          class="user-btn"
          :class="{ active: ui.profileOpen, collapsed: effectiveCollapsed }"
          @click.stop="ui.profileOpen = !ui.profileOpen"
        >
          <div class="user-avatar">MK</div>
          <Transition name="fade-slide">
            <div v-if="!effectiveCollapsed" class="user-info">
              <span class="user-name">Manikandan</span>
              <span class="user-role">Developer</span>
            </div>
          </Transition>
          <Transition name="fade-slide">
            <svg v-if="!effectiveCollapsed" class="user-chev" :class="{ rotated: ui.profileOpen }" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <polyline points="6 9 12 15 18 9"/>
            </svg>
          </Transition>
        </button>

        <!-- Profile popup -->
        <Transition name="popup">
          <div
            v-if="ui.profileOpen"
            class="profile-popup"
            :class="{ 'popup-right': effectiveCollapsed }"
            ref="profilePopupRef"
            @click.stop
          >
            <div class="pp-head">
              <div class="pp-avatar">MK</div>
              <div class="pp-info">
                <div class="pp-name">Manikandan K</div>
                <div class="pp-email">mani.dev@enterprise.com</div>
              </div>
              <span class="pp-status">● Online</span>
            </div>
            <div class="pp-divider" />
            <div class="pp-menu">
              <button class="pp-btn" @click="goProfile">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                View Profile
              </button>
              <button class="pp-btn" @click="openSettings">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93l-1.41 1.41M4.93 4.93l1.41 1.41M22 12h-2M4 12H2M12 4V2"/></svg>
                Account Settings
              </button>
              <button class="pp-btn" @click="openSettings">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
                Appearance
              </button>
            </div>
            <div class="pp-divider" />
            <button class="pp-btn danger">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
              Sign Out
            </button>
          </div>
        </Transition>
      </div>

      <!-- Collapsed settings icon -->
      <div v-if="effectiveCollapsed" class="collapsed-footer-icons">
        <button class="cf-btn" @click="ui.openSettings()" title="Settings">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="3"/>
            <path d="M19.07 4.93l-1.41 1.41M4.93 4.93l1.41 1.41M22 12h-2M4 12H2M12 22v-2M12 4V2"/>
          </svg>
        </button>
        <button class="cf-btn" @click="ui.toggleCollapse()" title="Expand sidebar">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <polyline points="9 18 15 12 9 6"/>
          </svg>
        </button>
      </div>
    </div>

    <!-- ── Side Flyout ── -->
    <SideFlyout />
  </aside>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useUIStore } from '@/stores/ui'
import { useNavData } from '@/composables/useNavData'
import SideFlyout from './SideFlyout.vue'

const router = useRouter()
const ui     = useUIStore()
const { NAV } = useNavData()

const searchQuery    = ref('')
const searchFocused  = ref(false)
const isHovering     = ref(false)
const userRowRef     = ref(null)
const profilePopupRef = ref(null)

// Effective collapsed state (respects hover-expand)
const effectiveCollapsed = computed(() =>
  ui.isCollapsed && !(ui.hoverExpand && isHovering.value)
)

// Dynamic sidebar style
const navStyle = computed(() => {
  const a = ui.accent
  const tk = ui.tokens
  const baseStyle = {
    '--sidebar-actual-w': effectiveCollapsed.value ? '64px' : ui.sidebarWidth + 'px',
    'font-size': ui.cssVars['--fs'],
  }

  if (ui.sidebarStyle === 'glass') {
    return {
      ...baseStyle,
      background: ui.isDark ? 'rgba(13,17,23,0.82)' : 'rgba(255,255,255,0.82)',
      backdropFilter: 'blur(24px) saturate(180%)',
      borderRight: `1px solid ${tk.navBorder}`,
    }
  }
  if (ui.sidebarStyle === 'gradient') {
    return {
      ...baseStyle,
      background: ui.isDark
        ? `linear-gradient(175deg, #111520 0%, ${a.hex}22 100%)`
        : `linear-gradient(175deg, #ffffff 0%, ${a.hex}14 100%)`,
      borderRight: `1px solid ${a.hex}30`,
      boxShadow: `4px 0 40px ${a.glow}`,
    }
  }
  if (ui.sidebarStyle === 'minimal') {
    return {
      ...baseStyle,
      background: 'transparent',
      borderRight: 'none',
      boxShadow: 'none',
    }
  }
  return {
    ...baseStyle,
    background: tk.nav,
    borderRight: `1px solid ${tk.navBorder}`,
  }
})

// Filtered nav
const filteredNav = computed(() => {
  const q = searchQuery.value.toLowerCase()
  if (!q) return NAV
  return NAV
    .map(g => ({ ...g, links: g.links.filter(l =>
      l.label.toLowerCase().includes(q) || l.desc.toLowerCase().includes(q)
    )}))
    .filter(g => g.links.length)
})

function handleMouseEnter() { isHovering.value = true }
function handleMouseLeave() { isHovering.value = false }

function handleNavClick(id) {
  ui.activeId = id
  ui.openFlyout(id)
}

function goProfile() {
  ui.profileOpen = false
  ui.closeAll()
  try { router.push('/profile') } catch {}
}

function openSettings() {
  ui.profileOpen = false
  ui.openSettings()
}

// Close profile popup on outside click
function handleClickOutside(e) {
  if (!userRowRef.value?.contains(e.target)) {
    ui.profileOpen = false
  }
}

onMounted(() => document.addEventListener('mousedown', handleClickOutside))
onBeforeUnmount(() => document.removeEventListener('mousedown', handleClickOutside))
</script>

<style scoped>
/* ── Shell ─────────────────────────────────────────── */
.sidenav {
  width: var(--sidebar-actual-w, var(--sidebar-w));
  min-width: var(--sidebar-actual-w, var(--sidebar-w));
  height: 100vh;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  position: relative;
  z-index: 300;
  transition: width var(--tr), min-width var(--tr), background var(--tr), box-shadow var(--tr);
  overflow: visible;
}

/* Glass backdrop only when style-glass */
.sidenav.style-glass { backdrop-filter: blur(24px) saturate(180%); }

/* ── Accent edge ───────────────────────────────────── */
.sn-edge {
  position: absolute; top: 0; right: 0; bottom: 0; width: 1px;
  background: linear-gradient(180deg, transparent 0%, var(--accent) 50%, transparent 100%);
  opacity: 0.3; pointer-events: none; z-index: 1;
}
.style-minimal .sn-edge { opacity: 0.15; }

/* ── Header ────────────────────────────────────────── */
.sn-header {
  height: 62px;
  display: flex; align-items: center; justify-content: space-between;
  padding: 0 14px;
  border-bottom: 1px solid var(--nav-border);
  flex-shrink: 0;
  gap: 10px;
}
.sn-logo {
  display: flex; align-items: center; gap: 10px; overflow: hidden; flex: 1; min-width: 0;
}
.logo-gem {
  width: 36px; height: 36px; border-radius: 10px; flex-shrink: 0;
  background: linear-gradient(135deg, var(--accent), var(--accent-light));
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 3px 14px var(--accent-glow);
  position: relative; overflow: hidden;
}
.logo-gem span { font-weight: 800; font-size: 12px; color: #fff; letter-spacing: 0.5px; position: relative; z-index: 1; }
.logo-gem::before {
  content: ''; position: absolute; inset: 0;
  background: linear-gradient(135deg, rgba(255,255,255,0.2), transparent);
}
.logo-text { display: flex; flex-direction: column; overflow: hidden; }
.logo-name {
  font-family: 'Sora', 'DM Sans', sans-serif;
  font-size: 14.5px; font-weight: 800;
  color: var(--nav-text); white-space: nowrap; line-height: 1.2;
}
.logo-badge {
  font-size: 8px; font-weight: 800; letter-spacing: 1.5px;
  color: var(--accent-light); background: var(--accent-badge);
  padding: 1px 5px; border-radius: 4px;
  display: inline-block; width: fit-content; margin-top: 2px;
  border: 1px solid rgba(255,255,255,0.08);
}

.collapse-btn {
  width: 26px; height: 26px; border-radius: 7px; flex-shrink: 0;
  border: 1px solid var(--nav-border); background: transparent;
  color: var(--nav-muted); display: flex; align-items: center; justify-content: center;
  cursor: pointer; transition: all var(--tr);
}
.collapse-btn:hover { background: var(--accent); color: #fff; border-color: var(--accent); }

/* ── Search ────────────────────────────────────────── */
.sn-search {
  padding: 10px 12px;
  border-bottom: 1px solid var(--nav-border);
  flex-shrink: 0;
}
.search-inner {
  display: flex; align-items: center; gap: 7px;
  background: var(--input-bg);
  border: 1px solid var(--nav-border);
  border-radius: 9px; padding: 7px 10px;
  transition: all var(--tr);
  color: var(--nav-muted);
}
.search-inner.focused {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-glow);
  background: var(--nav-hover);
  color: var(--nav-text);
}
.search-inner input {
  background: none; border: none; outline: none;
  color: var(--nav-text); font-size: 12px; font-family: inherit; width: 100%;
}
.search-inner input::placeholder { color: var(--nav-muted); }
.search-clear {
  background: none; border: none; color: var(--nav-muted);
  cursor: pointer; padding: 0; display: flex; align-items: center;
  transition: color 0.15s;
}
.search-clear:hover { color: var(--nav-text); }

.sn-collapsed-search {
  display: flex; align-items: center; justify-content: center;
  height: 44px; margin: 8px;
  border-radius: 9px; background: var(--nav-hover);
  color: var(--nav-muted); cursor: pointer;
  transition: all var(--tr);
}
.sn-collapsed-search:hover { background: var(--accent); color: #fff; }

/* ── Scroll area ───────────────────────────────────── */
.sn-scroll {
  flex: 1; overflow-y: auto; padding: 8px 0;
  scrollbar-width: thin;
  scrollbar-color: var(--scrollbar) transparent;
}
.nav-group { margin-bottom: 4px; }
.group-label {
  padding: 12px 18px 5px;
  font-size: 9px; font-weight: 800; text-transform: uppercase;
  letter-spacing: 1.6px; color: var(--nav-muted); opacity: 0.55;
  white-space: nowrap;
}
.group-divider {
  height: 1px; background: var(--nav-border);
  margin: 8px 12px; opacity: 0.5;
}

/* ── Nav item ──────────────────────────────────────── */
.nav-item { margin: 2px 8px; position: relative; }
.active-bar {
  position: absolute; left: 0; top: 50%; transform: translateY(-50%);
  width: 3px; height: 60%; background: var(--accent);
  border-radius: 0 3px 3px 0; z-index: 1;
  box-shadow: 0 0 8px var(--accent-glow);
}
.nav-btn {
  display: flex; align-items: center; gap: 10px; width: 100%;
  padding: 9px 10px; border-radius: 9px; border: none;
  background: transparent; color: var(--nav-muted);
  font-size: var(--fs); font-weight: 500; font-family: inherit;
  text-align: left; cursor: pointer;
  transition: all var(--tr);
  position: relative;
}
.nav-btn:hover { background: var(--nav-hover); color: var(--nav-text); }
.nav-btn.active {
  background: var(--nav-active);
  color: var(--accent-light);
  font-weight: 600;
}

/* collapsed: center the icon */
.is-collapsed .nav-btn { padding: 9px; justify-content: center; }
.is-collapsed .nav-item { margin: 2px 6px; }

.nav-icon {
  width: 30px; height: 30px; border-radius: 8px;
  display: flex; align-items: center; justify-content: center;
  font-size: 14px; flex-shrink: 0; font-style: normal;
  background: var(--nav-hover);
  transition: all var(--tr);
}
.nav-btn:hover .nav-icon, .nav-btn.active .nav-icon {
  background: var(--accent-badge);
}
.nav-btn.active .nav-icon { box-shadow: 0 2px 8px var(--accent-glow); }

.nav-label-wrap {
  display: flex; align-items: center; gap: 6px; flex: 1; min-width: 0; overflow: hidden;
}
.nav-label { flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.nav-badge {
  font-size: 9px; font-weight: 800; min-width: 16px; height: 16px;
  background: var(--accent); color: #fff;
  border-radius: 8px; padding: 0 4px;
  display: flex; align-items: center; justify-content: center;
}
.nav-chev {
  width: 11px; height: 11px; flex-shrink: 0;
  color: var(--nav-muted); opacity: 0.6;
  transition: transform var(--tr);
}
.nav-chev.rotated { transform: rotate(180deg); opacity: 1; color: var(--accent-light); }

.badge-dot {
  position: absolute; top: 6px; right: 6px;
  width: 7px; height: 7px; border-radius: 50%;
  background: var(--accent); border: 2px solid var(--nav-bg);
  box-shadow: 0 0 6px var(--accent-glow);
}

.search-empty {
  padding: 24px 16px; text-align: center;
  font-size: 12px; color: var(--nav-muted);
}

/* ── Footer ────────────────────────────────────────── */
.sn-footer {
  border-top: 1px solid var(--nav-border);
  padding: 10px 10px 12px;
  flex-shrink: 0;
}
.footer-actions {
  display: flex; align-items: center; gap: 6px;
  margin-bottom: 8px;
}
.footer-btn {
  display: flex; align-items: center; gap: 6px;
  flex: 1; padding: 7px 10px; border-radius: 8px;
  border: 1px solid var(--nav-border); background: transparent;
  color: var(--nav-muted); font-size: 11px; font-weight: 600;
  font-family: inherit; cursor: pointer; transition: all var(--tr);
}
.footer-btn:hover { background: var(--accent); color: #fff; border-color: var(--accent); }
.expand-btn { flex: 0; padding: 7px; }

/* User button */
.user-btn {
  display: flex; align-items: center; gap: 10px; width: 100%;
  padding: 8px 10px; border-radius: 10px;
  border: 1px solid var(--nav-border); background: var(--nav-hover);
  cursor: pointer; transition: all var(--tr);
}
.user-btn:hover, .user-btn.active { border-color: var(--accent); background: var(--nav-active); }
.user-btn.collapsed { padding: 8px; justify-content: center; }

.user-avatar {
  width: 30px; height: 30px; border-radius: 8px; flex-shrink: 0;
  background: linear-gradient(135deg, var(--accent), var(--accent-light));
  display: flex; align-items: center; justify-content: center;
  font-size: 11px; font-weight: 800; color: #fff;
  box-shadow: 0 2px 8px var(--accent-glow);
}
.user-info { flex: 1; overflow: hidden; text-align: left; }
.user-name { display: block; font-size: 12.5px; font-weight: 700; color: var(--nav-text); white-space: nowrap; }
.user-role { display: block; font-size: 10px; color: var(--nav-muted); white-space: nowrap; margin-top: 1px; }
.user-chev { width: 11px; height: 11px; color: var(--nav-muted); flex-shrink: 0; transition: transform var(--tr); }
.user-chev.rotated { transform: rotate(180deg); color: var(--accent-light); }

/* ── Profile Popup ─────────────────────────────────── */
.profile-popup {
  position: absolute; bottom: calc(100% + 8px); left: 0; right: 0;
  background: var(--pop-bg);
  border: 1px solid var(--pop-border);
  border-radius: 14px; padding: 6px;
  box-shadow: var(--shadow);
  z-index: 9999;
}
.profile-popup.popup-right {
  left: calc(100% + 10px); bottom: 0; right: auto; width: 230px;
}
.pp-head {
  display: flex; align-items: center; gap: 10px;
  padding: 10px 10px 12px;
}
.pp-avatar {
  width: 38px; height: 38px; border-radius: 10px; flex-shrink: 0;
  background: linear-gradient(135deg, var(--accent), var(--accent-light));
  display: flex; align-items: center; justify-content: center;
  font-size: 13px; font-weight: 800; color: #fff;
}
.pp-info { flex: 1; overflow: hidden; }
.pp-name { font-size: 13.5px; font-weight: 700; color: var(--text); white-space: nowrap; }
.pp-email { font-size: 10.5px; color: var(--text-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pp-status { font-size: 10px; color: var(--success); font-weight: 700; white-space: nowrap; }
.pp-divider { height: 1px; background: var(--border); margin: 4px 0; }
.pp-menu { display: flex; flex-direction: column; gap: 2px; }
.pp-btn {
  display: flex; align-items: center; gap: 10px; width: 100%;
  padding: 9px 10px; border-radius: 9px;
  border: none; background: transparent;
  color: var(--text2); font-size: 13px; font-weight: 500;
  font-family: inherit; cursor: pointer; text-align: left;
  transition: all 0.15s;
}
.pp-btn svg { width: 15px; height: 15px; opacity: 0.55; flex-shrink: 0; }
.pp-btn:hover { background: var(--hover); color: var(--accent); }
.pp-btn:hover svg { opacity: 1; }
.pp-btn.danger { color: var(--danger); margin-top: 2px; }
.pp-btn.danger:hover { background: var(--danger-bg); }

/* ── Collapsed footer icons ───────────────────────── */
.collapsed-footer-icons {
  display: flex; flex-direction: column; gap: 6px; margin-top: 8px;
}
.cf-btn {
  width: 100%; height: 32px; border-radius: 8px;
  border: 1px solid var(--nav-border); background: transparent;
  color: var(--nav-muted); display: flex; align-items: center; justify-content: center;
  cursor: pointer; transition: all var(--tr);
}
.cf-btn:hover { background: var(--accent); color: #fff; border-color: var(--accent); }

/* ── Transitions ───────────────────────────────────── */
.fade-slide-enter-active, .fade-slide-leave-active { transition: all 0.18s ease; }
.fade-slide-enter-from, .fade-slide-leave-to { opacity: 0; transform: translateX(-6px); }

.height-fade-enter-active, .height-fade-leave-active { transition: all 0.22s ease; overflow: hidden; }
.height-fade-enter-from, .height-fade-leave-to { opacity: 0; max-height: 0 !important; padding-top: 0 !important; padding-bottom: 0 !important; }
.height-fade-enter-to, .height-fade-leave-from { max-height: 200px; }

.popup-enter-active, .popup-leave-active { transition: all 0.2s cubic-bezier(.16,1,.3,1); }
.popup-enter-from, .popup-leave-to { opacity: 0; transform: translateY(8px) scale(0.97); }

/* ── Responsive ────────────────────────────────────── */
@media (max-width: 768px) {
  .sidenav { position: fixed; left: 0; top: 0; z-index: 500; }
}
</style>
