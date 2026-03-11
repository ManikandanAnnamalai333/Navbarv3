<template>
  <Transition name="flyout">
    <div v-if="activeFlyout" class="flyout-wrapper">
      <!-- Overlay -->
      <div class="flyout-overlay" @click="ui.closeAll()" />

      <!-- Panel -->
      <div class="flyout" :style="flyoutStyle" ref="flyoutEl">
        <!-- Header -->
        <div class="fly-head" :style="{ background: headBg }">
          <div class="fly-ico">{{ activeFlyout.icon }}</div>
          <div class="fly-head-text">
            <div class="fly-title">{{ activeFlyout.label }}</div>
            <div class="fly-sub">{{ activeFlyout.desc }}</div>
          </div>
          <button class="fly-close" @click="ui.closeAll()">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        <!-- Body -->
        <div class="fly-body">
          <div v-for="sec in activeFlyout.sections" :key="sec.title" class="fly-section">
            <div class="fly-sec-title">{{ sec.title }}</div>
            <div class="fly-links">
              <router-link
                v-for="lnk in sec.links"
                :key="lnk.t"
                :to="'/view/' + (lnk.path || lnk.t)"
                class="fly-lnk"
                @click="ui.closeAll()"
              >
                <div class="fly-lnk-ico">{{ lnk.i }}</div>
                <div class="fly-lnk-body">
                  <span class="fly-lnk-txt">{{ lnk.t }}</span>
                  <span v-if="lnk.d" class="fly-lnk-desc">{{ lnk.d }}</span>
                </div>
                <svg class="fly-lnk-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <polyline points="9 18 15 12 9 6"/>
                </svg>
              </router-link>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="fly-foot">
          <span class="fly-foot-label">{{ activeFlyout.label }} Module</span>
          <button class="fly-foot-btn" @click="ui.closeAll()">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
            Close
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { computed, ref, onMounted, onBeforeUnmount } from 'vue'
import { useUIStore } from '@/stores/ui'
import { useNavData } from '@/composables/useNavData'

const ui = useUIStore()
const { findById } = useNavData()
const flyoutEl = ref(null)

const activeFlyout = computed(() => ui.flyoutId ? findById(ui.flyoutId) : null)

const flyoutStyle = computed(() => {
  const collapsed = ui.isCollapsed
  const leftOffset = collapsed ? '64px' : ui.sidebarWidth + 'px'
  return {
    left: leftOffset,
    background: ui.tokens.surface,
    borderRight: `1px solid ${ui.tokens.border}`,
  }
})

const headBg = computed(() => {
  const a = ui.accent
  return ui.isDark
    ? `linear-gradient(135deg, ${ui.tokens.surface} 0%, ${a.hex}18 100%)`
    : `linear-gradient(135deg, #fff 0%, ${a.hex}0a 100%)`
})

function handleOutside(e) {
  if (e.target.closest('.sn-scroll') || e.target.closest('.t-nav')) return
  if (flyoutEl.value && !flyoutEl.value.contains(e.target)) {
    ui.closeAll()
  }
}

onMounted(() => document.addEventListener('mousedown', handleOutside))
onBeforeUnmount(() => document.removeEventListener('mousedown', handleOutside))
</script>

<style scoped>
.flyout-wrapper { position: fixed; inset: 0; z-index: 290; pointer-events: none; }
.flyout-overlay { position: absolute; inset: 0; pointer-events: all; }

.flyout {
  position: absolute; top: 0; bottom: 0;
  width: 420px; display: flex; flex-direction: column;
  box-shadow: var(--shadow); z-index: 1;
  pointer-events: all; transition: left var(--tr), background var(--tr);
}

/* Header */
.fly-head {
  display: flex; align-items: center; gap: 14px;
  padding: 18px 22px; flex-shrink: 0;
  border-bottom: 1px solid var(--border);
}
.fly-ico {
  width: 44px; height: 44px; border-radius: 12px;
  background: var(--accent-badge); font-size: 20px;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  border: 1px solid rgba(255,255,255,0.08);
  box-shadow: 0 2px 12px var(--accent-glow);
}
.fly-head-text { flex: 1; }
.fly-title { font-size: 16px; font-weight: 800; color: var(--text); }
.fly-sub { font-size: 11.5px; color: var(--text-muted); margin-top: 2px; }
.fly-close {
  width: 30px; height: 30px; border-radius: 8px;
  border: 1px solid var(--border); background: transparent;
  color: var(--text-muted); display: flex; align-items: center; justify-content: center;
  cursor: pointer; transition: all var(--tr); flex-shrink: 0;
}
.fly-close:hover { background: var(--hover); color: var(--text); }

/* Body */
.fly-body {
  flex: 1; overflow-y: auto; padding: 18px 20px;
  display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; align-content: start;
  scrollbar-width: thin; scrollbar-color: var(--scrollbar) transparent;
}
.fly-sec-title {
  font-size: 9px; font-weight: 800; text-transform: uppercase;
  letter-spacing: 1.4px; color: var(--accent);
  padding-bottom: 8px; margin-bottom: 8px;
  border-bottom: 1px solid var(--border);
}
.fly-links { display: flex; flex-direction: column; gap: 2px; }
.fly-lnk {
  display: flex; align-items: center; gap: 9px;
  padding: 8px 10px; border-radius: 9px; text-decoration: none;
  transition: all 0.15s; color: var(--text2);
}
.fly-lnk:hover { background: var(--hover); }
.fly-lnk-ico {
  width: 30px; height: 30px; border-radius: 7px;
  background: var(--accent-badge); font-size: 14px;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  transition: all 0.15s;
}
.fly-lnk:hover .fly-lnk-ico { background: var(--accent); }
.fly-lnk-body { flex: 1; }
.fly-lnk-txt { display: block; font-size: 12.5px; font-weight: 600; color: var(--text); }
.fly-lnk-desc { display: block; font-size: 10.5px; color: var(--text-muted); margin-top: 1px; }
.fly-lnk-arrow {
  width: 11px; height: 11px; color: var(--text-muted); opacity: 0;
  transition: all 0.15s;
}
.fly-lnk:hover .fly-lnk-arrow { opacity: 0.6; transform: translateX(2px); }

/* Footer */
.fly-foot {
  display: flex; align-items: center; justify-content: space-between;
  padding: 12px 20px; border-top: 1px solid var(--border); flex-shrink: 0;
}
.fly-foot-label { font-size: 11px; color: var(--text-muted); font-weight: 600; }
.fly-foot-btn {
  display: flex; align-items: center; gap: 6px;
  padding: 6px 12px; border-radius: 7px;
  border: 1px solid var(--border); background: transparent;
  color: var(--text-muted); font-size: 11px; font-weight: 600; font-family: inherit;
  cursor: pointer; transition: all 0.15s;
}
.fly-foot-btn:hover { border-color: var(--accent); color: var(--accent); }

/* Transition */
.flyout-enter-active, .flyout-leave-active { transition: opacity 0.2s, transform 0.2s; }
.flyout-enter-from, .flyout-leave-to { opacity: 0; transform: translateX(-16px); }

/* Mobile */
@media (max-width: 768px) {
  .flyout { left: 0 !important; width: 100%; }
  .fly-body { grid-template-columns: 1fr; }
}
</style>
