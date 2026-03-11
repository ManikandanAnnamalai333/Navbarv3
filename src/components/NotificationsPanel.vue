<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="open" class="np-backdrop" @click="$emit('close')" />
    </Transition>
    <Transition name="np-drop">
      <div v-if="open" class="np-panel" :class="{ 'np-light': !ui.isDark, 'np-dark': ui.isDark }">

        <!-- Header -->
        <div class="np-head">
          <div class="np-head-left">
            <span class="np-title">Notifications</span>
            <span v-if="unreadCount > 0" class="np-unread-badge">{{ unreadCount }}</span>
          </div>
          <div class="np-head-right">
            <button class="np-action-btn" @click="markAllRead" title="Mark all read">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <polyline points="20 6 9 17 4 12"/><polyline points="20 6 9 17 14 17"/>
              </svg>
            </button>
            <button class="np-action-btn" @click="clearAll" title="Clear all">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
              </svg>
            </button>
            <button class="np-action-btn np-close" @click="$emit('close')">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
        </div>

        <!-- Filter Tabs -->
        <div class="np-tabs">
          <button v-for="tab in tabs" :key="tab.id" class="np-tab" :class="{ active: activeTab === tab.id }" @click="activeTab = tab.id">
            {{ tab.label }}
            <span v-if="tab.count > 0" class="np-tab-cnt">{{ tab.count }}</span>
          </button>
        </div>

        <!-- Notification List -->
        <div class="np-list" v-if="filteredNotifs.length > 0">
          <div
            v-for="n in filteredNotifs" :key="n.id"
            class="np-item" :class="{ unread: !n.read, [n.type]: true }"
            @click="markRead(n.id)"
          >
            <div class="np-item-icon" :class="n.type">
              <span>{{ n.icon }}</span>
              <div v-if="!n.read" class="np-dot" :class="n.type"></div>
            </div>
            <div class="np-item-body">
              <div class="np-item-title">{{ n.title }}</div>
              <div class="np-item-msg">{{ n.message }}</div>
              <div class="np-item-meta">
                <span class="np-tag" :class="n.type">{{ n.category }}</span>
                <span class="np-time">{{ n.time }}</span>
              </div>
            </div>
            <button class="np-dismiss" @click.stop="dismissNotif(n.id)" title="Dismiss">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
        </div>

        <!-- Empty state -->
        <div v-else class="np-empty">
          <div class="np-empty-ico">🎉</div>
          <div class="np-empty-text">All caught up!</div>
          <div class="np-empty-sub">No {{ activeTab !== 'all' ? activeTab : '' }} notifications</div>
        </div>

        <!-- Footer -->
        <div class="np-footer">
          <button class="np-view-all">View All Notifications →</button>
        </div>

      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useUIStore } from '@/stores/ui'

const props = defineProps({ open: Boolean })
const emit  = defineEmits(['close'])
const ui    = useUIStore()

const activeTab = ref('all')

const notifications = ref([
  { id:1,  type:'info',    icon:'📊', category:'Analytics', title:'Report Generated',      message:'Monthly revenue report is ready for download.',                  time:'2m ago',  read:false },
  { id:2,  type:'warning', icon:'⚠️', category:'System',    title:'High Memory Usage',     message:'Server memory at 87%. Consider scaling resources.',              time:'8m ago',  read:false },
  { id:3,  type:'success', icon:'✅', category:'Pipeline',  title:'Pipeline Completed',    message:'ETL job "Daily Sync" finished — 24,581 records.',                time:'15m ago', read:false },
  { id:4,  type:'danger',  icon:'🚨', category:'Security',  title:'Failed Login Attempts', message:'5 failed login attempts from IP 192.168.1.42.',                  time:'32m ago', read:false },
  { id:5,  type:'info',    icon:'👥', category:'Team',      title:'New Team Member',       message:'Priya Sharma joined the Engineering team.',                      time:'1h ago',  read:true  },
  { id:6,  type:'success', icon:'💰', category:'Finance',   title:'Invoice Approved',      message:'Invoice #INV-2026-089 approved. Amount: ₹1,24,500.',             time:'2h ago',  read:true  },
  { id:7,  type:'warning', icon:'🔁', category:'Pipeline',  title:'Slow Query Detected',   message:'Query on orders table taking >4s. Consider adding an index.',    time:'3h ago',  read:true  },
  { id:8,  type:'info',    icon:'📋', category:'Reports',   title:'Scheduled Report',      message:'Weekly KPI summary scheduled for Friday 09:00.',                time:'5h ago',  read:true  },
  { id:9,  type:'danger',  icon:'❌', category:'System',    title:'Backup Failed',         message:'Nightly backup failed. Manual intervention required.',           time:'7h ago',  read:true  },
  { id:10, type:'success', icon:'🚀', category:'Deploy',    title:'Deployment Successful', message:'v2.4.1 deployed to production. Zero downtime achieved.',         time:'1d ago',  read:true  },
])

