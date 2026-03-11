<template>
  <div class="topnav-wrap" :class="{ 'is-floating': ui.topbarStyle === 'floating' }">
    <nav
      class="topnav"
      :class="[
        `style-${ui.topbarStyle}`,
        { 'is-scrolled': scrolled, 'is-dark': ui.isDark, 'is-blur': ui.topbarBlur }
      ]"
      :style="topnavStyle"
    >
      <!-- ── Logo ── -->
      <div class="t-logo">
        <div class="logo-gem">
          <span>IE</span>
        </div>
        <div class="logo-text">
          <span class="logo-name">Integrated</span>
          <span class="logo-badge">ENTERPRISE</span>
        </div>
      </div>

      <!-- ── Desktop Nav Items ── -->
      <div class="t-nav desktop-only">
        <div
          v-for="link in allLinks"
          :key="link.id"
          class="t-item"
          ref="dropRefs"
        >
          <button
            class="t-btn"
            :class="{ active: ui.dropId === link.id || ui.activeId === link.id }"
            @click="handleDrop(link.id)"
          >
            <span>{{ link.label }}</span>
            <svg
              class="t-chev"
              :class="{ rotated: ui.dropId === link.id }"
              viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"
            >
              <polyline points="6 9 12 15 18 9"/>
            </svg>
            <span v-if="ui.showBadges && link.badge" class="t-badge">{{ link.badge }}</span>
          </button>

          <!-- Dropdown -->
          <Transition name="dropdown">
            <div v-if="ui.dropId === link.id" class="t-dropdown" @click.stop>
              <div class="drop-header">
                <div class="drop-icon">{{ link.icon }}</div>
                <div>
                  <div class="drop-title">{{ link.label }}</div>
                  <div class="drop-sub">{{ link.desc }}</div>
                </div>
              </div>
              <div class="drop-grid">
                <div v-for="sec in link.sections" :key="sec.title" class="drop-col">
                  <div class="drop-col-title">{{ sec.title }}</div>
                  <a
                    v-for="lnk in sec.links"
                    :key="lnk.t"
                    href="#"
                    class="drop-lnk"
                    @click.prevent="handleDropLink(link.id)"
                  >
                    <div class="drop-lnk-ico">{{ lnk.i }}</div>
                    <div class="drop-lnk-body">
                      <span class="drop-lnk-txt">{{ lnk.t }}</span>
                      <span v-if="lnk.d" class="drop-lnk-desc">{{ lnk.d }}</span>
                    </div>
                  </a>
                </div>
              </div>
            </div>
          </Transition>
        </div>
      </div>

      <!-- ── Right Tools ── -->
      <div class="t-right">

        <!-- Search -->
        <div v-if="ui.showSearch" class="t-search desktop-only" :class="{ focused: searchFocused }">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search…"
            @focus="searchFocused = true"
            @blur="searchFocused = false"
          />
          <kbd v-if="!searchFocused && !searchQuery" class="search-kbd">⌘K</kbd>
        </div>

        <!-- Notifications -->
        <div v-if="ui.showNotifs" class="notif-wrap desktop-only" ref="notifWrapRef">
          <button
            class="icon-btn"
            :class="{ active: ui.notifOpen }"
            @click.stop="ui.notifOpen = !ui.notifOpen"
            title="Notifications"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/>
              <path d="M13.73 21a2 2 0 01-3.46 0"/>
            </svg>
            <span class="notif-dot" />
          </button>

          <Transition name="popup">
            <div v-if="ui.notifOpen" class="notif-panel" @click.stop>
              <div class="notif-head">
                <span class="notif-title">Notifications</span>
                <span class="notif-count">3 new</span>
              </div>
              <div class="notif-list">
                <div
                  v-for="(n, i) in notifications"
                  :key="i"
                  class="notif-item"
                  :class="{ unread: n.unread }"
                >
                  <div class="notif-ico">{{ n.icon }}</div>
                  <div class="notif-body">
                    <div class="notif-msg">{{ n.msg }}</div>
                    <div class="notif-time">{{ n.time }}</div>
                  </div>
                  <div v-if="n.unread" class="notif-pip" />
                </div>
              </div>
              <button class="notif-all">View all notifications</button>
            </div>
          </Transition>
        </div>

        <!-- Settings -->
        <button class="icon-btn desktop-only" @click="ui.openSettings()" title="Settings">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="3"/>
            <path d="M19.07 4.93l-1.41 1.41M4.93 4.93l1.41 1.41M19.07 19.07l-1.41-1.41M4.93 19.07l1.41-1.41M22 12h-2M4 12H2M12 22v-2M12 4V2"/>
          </svg>
        </button>

        <!-- User ── -->
        <div class="user-wrap desktop-only" ref="userWrapRef">
          <button
            class="t-user"
            :class="{ active: ui.profileOpen }"
            @click.stop="ui.profileOpen = !ui.profileOpen"
          >
            <div class="t-avatar">MK</div>
            <div class="t-uinfo">
              <span class="t-uname">Manikandan</span>
              <span class="t-urole">Developer</span>
            </div>
            <svg class="u-chev" :class="{ rotated: ui.profileOpen }" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <polyline points="6 9 12 15 18 9"/>
            </svg>
          </button>

          <Transition name="popup">
            <div v-if="ui.profileOpen" class="user-popup" @click.stop>
              <div class="up-head">
                <div class="up-avatar">MK</div>
                <div class="up-info">
                  <div class="up-name">Manikandan K</div>
                  <div class="up-email">mani.dev@enterprise.com</div>
                </div>
                <span class="up-status">● Online</span>
              </div>
              <div class="up-divider" />
              <div class="up-menu">
                <a href="#" class="up-lnk" @click.prevent="goProfile">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                  My Profile
                </a>
                <a href="#" class="up-lnk" @click.prevent="openSettings">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93l-1.41 1.41M4.93 4.93l1.41 1.41M22 12h-2M4 12H2M12 4V2"/></svg>
                  Account Settings
                </a>
                <a href="#" class="up-lnk" @click.prevent>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
                  Appearance
                </a>
              </div>
              <div class="up-divider" />
              <button class="up-logout">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                Sign Out
              </button>
            </div>
          </Transition>
        </div>

        <!-- Mobile toggle -->
        <button class="mobile-toggle" @click="ui.mobileOpen = true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="3" y1="8" x2="21" y2="8"/>
            <line x1="3" y1="16" x2="21" y2="16"/>
          </svg>
        </button>
      </div>
    </nav>

    <!-- ── Mobile Drawer ── -->
    <Transition name="fade">
      <div v-if="ui.mobileOpen" class="mobile-overlay" @click="ui.mobileOpen = false" />
    </Transition>

    <Transition name="slide-left">
      <div v-if="ui.mobileOpen" class="mobile-drawer">
        <div class="md-header">
          <div class="t-logo">
            <div class="logo-gem"><span>IE</span></div>
            <span class="logo-name" style="font-size:14px; font-weight:800; color:var(--nav-text)">Integrated</span>
          </div>
          <div style="display:flex; gap:8px;">
            <button class="icon-btn" @click="ui.openSettings()">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93l-1.41 1.41M22 12h-2M4 12H2M12 4V2"/></svg>
            </button>
            <button class="icon-btn close-icon" @click="ui.mobileOpen = false">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
        </div>

        <div class="md-content">
          <div v-for="link in allLinks" :key="link.id" class="md-section">
            <button
              class="md-toggle"
              :class="{ active: mobileActiveId === link.id }"
              @click="mobileActiveId = mobileActiveId === link.id ? null : link.id"
            >
              <div style="display:flex; align-items:center; gap:10px;">
                <span class="md-icon">{{ link.icon }}</span>
                <span>{{ link.label }}</span>
              </div>
              <svg class="md-chev" :class="{ rotated: mobileActiveId === link.id }" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <polyline points="6 9 12 15 18 9"/>
              </svg>
            </button>

            <Transition name="expand">
              <div v-if="mobileActiveId === link.id" class="md-links">
                <template v-for="sec in link.sections" :key="sec.title">
                  <div class="md-sec-title">{{ sec.title }}</div>
                  <a
                    v-for="lnk in sec.links"
                    :key="lnk.t"
                    href="#"
                    class="md-lnk"
                    @click.prevent="ui.mobileOpen = false"
                  >
                    <span class="md-lnk-ico">{{ lnk.i }}</span>
                    <div>
                      <div class="md-lnk-txt">{{ lnk.t }}</div>
                      <div class="md-lnk-desc">{{ lnk.d }}</div>
                    </div>
                  </a>
                </template>
              </div>
            </Transition>
          </div>
        </div>

        <div class="md-footer">
          <div class="md-user">
            <div class="t-avatar large">MK</div>
            <div>
              <div class="t-uname">Manikandan K</div>
              <div class="t-urole">Developer</div>
            </div>
          </div>
          <button class="md-logout">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            Sign Out
          </button>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { useUIStore } from '@/stores/ui'
