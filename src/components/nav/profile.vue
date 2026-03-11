<template>
  <div class="pf-wrap">

    <!-- ── Cover + Avatar Row ── -->
    <div class="pf-cover">
      <div class="cover-gradient" :style="coverStyle"></div>
      <div class="cover-pattern"></div>
      <div class="cover-actions">
        <button class="cover-btn" @click="ui.openSettings()">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="3"/>
            <path d="M19.07 4.93l-1.41 1.41M4.93 4.93l1.41 1.41M19.07 19.07l-1.41-1.41M4.93 19.07l1.41-1.41M22 12h-2M4 12H2M12 22v-2M12 4V2"/>
          </svg>
          Settings
        </button>
        <button class="cover-btn accent" @click="editMode = !editMode">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
          </svg>
          {{ editMode ? 'Save Profile' : 'Edit Profile' }}
        </button>
      </div>
    </div>

    <!-- ── Avatar + Identity ── -->
    <div class="pf-identity">
      <div class="pf-avatar-wrap">
        <div class="pf-avatar" :style="avatarStyle">
          <img v-if="user.image" :src="user.image" alt="avatar">
          <span v-else class="pf-initials">{{ initials }}</span>
        </div>
        <div class="pf-online-dot"></div>
        <label class="pf-avatar-upload" title="Change photo">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
            <circle cx="12" cy="13" r="4"/>
          </svg>
          <input type="file" accept="image/*" style="display:none" @change="handleAvatarUpload"/>
        </label>
      </div>
      <div class="pf-id-text">
        <h2 class="pf-name">{{ user.name }}</h2>
        <div class="pf-role-row">
          <span class="pf-role-badge">{{ user.role }}</span>
          <span class="pf-dept">{{ user.department }}</span>
        </div>
        <div class="pf-stats">
          <div class="pf-stat"><span class="pf-stat-val">47</span><span class="pf-stat-lbl">Projects</span></div>
          <div class="pf-stat-div"></div>
          <div class="pf-stat"><span class="pf-stat-val">3.2k</span><span class="pf-stat-lbl">Commits</span></div>
          <div class="pf-stat-div"></div>
          <div class="pf-stat"><span class="pf-stat-val">98%</span><span class="pf-stat-lbl">Uptime</span></div>
        </div>
      </div>
    </div>

    <!-- ── Body Grid ── -->
    <div class="pf-body">

      <!-- Left Column -->
      <div class="pf-col">

        <!-- Personal Info -->
        <div class="pf-card">
          <div class="pf-card-head">
            <span class="pf-card-title">Personal Info</span>
            <span class="pf-card-icon">👤</span>
          </div>
          <div class="pf-fields">
            <div class="pf-field" v-for="field in personalFields" :key="field.key">
              <label class="pf-label">{{ field.label }}</label>
              <input v-if="editMode" class="pf-input" :type="field.type || 'text'" v-model="user[field.key]" />
              <div v-else class="pf-val">{{ user[field.key] || '—' }}</div>
            </div>
          </div>
        </div>

        <!-- Skills -->
        <div class="pf-card">
          <div class="pf-card-head">
            <span class="pf-card-title">Skills & Expertise</span>
            <span class="pf-card-icon">🛠</span>
          </div>
          <div class="pf-skills">
            <div v-for="sk in skills" :key="sk.name" class="pf-skill">
              <div class="pf-skill-top">
                <span class="pf-skill-name">{{ sk.name }}</span>
                <span class="pf-skill-pct">{{ sk.level }}%</span>
              </div>
              <div class="pf-skill-bar">
                <div class="pf-skill-fill" :style="{ width: sk.level + '%', background: sk.color }"></div>
              </div>
            </div>
          </div>
          <div class="pf-tags">
            <span v-for="tag in techTags" :key="tag" class="pf-tag">{{ tag }}</span>
          </div>
        </div>

      </div>

      <!-- Right Column -->
      <div class="pf-col">

        <!-- Work Info -->
        <div class="pf-card">
          <div class="pf-card-head">
            <span class="pf-card-title">Work Details</span>
            <span class="pf-card-icon">💼</span>
          </div>
          <div class="pf-info-rows">
            <div class="pf-info-row" v-for="row in workInfo" :key="row.label">
              <div class="pf-info-icon">{{ row.icon }}</div>
              <div class="pf-info-content">
                <div class="pf-info-label">{{ row.label }}</div>
                <div class="pf-info-value">{{ row.value }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Recent Activity -->
        <div class="pf-card">
          <div class="pf-card-head">
            <span class="pf-card-title">Recent Activity</span>
            <span class="pf-card-icon">📅</span>
          </div>
          <div class="pf-activity">
            <div v-for="act in recentActivity" :key="act.id" class="pf-act-item">
              <div class="pf-act-dot" :style="{ background: act.color }"></div>
              <div class="pf-act-content">
                <div class="pf-act-title">{{ act.title }}</div>
                <div class="pf-act-time">{{ act.time }}</div>
              </div>
              <span class="pf-act-badge" :style="{ background: act.bgColor, color: act.color }">{{ act.type }}</span>
            </div>
          </div>
        </div>

        <!-- Security & Account -->
        <div class="pf-card">
          <div class="pf-card-head">
            <span class="pf-card-title">Security & Account</span>
            <span class="pf-card-icon">🔐</span>
          </div>
          <div class="pf-security-items">
            <div class="pf-sec-row">
              <div class="pf-sec-info">
                <div class="pf-sec-label">Password</div>
                <div class="pf-sec-sub">Last changed 30 days ago</div>
              </div>
              <button class="pf-sec-btn" @click="changePassword">Change</button>
            </div>
            <div class="pf-sec-row">
              <div class="pf-sec-info">
                <div class="pf-sec-label">Two-Factor Auth</div>
                <div class="pf-sec-sub">Authenticator app enabled</div>
              </div>
              <span class="pf-sec-tag ok">Active</span>
            </div>
            <div class="pf-sec-row">
              <div class="pf-sec-info">
                <div class="pf-sec-label">Active Sessions</div>
                <div class="pf-sec-sub">2 devices logged in</div>
              </div>
              <button class="pf-sec-btn" @click="manageSessions">Manage</button>
            </div>
          </div>
          <div class="pf-danger-zone">
            <button class="pf-logout-btn" @click="logout">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                <polyline points="16 17 21 12 16 7"/>
                <line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
              Sign Out
            </button>
          </div>
        </div>

      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useUIStore } from '@/stores/ui'