const tabs = computed(() => [
  { id:'all',     label:'All',      count: notifications.value.filter(n=>!n.read).length },
  { id:'info',    label:'Info',     count: notifications.value.filter(n=>n.type==='info'    && !n.read).length },
  { id:'warning', label:'Alerts',   count: notifications.value.filter(n=>n.type==='warning' && !n.read).length },
  { id:'danger',  label:'Critical', count: notifications.value.filter(n=>n.type==='danger'  && !n.read).length },
  { id:'success', label:'Success',  count: notifications.value.filter(n=>n.type==='success' && !n.read).length },
])

const filteredNotifs = computed(() => {
  if (activeTab.value === 'all') return notifications.value
  return notifications.value.filter(n => n.type === activeTab.value)
})

const unreadCount = computed(() => notifications.value.filter(n => !n.read).length)

function markRead(id)     { const n = notifications.value.find(n => n.id === id); if (n) n.read = true }
function markAllRead()    { notifications.value.forEach(n => n.read = true) }
function dismissNotif(id) { notifications.value = notifications.value.filter(n => n.id !== id) }
function clearAll()       { notifications.value = [] }
</script>

<style scoped>
/* ── Backdrop ── */
.np-backdrop { position: fixed; inset: 0; z-index: 399; }

/* ── Panel shell ── */
.np-panel {
  position: fixed; top: 62px; right: 16px; width: 380px; max-height: 580px;
  z-index: 400; border-radius: 16px; display: flex; flex-direction: column;
  overflow: hidden; font-size: var(--fs, 13px);
  transition: background .22s, border-color .22s;
}

/* Light */
.np-light {
  background: #ffffff;
  border: 1px solid rgba(0, 0, 0, 0.09);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.12), 0 4px 16px rgba(0, 0, 0, 0.08);
  color: #0f172a;
}

/* Dark */
.np-dark {
  background: #111827;
  border: 1px solid rgba(255, 255, 255, 0.07);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.60), 0 4px 16px rgba(0, 0, 0, 0.45);
  color: #eef2f7;
}

/* ── Head ── */
.np-head {
  display: flex; align-items: center; justify-content: space-between;
  padding: 14px 16px 12px; flex-shrink: 0;
}
.np-light .np-head { border-bottom: 1px solid rgba(0, 0, 0, 0.08); }
.np-dark  .np-head { border-bottom: 1px solid rgba(255, 255, 255, 0.07); }

.np-head-left  { display: flex; align-items: center; gap: 8px; }
.np-head-right { display: flex; align-items: center; gap: 4px; }