import { useNavData } from '@/composables/useNavData'

const router = useRouter()
const ui = useUIStore()
const { allLinks } = useNavData()

const scrolled       = ref(false)
const searchQuery    = ref('')
const searchFocused  = ref(false)
const mobileActiveId = ref(null)
const notifWrapRef   = ref(null)
const userWrapRef    = ref(null)

const notifications = [
  { icon: '📊', msg: 'Revenue report is ready', time: '2 min ago', unread: true },
  { icon: '🔔', msg: 'New user registered',     time: '1 hr ago',  unread: true },
  { icon: '✅', msg: 'Deployment successful',    time: '3 hr ago',  unread: false },
  { icon: '📦', msg: 'Inventory low on SKU-42', time: '5 hr ago',  unread: false },
]

const topnavStyle = computed(() => {
  const tk = ui.tokens
  const a  = ui.accent
  if (ui.topbarStyle === 'floating') {
    return {
      background: ui.isDark ? 'rgba(13,17,23,0.88)' : 'rgba(255,255,255,0.9)',
      backdropFilter: ui.topbarBlur ? 'blur(24px) saturate(160%)' : 'none',
      border: `1px solid ${tk.navBorder}`,
      borderRadius: '14px',
      boxShadow: ui.isDark ? '0 8px 32px rgba(0,0,0,0.5)' : `0 8px 32px rgba(0,0,0,0.1)`,
    }
  }
  if (ui.topbarStyle === 'compact') {
    return {
      background: tk.nav,
      backdropFilter: ui.topbarBlur ? 'blur(16px)' : 'none',
      borderBottom: `1px solid ${tk.navBorder}`,
      height: '50px',
    }
  }
  return {
    background: ui.topbarBlur
      ? (ui.isDark ? 'rgba(13,17,23,0.92)' : 'rgba(255,255,255,0.92)')
      : tk.nav,
    backdropFilter: ui.topbarBlur ? 'blur(20px)' : 'none',
    borderBottom: `1px solid ${tk.navBorder}`,
    boxShadow: scrolled.value ? tk.shadowSm : 'none',
  }
})