const ui = useUIStore()
const editMode = ref(false)

const user = ref({
  name:       'Manikandan K',
  email:      'manikandan@example.com',
  role:       'Frontend Developer',
  department: 'Engineering',
  phone:      '+91 98765 43210',
  location:   'Chennai, Tamil Nadu',
  joined:     'January 2023',
  image:      '',
  bio:        'Passionate about building fast, accessible, beautiful UIs.',
})

const initials = computed(() =>
  user.value.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
)

const personalFields = [
  { key:'name',     label:'Full Name'  },
  { key:'email',    label:'Email',      type:'email' },
  { key:'phone',    label:'Phone'      },
  { key:'location', label:'Location'   },
  { key:'bio',      label:'Bio'        },
]

const workInfo = [
  { icon:'🏢', label:'Department',  value:'Engineering'                },
  { icon:'📅', label:'Joined',      value:'January 2023'               },
  { icon:'🌐', label:'Time Zone',   value:'IST (UTC +5:30)'            },
  { icon:'💻', label:'Work Mode',   value:'Hybrid (Mon–Wed in office)' },
  { icon:'📊', label:'Reports To',  value:'Senthil Kumar · VP Eng'     },
]

const skills = [
  { name:'Vue.js',      level:92, color:'#42b883' },
  { name:'TypeScript',  level:84, color:'#3b82f6' },
  { name:'CSS/Design',  level:88, color:'#8b5cf6' },
  { name:'Node.js',     level:72, color:'#10b981' },
  { name:'PostgreSQL',  level:65, color:'#f59e0b' },
]