.np-title { font-size: 14px; font-weight: 800; }
.np-light .np-title { color: #0f172a; }
.np-dark  .np-title { color: #eef2f7; }

.np-unread-badge {
  min-width: 20px; height: 20px; padding: 0 6px; border-radius: 10px;
  background: var(--accent); color: #fff; font-size: 10px; font-weight: 800;
  display: flex; align-items: center; justify-content: center;
}

.np-action-btn {
  width: 28px; height: 28px; border-radius: 7px;
  background: transparent; cursor: pointer;
  display: flex; align-items: center; justify-content: center; transition: all .15s;
}
.np-light .np-action-btn { border: 1px solid rgba(0,0,0,0.09); color: #94a3b8; }
.np-light .np-action-btn:hover { background: rgba(0,0,0,0.05); color: #0f172a; }
.np-dark  .np-action-btn { border: 1px solid rgba(255,255,255,0.08); color: #4a5f7c; }
.np-dark  .np-action-btn:hover { background: rgba(255,255,255,0.06); color: #eef2f7; }

.np-light .np-close:hover { border-color: #ef4444; color: #ef4444; background: rgba(239,68,68,0.08); }
.np-dark  .np-close:hover { border-color: #ef4444; color: #ef4444; background: rgba(239,68,68,0.12); }

/* ── Tabs ── */
.np-tabs {
  display: flex; padding: 0 14px; flex-shrink: 0;
  overflow-x: auto; scrollbar-width: none;
}
.np-tabs::-webkit-scrollbar { display: none; }
.np-light .np-tabs { border-bottom: 1px solid rgba(0,0,0,0.08); }
.np-dark  .np-tabs { border-bottom: 1px solid rgba(255,255,255,0.07); }

.np-tab {
  display: flex; align-items: center; gap: 5px; padding: 9px 10px 8px;
  border: none; background: transparent;
  font-size: 11px; font-weight: 700; font-family: inherit; cursor: pointer;
  border-bottom: 2px solid transparent; margin-bottom: -1px;
  white-space: nowrap; transition: all .15s;
}
.np-light .np-tab { color: #94a3b8; }
.np-light .np-tab:hover:not(.active) { color: #0f172a; }
.np-dark  .np-tab { color: #4a5f7c; }
.np-dark  .np-tab:hover:not(.active) { color: #eef2f7; }
.np-tab.active { color: var(--accent); border-bottom-color: var(--accent); }

.np-tab-cnt {
  min-width: 16px; height: 16px; padding: 0 4px; border-radius: 8px;
  background: var(--accent-badge); color: var(--accent);
  font-size: 9px; font-weight: 800; display: flex; align-items: center; justify-content: center;
}

/* ── List ── */
.np-list {
  flex: 1; overflow-y: auto; scrollbar-width: thin;
}
.np-light .np-list { scrollbar-color: rgba(0,0,0,0.10) transparent; }
.np-dark  .np-list { scrollbar-color: rgba(255,255,255,0.07) transparent; }

.np-item {
  display: flex; align-items: flex-start; gap: 10px; padding: 11px 14px;
  cursor: pointer; transition: background .15s; position: relative;
}
.np-light .np-item { border-bottom: 1px solid rgba(0,0,0,0.06); }
.np-dark  .np-item { border-bottom: 1px solid rgba(255,255,255,0.05); }
.np-item:last-child { border-bottom: none; }

/* Unread highlight */
.np-light .np-item.unread { background: rgba(99,102,241,0.05); }
.np-light .np-item.unread:hover { background: rgba(99,102,241,0.09); }
.np-dark  .np-item.unread { background: rgba(99,102,241,0.09); }
.np-dark  .np-item.unread:hover { background: rgba(99,102,241,0.13); }

/* Hover for read items */
.np-light .np-item:not(.unread):hover { background: rgba(0,0,0,0.03); }
.np-dark  .np-item:not(.unread):hover { background: rgba(255,255,255,0.03); }

/* ── Item icon ── */
.np-item-icon {
  width: 36px; height: 36px; border-radius: 10px; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
  font-size: 15px; position: relative;
}
.np-item-icon.info    { background: var(--accent-badge); }
.np-item-icon.success { background: var(--green-soft); }
.np-item-icon.warning { background: var(--amber-soft); }
.np-item-icon.danger  { background: var(--red-soft); }

.np-dot {
  width: 8px; height: 8px; border-radius: 50%;
  position: absolute; top: -2px; right: -2px;
}
.np-light .np-dot { border: 2px solid #ffffff; }
.np-dark  .np-dot { border: 2px solid #111827; }
.np-dot.info    { background: var(--accent); }
.np-dot.success { background: #10b981; }
.np-dot.warning { background: #f59e0b; }
.np-dot.danger  { background: #ef4444; }

/* ── Item body ── */
.np-item-body { flex: 1; min-width: 0; }

.np-item-title { font-size: 12.5px; font-weight: 700; margin-bottom: 2px; }
.np-light .np-item-title { color: #0f172a; }
.np-dark  .np-item-title { color: #eef2f7; }

.np-item-msg { font-size: 11.5px; line-height: 1.4; margin-bottom: 5px; }
.np-light .np-item-msg { color: #64748b; }
.np-dark  .np-item-msg { color: #4a5f7c; }

.np-item-meta { display: flex; align-items: center; gap: 6px; }

.np-tag {
  font-size: 9.5px; font-weight: 800; text-transform: uppercase; letter-spacing: .6px;
  padding: 2px 6px; border-radius: 5px;
}
.np-tag.info    { background: var(--accent-badge); color: var(--accent); }
.np-tag.success { background: var(--green-soft);   color: #10b981; }
.np-tag.warning { background: var(--amber-soft);   color: #f59e0b; }
.np-tag.danger  { background: var(--red-soft);     color: #ef4444; }

.np-time { font-size: 10px; }
.np-light .np-time { color: #94a3b8; }
.np-dark  .np-time { color: #4a5f7c; }

/* ── Dismiss ── */
.np-dismiss {
  width: 22px; height: 22px; border-radius: 6px; border: none; background: transparent;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer; opacity: 0; transition: all .15s; flex-shrink: 0; margin-top: 2px;
}
.np-light .np-dismiss { color: #94a3b8; }
.np-dark  .np-dismiss { color: #4a5f7c; }
.np-item:hover .np-dismiss { opacity: 1; }
.np-light .np-dismiss:hover { background: rgba(239,68,68,0.08); color: #ef4444; }
.np-dark  .np-dismiss:hover { background: rgba(239,68,68,0.13); color: #ef4444; }

/* ── Empty ── */
.np-empty {
  flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center;
  padding: 40px 20px; gap: 8px;
}
.np-empty-ico  { font-size: 36px; }
.np-empty-text { font-size: 14px; font-weight: 800; }
.np-light .np-empty-text { color: #0f172a; }
.np-dark  .np-empty-text { color: #eef2f7; }
.np-empty-sub  { font-size: 12px; }
.np-light .np-empty-sub { color: #94a3b8; }
.np-dark  .np-empty-sub { color: #4a5f7c; }

/* ── Footer ── */
.np-footer { padding: 10px 14px; flex-shrink: 0; }
.np-light .np-footer { border-top: 1px solid rgba(0,0,0,0.08); }
.np-dark  .np-footer { border-top: 1px solid rgba(255,255,255,0.07); }

.np-view-all {
  width: 100%; padding: 9px; border-radius: 8px;
  background: transparent; color: var(--accent);
  font-size: 12px; font-weight: 700; font-family: inherit; cursor: pointer; transition: all .15s;
}
.np-light .np-view-all { border: 1px solid rgba(0,0,0,0.09); }
.np-light .np-view-all:hover { background: var(--accent-soft); }
.np-dark  .np-view-all { border: 1px solid rgba(255,255,255,0.08); }
.np-dark  .np-view-all:hover { background: var(--accent-soft); }

/* ── Transitions ── */
.np-drop-enter-active, .np-drop-leave-active { transition: all .22s cubic-bezier(.4,0,.2,1); }
.np-drop-enter-from,   .np-drop-leave-to     { opacity: 0; transform: translateY(-10px) scale(.97); }
.fade-enter-active, .fade-leave-active { transition: opacity .2s; }
.fade-enter-from,   .fade-leave-to     { opacity: 0; }

@media (max-width: 480px) {
  .np-panel { right: 8px; left: 8px; width: auto; top: 56px; }
}
</style>