function handleDrop(id) {
  ui.openDrop(id)
  ui.activeId = id
}
function handleDropLink(linkId) {
  ui.activeId = linkId
  ui.closeAll()
}
function goProfile() {
  ui.profileOpen = false
  try { router.push('/profile') } catch {}
}
function openSettings() {
  ui.profileOpen = false
  ui.openSettings()
}

function handleScroll() { scrolled.value = window.scrollY > 10 }

function handleClickOutside(e) {
  if (!notifWrapRef.value?.contains(e.target)) ui.notifOpen = false
  if (!userWrapRef.value?.contains(e.target))  ui.profileOpen = false
  if (!e.target.closest('.t-item')) ui.dropId = null
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
  document.addEventListener('mousedown', handleClickOutside)
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', handleScroll)
  document.removeEventListener('mousedown', handleClickOutside)
})
</script>

<style scoped>
/* ── Wrapper ───────────────────────────────────────── */
.topnav-wrap { position: sticky; top: 0; z-index: 200; }
.topnav-wrap.is-floating { padding: 10px 16px 0; background: transparent; }

/* ── Nav shell ─────────────────────────────────────── */
.topnav {
  height: 62px; display: flex; align-items: center;
  padding: 0 20px; gap: 0; position: relative;
  transition: all var(--tr);
}
.topnav.style-compact { height: 50px; }