const techTags = ['Vue 3','Pinia','Vite','Tailwind','REST','Git','Docker','Figma']

const recentActivity = [
  { id:1, title:'Pushed 12 commits to nav-system',   time:'2h ago',  type:'Commit',  color:'#6366f1', bgColor:'rgba(99,102,241,0.12)' },
  { id:2, title:'Reviewed PR #342 — Design tokens',  time:'5h ago',  type:'Review',  color:'#10b981', bgColor:'rgba(16,185,129,0.12)' },
  { id:3, title:'Closed issue #89 — Dark mode fix',  time:'1d ago',  type:'Issue',   color:'#f59e0b', bgColor:'rgba(245,158,11,0.12)'  },
  { id:4, title:'Deployed v2.4.1 to production',     time:'2d ago',  type:'Deploy',  color:'#06b6d4', bgColor:'rgba(6,182,212,0.12)'  },
  { id:5, title:'Created DP Reports data table',     time:'3d ago',  type:'Feature', color:'#8b5cf6', bgColor:'rgba(139,92,246,0.12)' },
]

const coverStyle = computed(() => {
  const a = ui.accent
  if (!a) return {}
  return {
    background: `linear-gradient(135deg, ${a.hex}cc 0%, ${a.dark}aa 50%, ${a.hex}44 100%)`
  }
})

const avatarStyle = computed(() => {
  const a = ui.accent
  if (!a) return {}
  return { background: `linear-gradient(135deg, ${a.hex}, ${a.dark})` }
})