/* ── Logo ──────────────────────────────────────────── */
.t-logo {
  display: flex; align-items: center; gap: 10px;
  margin-right: 20px; flex-shrink: 0;
}
.logo-gem {
  width: 34px; height: 34px; border-radius: 9px;
  background: linear-gradient(135deg, var(--accent), var(--accent-light));
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 2px 12px var(--accent-glow);
  position: relative; overflow: hidden; flex-shrink: 0;
}
.logo-gem span { font-weight: 800; font-size: 11px; color: #fff; position: relative; z-index: 1; }
.logo-gem::before { content: ''; position: absolute; inset: 0; background: linear-gradient(135deg, rgba(255,255,255,0.18), transparent); }
.logo-text { display: flex; flex-direction: column; line-height: 1; }
.logo-name { font-family: 'Sora', 'DM Sans', sans-serif; font-size: 14px; font-weight: 800; color: var(--nav-text); }
.logo-badge {
  font-size: 8px; font-weight: 800; letter-spacing: 1px;
  color: var(--accent-light); background: var(--accent-badge);
  padding: 1px 4px; border-radius: 3px; margin-top: 2px;
  width: fit-content;
}

/* ── Desktop nav items ─────────────────────────────── */
.t-nav { display: flex; align-items: center; gap: 2px; flex: 1; }
.t-item { position: relative; }
.t-btn {
  display: flex; align-items: center; gap: 5px;
  padding: 7px 11px; border-radius: 9px; border: none;
  background: transparent; color: var(--nav-muted);
  font-size: var(--fs); font-weight: 500; font-family: inherit;
  cursor: pointer; white-space: nowrap;
  transition: all var(--tr); position: relative;
}
.t-btn:hover { background: var(--nav-hover); color: var(--nav-text); }
.t-btn.active { color: var(--accent-light); font-weight: 700; }
.t-btn.active::after {
  content: ''; position: absolute; bottom: -2px; left: 50%; transform: translateX(-50%);
  width: 16px; height: 2px; background: var(--accent); border-radius: 2px;
}
.t-chev { width: 11px; height: 11px; transition: transform var(--tr); opacity: 0.6; }
.t-chev.rotated { transform: rotate(180deg); opacity: 1; }
.t-badge {
  font-size: 9px; font-weight: 800; min-width: 14px; height: 14px;
  background: var(--accent); color: #fff; border-radius: 7px;
  padding: 0 3px; display: inline-flex; align-items: center; justify-content: center;
}

/* ── Dropdown ──────────────────────────────────────── */
.t-dropdown {
  position: absolute; top: calc(100% + 10px); left: 0;
  min-width: 460px; background: var(--pop-bg);
  border: 1px solid var(--pop-border); border-radius: 16px;
  box-shadow: var(--shadow); padding: 16px; z-index: 500;
}
.drop-header {
  display: flex; align-items: center; gap: 12px;
  padding-bottom: 14px; margin-bottom: 14px;
  border-bottom: 1px solid var(--border);
}
.drop-icon {
  width: 40px; height: 40px; border-radius: 10px;
  background: var(--accent-badge); font-size: 18px;
  display: flex; align-items: center; justify-content: center;
}
.drop-title { font-size: 14px; font-weight: 800; color: var(--text); }
.drop-sub { font-size: 11px; color: var(--text-muted); margin-top: 2px; }
.drop-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 20px; }
.drop-col-title {
  font-size: 9px; font-weight: 800; text-transform: uppercase;
  letter-spacing: 1.4px; color: var(--accent); margin-bottom: 8px;
  padding-bottom: 6px; border-bottom: 1px solid var(--border);
}
.drop-lnk {
  display: flex; align-items: center; gap: 10px;
  padding: 8px; border-radius: 10px; text-decoration: none;
  transition: all 0.15s; margin-bottom: 2px;
}
.drop-lnk:hover { background: var(--hover); }
.drop-lnk-ico {
  width: 32px; height: 32px; border-radius: 8px;
  background: var(--accent-badge); font-size: 15px;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  transition: all 0.15s;
}
.drop-lnk:hover .drop-lnk-ico { background: var(--accent); filter: saturate(1.2) brightness(1.1); }
.drop-lnk-txt { display: block; font-size: 13px; font-weight: 600; color: var(--text); }
.drop-lnk-desc { display: block; font-size: 10.5px; color: var(--text-muted); margin-top: 1px; }