function handleAvatarUpload(e) {
  const file = e.target.files[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = ev => { user.value.image = ev.target.result }
  reader.readAsDataURL(file)
}

function changePassword()  { alert('Change password modal') }
function manageSessions()  { alert('Session manager modal') }
function logout()          { alert('Logging out...') }
</script>

<style scoped>
.pf-wrap {
  max-width: var(--content-max, none);
  margin: 0 auto;
  font-size: var(--fs, 13px);
  color: var(--text);
  padding-bottom: 32px;
}

/* ── Cover ── */
.pf-cover {
  height: 180px; border-radius: 18px; margin: 0 0 0 0;
  position: relative; overflow: hidden;
}
.cover-gradient {
  position: absolute; inset: 0; transition: background .3s;
}
.cover-pattern {
  position: absolute; inset: 0; opacity: 0.12;
  background-image: radial-gradient(circle at 20px 20px, rgba(255,255,255,.4) 1px, transparent 0);
  background-size: 40px 40px;
}
.cover-actions {
  position: absolute; top: 14px; right: 16px; display: flex; gap: 8px;
}
.cover-btn {
  display: flex; align-items: center; gap: 6px;
  padding: 7px 14px; border-radius: 20px;
  border: 1px solid rgba(255,255,255,.25); background: rgba(255,255,255,.12);
  backdrop-filter: blur(12px); color: #fff;
  font-size: 12px; font-weight: 700; font-family: inherit; cursor: pointer; transition: all .18s;
}
.cover-btn:hover { background: rgba(255,255,255,.25); }
.cover-btn.accent { background: rgba(255,255,255,.9); color: var(--accent); border-color: transparent; }
.cover-btn.accent:hover { background: #fff; }

/* ── Identity ── */
.pf-identity {
  display: flex; align-items: flex-end; gap: 20px;
  padding: 0 24px 20px; margin-top: -54px; position: relative; z-index: 1; flex-wrap: wrap;
}
.pf-avatar-wrap { position: relative; flex-shrink: 0; }
.pf-avatar {
  width: 100px; height: 100px; border-radius: 24px;
  display: flex; align-items: center; justify-content: center; overflow: hidden;
  border: 4px solid var(--surface); box-shadow: var(--sh-md);
}
.pf-avatar img { width: 100%; height: 100%; object-fit: cover; }
.pf-initials { font-size: 32px; font-weight: 800; color: #fff; font-family: 'Sora', sans-serif; }
.pf-online-dot {
  width: 16px; height: 16px; border-radius: 50%; background: var(--green);
  border: 3px solid var(--surface); position: absolute; bottom: 4px; right: 4px;
}
.pf-avatar-upload {
  position: absolute; bottom: -6px; right: 28px;
  width: 26px; height: 26px; border-radius: 8px;
  background: var(--accent); border: 2px solid var(--surface);
  display: flex; align-items: center; justify-content: center;
  cursor: pointer; color: #fff; transition: all .18s;
}
.pf-avatar-upload:hover { transform: scale(1.1); }

.pf-id-text { flex: 1; min-width: 0; padding-bottom: 4px; }
.pf-name { font-family: 'Sora', 'DM Sans', sans-serif; font-size: 22px; font-weight: 800; color: var(--text); margin: 0 0 6px; }
.pf-role-row { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; flex-wrap: wrap; }
.pf-role-badge {
  font-size: 11px; font-weight: 800; padding: 3px 10px; border-radius: 20px;
  background: var(--accent-badge); color: var(--accent);
}
.pf-dept { font-size: 12px; color: var(--text-muted); font-weight: 600; }
.pf-stats { display: flex; align-items: center; gap: 16px; }
.pf-stat { display: flex; flex-direction: column; align-items: center; }
.pf-stat-val { font-family: 'Sora', sans-serif; font-size: 18px; font-weight: 800; color: var(--text); }
.pf-stat-lbl { font-size: 10px; color: var(--text-muted); font-weight: 600; }
.pf-stat-div { width: 1px; height: 28px; background: var(--border); }

/* ── Body ── */
.pf-body {
  display: grid; grid-template-columns: 1fr 1fr; gap: 16px;
  padding: 0 0;
}

/* ── Card ── */
.pf-card {
  background: var(--surface); border: 1px solid var(--border);
  border-radius: 16px; overflow: hidden;
  transition: box-shadow .2s;
}
.pf-card:hover { box-shadow: var(--sh-sm); }
.pf-card-head {
  display: flex; align-items: center; justify-content: space-between;
  padding: 14px 18px 12px; border-bottom: 1px solid var(--border);
}
.pf-card-title { font-size: 13px; font-weight: 800; color: var(--text); }
.pf-card-icon  { font-size: 16px; }

/* Fields */
.pf-fields { padding: 12px 18px; display: flex; flex-direction: column; gap: 14px; }
.pf-field { display: flex; flex-direction: column; gap: 4px; }
.pf-label { font-size: 10.5px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: .6px; }
.pf-val   { font-size: 13px; font-weight: 600; color: var(--text2); }
.pf-input {
  background: var(--input-bg); border: 1px solid var(--border);
  border-radius: 8px; padding: 7px 10px; color: var(--text);
  font-size: 12.5px; font-family: inherit; transition: all .18s; outline: none;
}
.pf-input:focus { border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-soft); }

/* Skills */
.pf-skills { padding: 14px 18px 8px; display: flex; flex-direction: column; gap: 11px; }
.pf-skill-top { display: flex; justify-content: space-between; margin-bottom: 4px; }
.pf-skill-name { font-size: 12px; font-weight: 700; color: var(--text2); }
.pf-skill-pct  { font-size: 11px; font-weight: 800; color: var(--text-muted); }
.pf-skill-bar  { height: 5px; background: var(--surface2); border-radius: 3px; overflow: hidden; }
.pf-skill-fill { height: 100%; border-radius: 3px; transition: width .8s cubic-bezier(.4,0,.2,1); }
.pf-tags { padding: 0 18px 14px; display: flex; flex-wrap: wrap; gap: 6px; }
.pf-tag {
  font-size: 10.5px; font-weight: 700; padding: 3px 9px; border-radius: 7px;
  background: var(--surface2); border: 1px solid var(--border); color: var(--text-muted);
  transition: all .15s;
}
.pf-tag:hover { border-color: var(--accent); color: var(--accent); background: var(--accent-soft); }

/* Work Info rows */
.pf-info-rows { padding: 6px 0 10px; }
.pf-info-row { display: flex; align-items: center; gap: 12px; padding: 9px 18px; transition: background .15s; }
.pf-info-row:hover { background: var(--hover); }
.pf-info-icon { font-size: 16px; width: 22px; text-align: center; flex-shrink: 0; }
.pf-info-label { font-size: 10.5px; color: var(--text-muted); font-weight: 600; margin-bottom: 1px; }
.pf-info-value { font-size: 12.5px; font-weight: 700; color: var(--text2); }

/* Activity */
.pf-activity { padding: 6px 0 10px; }
.pf-act-item { display: flex; align-items: center; gap: 10px; padding: 9px 18px; transition: background .15s; }
.pf-act-item:hover { background: var(--hover); }
.pf-act-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
.pf-act-content { flex: 1; min-width: 0; }
.pf-act-title { font-size: 12px; font-weight: 600; color: var(--text2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pf-act-time  { font-size: 10.5px; color: var(--text-muted); margin-top: 1px; }
.pf-act-badge { font-size: 9.5px; font-weight: 800; padding: 2px 7px; border-radius: 6px; flex-shrink: 0; }

/* Security */
.pf-security-items { padding: 6px 0; }
.pf-sec-row {
  display: flex; align-items: center; justify-content: space-between;
  padding: 11px 18px; border-bottom: 1px solid var(--border);
}
.pf-sec-row:last-child { border-bottom: none; }
.pf-sec-label { font-size: 12.5px; font-weight: 700; color: var(--text2); }
.pf-sec-sub   { font-size: 10.5px; color: var(--text-muted); margin-top: 1px; }
.pf-sec-btn {
  padding: 5px 12px; border-radius: 7px; border: 1px solid var(--border);
  background: var(--surface2); color: var(--text-muted);
  font-size: 11px; font-weight: 700; font-family: inherit; cursor: pointer; transition: all .18s;
}
.pf-sec-btn:hover { border-color: var(--accent); color: var(--accent); }
.pf-sec-tag { font-size: 10px; font-weight: 800; padding: 3px 8px; border-radius: 6px; }
.pf-sec-tag.ok { background: var(--green-soft); color: var(--green); }
.pf-danger-zone { padding: 12px 18px; border-top: 1px solid var(--border); }
.pf-logout-btn {
  display: flex; align-items: center; gap: 7px;
  padding: 8px 16px; border-radius: 9px; border: 1px solid var(--red-soft);
  background: var(--red-soft); color: var(--red);
  font-size: 12.5px; font-weight: 700; font-family: inherit; cursor: pointer; transition: all .18s;
}
.pf-logout-btn:hover { background: var(--red); color: #fff; border-color: var(--red); }

/* Responsive */
@media (max-width: 900px) {
  .pf-body { grid-template-columns: 1fr; }
}
@media (max-width: 640px) {
  .pf-cover { height: 130px; border-radius: 12px; }
  .pf-identity { padding: 0 16px 16px; margin-top: -40px; gap: 14px; }
  .pf-avatar { width: 80px; height: 80px; border-radius: 18px; }
  .pf-initials { font-size: 26px; }
  .pf-name { font-size: 18px; }
  .pf-stats { gap: 10px; }
  .pf-stat-val { font-size: 15px; }
  .pf-body { padding: 0; }
}
</style>