/* ── Right tools ───────────────────────────────────── */
.t-right { display: flex; align-items: center; gap: 8px; margin-left: auto; }

.t-search {
  display: flex; align-items: center; gap: 7px;
  background: var(--input-bg); border: 1px solid var(--nav-border);
  border-radius: 10px; padding: 7px 12px;
  transition: all var(--tr);
  color: var(--nav-muted);
}
.t-search.focused {
  border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-glow);
  background: var(--nav-hover); color: var(--nav-text);
}
.t-search input {
  background: none; border: none; outline: none;
  color: var(--nav-text); font-size: 12px; font-family: inherit; width: 130px;
}
.t-search input::placeholder { color: var(--nav-muted); }
.search-kbd {
  font-size: 10px; color: var(--nav-muted); background: var(--nav-hover);
  border: 1px solid var(--nav-border); border-radius: 4px; padding: 1px 5px;
  font-family: inherit; white-space: nowrap;
}

.icon-btn {
  width: 36px; height: 36px; border-radius: 10px;
  border: 1px solid var(--nav-border); background: var(--nav-hover);
  color: var(--nav-muted); display: flex; align-items: center; justify-content: center;
  cursor: pointer; position: relative; transition: all var(--tr);
}
.icon-btn:hover, .icon-btn.active {
  background: var(--accent); color: #fff; border-color: var(--accent);
  box-shadow: 0 2px 12px var(--accent-glow);
}
.close-icon:hover { background: var(--danger); border-color: var(--danger); }

.notif-wrap { position: relative; }
.notif-dot {
  position: absolute; top: 7px; right: 7px;
  width: 7px; height: 7px; border-radius: 50%;
  background: #f43f5e; border: 2px solid var(--nav-bg);
  box-shadow: 0 0 6px rgba(244,63,94,0.5);
}

/* Notifications panel */
.notif-panel {
  position: absolute; top: calc(100% + 10px); right: 0;
  width: 320px; background: var(--pop-bg);
  border: 1px solid var(--pop-border); border-radius: 16px;
  overflow: hidden; box-shadow: var(--shadow); z-index: 500;
}
.notif-head {
  display: flex; justify-content: space-between; align-items: center;
  padding: 14px 16px; border-bottom: 1px solid var(--border);
}
.notif-title { font-size: 14px; font-weight: 800; color: var(--text); }
.notif-count { font-size: 10px; font-weight: 800; background: var(--accent-badge); color: var(--accent); padding: 2px 8px; border-radius: 10px; }
.notif-list { max-height: 280px; overflow-y: auto; }
.notif-item {
  display: flex; align-items: center; gap: 12px;
  padding: 12px 16px; cursor: pointer;
  border-bottom: 1px solid var(--border); transition: background 0.15s;
}
.notif-item:last-child { border-bottom: none; }
.notif-item:hover { background: var(--hover); }
.notif-item.unread { background: var(--nav-active); }
.notif-ico { width: 36px; height: 36px; border-radius: 9px; background: var(--surface2); display: flex; align-items: center; justify-content: center; font-size: 16px; flex-shrink: 0; }
.notif-body { flex: 1; }
.notif-msg { font-size: 12.5px; font-weight: 600; color: var(--text); }
.notif-time { font-size: 10.5px; color: var(--text-muted); margin-top: 2px; }
.notif-pip { width: 7px; height: 7px; border-radius: 50%; background: var(--accent); flex-shrink: 0; box-shadow: 0 0 6px var(--accent-glow); }
.notif-all {
  width: 100%; padding: 12px; border: none; background: transparent;
  color: var(--accent); font-size: 13px; font-weight: 700; font-family: inherit;
  cursor: pointer; border-top: 1px solid var(--border); transition: background 0.15s;
}
.notif-all:hover { background: var(--hover); }

/* User */
.user-wrap { position: relative; }
.t-user {
  display: flex; align-items: center; gap: 9px;
  padding: 4px 10px 4px 4px; border-radius: 11px;
  border: 1px solid var(--nav-border); background: var(--nav-hover);
  cursor: pointer; transition: all var(--tr);
}
.t-user:hover, .t-user.active {
  border-color: var(--accent); background: var(--nav-active);
}
.t-avatar {
  width: 28px; height: 28px; border-radius: 7px;
  background: linear-gradient(135deg, var(--accent), var(--accent-light));
  display: flex; align-items: center; justify-content: center;
  font-size: 10px; font-weight: 800; color: #fff;
  box-shadow: 0 2px 8px var(--accent-glow);
}
.t-avatar.large { width: 36px; height: 36px; font-size: 13px; border-radius: 9px; }
.t-uinfo { text-align: left; }
.t-uname { display: block; font-size: 12px; font-weight: 700; color: var(--nav-text); }
.t-urole { display: block; font-size: 10px; color: var(--nav-muted); }
.u-chev { width: 11px; height: 11px; color: var(--nav-muted); transition: transform var(--tr); }
.u-chev.rotated { transform: rotate(180deg); }

/* User popup */
.user-popup {
  position: absolute; top: calc(100% + 10px); right: 0;
  width: 248px; background: var(--pop-bg);
  border: 1px solid var(--pop-border); border-radius: 16px;
  padding: 8px; box-shadow: var(--shadow); z-index: 500;
}
.up-head { display: flex; align-items: center; gap: 10px; padding: 8px 8px 12px; }
.up-avatar { width: 38px; height: 38px; border-radius: 10px; background: linear-gradient(135deg, var(--accent), var(--accent-light)); display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 800; color: #fff; flex-shrink: 0; }
.up-info { flex: 1; overflow: hidden; }
.up-name { font-size: 13px; font-weight: 700; color: var(--text); }
.up-email { font-size: 10.5px; color: var(--text-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.up-status { font-size: 10px; color: var(--success); font-weight: 700; white-space: nowrap; }
.up-divider { height: 1px; background: var(--border); margin: 4px 0; }
.up-menu { display: flex; flex-direction: column; gap: 2px; }
.up-lnk {
  display: flex; align-items: center; gap: 10px;
  padding: 9px 10px; border-radius: 9px; text-decoration: none;
  color: var(--text2); font-size: 13px; font-weight: 500; transition: all 0.15s;
}
.up-lnk svg { width: 15px; height: 15px; opacity: 0.5; flex-shrink: 0; }
.up-lnk:hover { background: var(--hover); color: var(--accent); }
.up-lnk:hover svg { opacity: 1; }
.up-logout {
  width: 100%; display: flex; align-items: center; gap: 10px;
  padding: 9px 10px; border-radius: 9px; margin-top: 2px;
  border: none; background: transparent;
  color: var(--danger); font-size: 13px; font-weight: 700; font-family: inherit;
  cursor: pointer; transition: all 0.15s;
}
.up-logout svg { width: 15px; height: 15px; }
.up-logout:hover { background: var(--danger-bg); }

/* Mobile toggle */
.mobile-toggle {
  width: 36px; height: 36px; border-radius: 10px;
  border: 1px solid var(--nav-border); background: var(--nav-hover);
  color: var(--nav-muted); display: none; align-items: center;
  justify-content: center; cursor: pointer; transition: all var(--tr);
}
.mobile-toggle:hover { background: var(--accent); color: #fff; border-color: var(--accent); }

/* ── Mobile Drawer ─────────────────────────────────── */
.mobile-overlay {
  position: fixed; inset: 0; background: rgba(0,0,0,0.55);
  backdrop-filter: blur(4px); z-index: 600;
}
.mobile-drawer {
  position: fixed; top: 0; right: 0; bottom: 0; width: 320px;
  background: var(--pop-bg); z-index: 700;
  display: flex; flex-direction: column;
  box-shadow: -20px 0 60px rgba(0,0,0,0.3);
  border-left: 1px solid var(--pop-border);
}
.md-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 16px 18px; border-bottom: 1px solid var(--border);
  height: 62px;
}
.md-content { flex: 1; overflow-y: auto; }
.md-section { border-bottom: 1px solid var(--border); }
.md-toggle {
  width: 100%; display: flex; align-items: center; justify-content: space-between;
  padding: 16px 18px; background: transparent; border: none;
  color: var(--text); font-size: 14px; font-weight: 700; font-family: inherit; cursor: pointer;
  transition: all 0.15s;
}
.md-toggle.active { color: var(--accent); background: var(--nav-active); }
.md-icon { font-size: 16px; }
.md-chev { width: 13px; height: 13px; transition: transform var(--tr); opacity: 0.5; }
.md-chev.rotated { transform: rotate(180deg); opacity: 1; }
.md-links { padding: 8px 18px 16px; background: var(--surface2); }
.md-sec-title {
  font-size: 9px; font-weight: 800; text-transform: uppercase;
  letter-spacing: 1.4px; color: var(--text-muted); margin: 12px 0 8px 2px;
}
.md-lnk {
  display: flex; align-items: center; gap: 12px;
  padding: 10px; border-radius: 10px; text-decoration: none;
  color: var(--text2); transition: all 0.15s; margin-bottom: 2px;
}
.md-lnk:hover { background: var(--hover); }
.md-lnk-ico { font-size: 18px; flex-shrink: 0; }
.md-lnk-txt { font-size: 13px; font-weight: 600; color: var(--text); }
.md-lnk-desc { font-size: 11px; color: var(--text-muted); margin-top: 1px; }
.md-footer {
  padding: 16px 18px; border-top: 1px solid var(--border);
  display: flex; align-items: center; justify-content: space-between;
}
.md-user { display: flex; align-items: center; gap: 10px; }
.md-logout {
  display: flex; align-items: center; gap: 6px;
  padding: 7px 12px; border-radius: 9px; border: 1px solid var(--danger-bg);
  background: var(--danger-bg); color: var(--danger);
  font-size: 12px; font-weight: 700; font-family: inherit; cursor: pointer;
}
.md-logout svg { width: 13px; height: 13px; }

/* ── Transitions ───────────────────────────────────── */
.dropdown-enter-active, .dropdown-leave-active { transition: all 0.2s cubic-bezier(.16,1,.3,1); }
.dropdown-enter-from, .dropdown-leave-to { opacity: 0; transform: translateY(-8px) scale(0.97); }

.popup-enter-active, .popup-leave-active { transition: all 0.2s cubic-bezier(.16,1,.3,1); }
.popup-enter-from, .popup-leave-to { opacity: 0; transform: translateY(8px) scale(0.97); }

.slide-left-enter-active, .slide-left-leave-active { transition: transform 0.35s cubic-bezier(.16,1,.3,1); }
.slide-left-enter-from, .slide-left-leave-to { transform: translateX(100%); }

.fade-enter-active, .fade-leave-active { transition: opacity 0.3s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

.expand-enter-active, .expand-leave-active { transition: all 0.28s ease; overflow: hidden; }
.expand-enter-from, .expand-leave-to { max-height: 0; opacity: 0; }
.expand-enter-to, .expand-leave-from { max-height: 800px; }

/* ── Responsive ────────────────────────────────────── */
.desktop-only { display: flex; }
@media (max-width: 900px) {
  .desktop-only { display: none !important; }
  .mobile-toggle { display: flex; }
  .t-nav { display: none; }
}
</style>
