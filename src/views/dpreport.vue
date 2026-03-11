<template>
  <div class="dp-page">

    <!-- Page Header -->
    <div class="dp-page-head">
      <div class="dp-page-title">
        <div class="dp-page-icon">📊</div>
        <div>
          <h1 class="dp-h1">DP Reports</h1>
          <p class="dp-sub">Data Processing — Transaction Overview</p>
        </div>
      </div>
      <div class="dp-head-actions">
        <button class="dp-export-btn">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7 10 12 15 17 10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          Export CSV
        </button>
        <button class="dp-new-btn">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          New Report
        </button>
      </div>
    </div>

    <!-- Stats Row -->
    <div class="dp-stats-row">
      <div class="dp-stat-card" v-for="s in summaryStats" :key="s.label">
        <div class="dp-sc-label">{{ s.label }}</div>
        <div class="dp-sc-val" :style="{ color: s.color }">{{ s.value }}</div>
        <div class="dp-sc-trend" :class="s.up ? 'up' : 'dn'">{{ s.trend }}</div>
      </div>
    </div>

    <!-- Filter Card -->
    <div class="dp-filter-card">
      <div class="dp-filter-head">
        <span class="dp-filter-title">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
          </svg>
          Filters
        </span>
        <button class="dp-clear-btn" @click="clearFilters">Clear All</button>
      </div>
      <div class="dp-filter-body">
        <div class="dp-filter-group">
          <label class="dp-label">Report Type</label>
          <select class="dp-select" v-model="filters.reportType">
            <option value="">All Types</option>
            <option value="datewise">Date Wise</option>
            <option value="category">By Category</option>
            <option value="status">By Status</option>
          </select>
        </div>
        <div class="dp-filter-group">
          <label class="dp-label">From Date</label>
          <input type="date" class="dp-input" v-model="filters.fromDate" />
        </div>
        <div class="dp-filter-group">
          <label class="dp-label">To Date</label>
          <input type="date" class="dp-input" v-model="filters.toDate" />
        </div>
        <div class="dp-filter-group">
          <label class="dp-label">Status</label>
          <select class="dp-select" v-model="filters.status">
            <option value="">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
        <div class="dp-filter-group">
          <label class="dp-label">Category</label>
          <select class="dp-select" v-model="filters.category">
            <option value="">All Categories</option>
            <option value="Retail">Retail</option>
            <option value="Wholesale">Wholesale</option>
            <option value="Online">Online</option>
          </select>
        </div>
        <div class="dp-filter-actions">
          <button class="dp-btn-primary" @click="applyFilters">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            Apply
          </button>
          <button class="dp-btn-danger" @click="clearFilters">Reset</button>
        </div>
      </div>
    </div>

    <!-- Table Card -->
    <div class="dp-table-card">
      <div class="dp-table-head">
        <div class="dp-table-title-row">
          <div>
            <span class="dp-table-title">All Records</span>
            <span class="dp-record-count">{{ filteredData.length }} records</span>
          </div>
          <div class="dp-table-search">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input type="text" v-model="searchText" placeholder="Search records..." />
          </div>
        </div>
      </div>

      <div class="dp-table-wrap">
        <table class="dp-table">
          <thead>
            <tr>
              <th v-for="col in tableColumns" :key="col.key" @click="sortBy(col.key)" class="dp-th">
                <div class="th-inner">
                  {{ col.label }}
                  <span class="sort-icon" v-if="sortCol === col.key">{{ sortDir === 'asc' ? '↑' : '↓' }}</span>
                </div>
              </th>
              <th class="dp-th">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in paginatedData" :key="row.id" class="dp-tr">
              <td>
                <span class="dp-id">#{{ row.id }}</span>
              </td>
              <td>
                <div class="dp-name">{{ row.name }}</div>
                <div class="dp-email">{{ row.email }}</div>
              </td>
              <td>{{ row.date }}</td>
              <td>
                <span class="dp-status" :class="statusClass(row.status)">
                  <span class="dp-status-dot"></span>
                  {{ row.status }}
                </span>
              </td>
              <td>
                <span class="dp-amount" :class="{ 'zero': row.amount === 0 }">
                  {{ row.amount === 0 ? '—' : '₹' + row.amount.toLocaleString() }}
                </span>
              </td>
              <td class="dp-muted">{{ row.city }}</td>
              <td class="dp-muted">{{ row.phone }}</td>
              <td>
                <span class="dp-cat-badge">{{ row.category }}</span>
              </td>
              <td class="dp-muted dp-notes">{{ row.notes || '—' }}</td>
              <td>
                <div class="dp-row-actions">
                  <button class="dp-row-btn" title="View">👁</button>
                  <button class="dp-row-btn" title="Edit">✏️</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="dp-pagination">
        <div class="dp-pag-info">
          Showing {{ (page - 1) * pageSize + 1 }}–{{ Math.min(page * pageSize, filteredData.length) }} of {{ filteredData.length }}
        </div>
        <div class="dp-pag-btns">
          <button class="dp-pag-btn" :disabled="page === 1" @click="page--">‹</button>
          <button
            v-for="p in pageCount" :key="p"
            class="dp-pag-btn" :class="{ active: p === page }" @click="page = p"
          >{{ p }}</button>
          <button class="dp-pag-btn" :disabled="page === pageCount" @click="page++">›</button>
        </div>
        <select class="dp-pag-size" v-model="pageSize">
          <option :value="5">5 / page</option>
          <option :value="10">10 / page</option>
          <option :value="20">20 / page</option>
        </select>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const filters = ref({ reportType:'', fromDate:'', toDate:'', status:'', category:'' })
const searchText = ref('')
const sortCol    = ref('id')
const sortDir    = ref('asc')
const page       = ref(1)
const pageSize   = ref(10)

const allData = ref([
  { id:1,  name:'John Doe',      date:'2026-03-09', status:'Pending',   amount:120, email:'john@example.com',    city:'New York',     phone:'555-1234', category:'Retail',    notes:'Follow up next week'     },
  { id:2,  name:'Jane Smith',    date:'2026-03-08', status:'Completed', amount:250, email:'jane@example.com',    city:'Los Angeles',  phone:'555-5678', category:'Wholesale', notes:'VIP client'              },
  { id:3,  name:'Mike Johnson',  date:'2026-03-07', status:'Cancelled', amount:0,   email:'mike@example.com',    city:'Chicago',      phone:'555-8765', category:'Retail',    notes:''                        },
  { id:4,  name:'Alice Brown',   date:'2026-03-06', status:'Pending',   amount:75,  email:'alice@example.com',   city:'Houston',      phone:'555-4321', category:'Online',    notes:'Awaiting payment'        },
  { id:5,  name:'Bob Martin',    date:'2026-03-05', status:'Completed', amount:180, email:'bob@example.com',     city:'Phoenix',      phone:'555-6789', category:'Wholesale', notes:'Repeat order'            },
  { id:6,  name:'Charlie Green', date:'2026-03-04', status:'Pending',   amount:50,  email:'charlie@example.com', city:'Philadelphia', phone:'555-3456', category:'Retail',    notes:''                        },
  { id:7,  name:'Diana White',   date:'2026-03-03', status:'Completed', amount:300, email:'diana@example.com',   city:'San Antonio',  phone:'555-9876', category:'Online',    notes:'High priority'           },
  { id:8,  name:'Evan Black',    date:'2026-03-02', status:'Pending',   amount:60,  email:'evan@example.com',    city:'San Diego',    phone:'555-2468', category:'Retail',    notes:''                        },
  { id:9,  name:'Fiona Gray',    date:'2026-03-01', status:'Completed', amount:400, email:'fiona@example.com',   city:'Dallas',       phone:'555-1357', category:'Wholesale', notes:'Urgent delivery'         },
  { id:10, name:'George King',   date:'2026-02-28', status:'Cancelled', amount:0,   email:'george@example.com',  city:'San Jose',     phone:'555-9753', category:'Online',    notes:''                        },
  { id:11, name:'Hannah Lee',    date:'2026-02-27', status:'Pending',   amount:90,  email:'hannah@example.com',  city:'Austin',       phone:'555-8642', category:'Retail',    notes:'Check stock'             },
  { id:12, name:'Ian Scott',     date:'2026-02-26', status:'Completed', amount:220, email:'ian@example.com',     city:'Jacksonville', phone:'555-7531', category:'Wholesale', notes:''                        },
  { id:13, name:'Julia Adams',   date:'2026-02-25', status:'Pending',   amount:110, email:'julia@example.com',   city:'Fort Worth',   phone:'555-6420', category:'Online',    notes:'Follow up email sent'    },
  { id:14, name:'Kevin Hall',    date:'2026-02-24', status:'Completed', amount:350, email:'kevin@example.com',   city:'Columbus',     phone:'555-5319', category:'Retail',    notes:'VIP client'              },
  { id:15, name:'Laura Young',   date:'2026-02-23', status:'Cancelled', amount:0,   email:'laura@example.com',   city:'Charlotte',    phone:'555-4208', category:'Wholesale', notes:''                        },
  { id:16, name:'Matt Allen',    date:'2026-02-22', status:'Pending',   amount:80,  email:'matt@example.com',    city:'San Francisco',phone:'555-3197', category:'Online',    notes:''                        },
  { id:17, name:'Nina Perez',    date:'2026-02-21', status:'Completed', amount:275, email:'nina@example.com',    city:'Indianapolis', phone:'555-2086', category:'Retail',    notes:'Repeat customer'         },
  { id:18, name:'Oscar Rivera',  date:'2026-02-20', status:'Pending',   amount:95,  email:'oscar@example.com',   city:'Seattle',      phone:'555-1975', category:'Wholesale', notes:''                        },
  { id:19, name:'Paula Baker',   date:'2026-02-19', status:'Completed', amount:420, email:'paula@example.com',   city:'Denver',       phone:'555-0864', category:'Online',    notes:'Urgent'                  },
  { id:20, name:'Quentin Fox',   date:'2026-02-18', status:'Cancelled', amount:0,   email:'quentin@example.com', city:'Washington',   phone:'555-9753', category:'Retail',    notes:''                        },
  { id:21, name:'Rachel Moore',  date:'2026-02-17', status:'Pending',   amount:130, email:'rachel@example.com',  city:'Boston',       phone:'555-8642', category:'Wholesale', notes:''                        },
  { id:22, name:'Sam Wilson',    date:'2026-02-16', status:'Completed', amount:290, email:'sam@example.com',     city:'El Paso',      phone:'555-7531', category:'Online',    notes:'Follow up call'          },
])

const tableColumns = [
  { key:'id',       label:'ID'       },
  { key:'name',     label:'Name'     },
  { key:'date',     label:'Date'     },
  { key:'status',   label:'Status'   },
  { key:'amount',   label:'Amount'   },
  { key:'city',     label:'City'     },
  { key:'phone',    label:'Phone'    },
  { key:'category', label:'Category' },
  { key:'notes',    label:'Notes'    },
]

const summaryStats = computed(() => {
  const d = allData.value
  const completed = d.filter(r=>r.status==='Completed')
  return [
    { label:'Total Records', value: d.length,                            color:'var(--accent)', trend:'↑ 3 this week',  up:true  },
    { label:'Completed',     value: completed.length,                    color:'var(--green)',  trend:'↑ 8.2%',        up:true  },
    { label:'Pending',       value: d.filter(r=>r.status==='Pending').length, color:'var(--amber)', trend:'↓ 2 today',  up:false },
    { label:'Total Revenue', value:'₹' + completed.reduce((s,r)=>s+r.amount,0).toLocaleString(), color:'var(--purple)', trend:'↑ 12.3%', up:true },
  ]
})

const filteredData = computed(() => {
  let d = [...allData.value]
  if (filters.value.status)   d = d.filter(r => r.status   === filters.value.status)
  if (filters.value.category) d = d.filter(r => r.category === filters.value.category)
  if (searchText.value) {
    const q = searchText.value.toLowerCase()
    d = d.filter(r => Object.values(r).some(v => String(v).toLowerCase().includes(q)))
  }
  // sort
  d.sort((a, b) => {
    const av = a[sortCol.value], bv = b[sortCol.value]
    if (av < bv) return sortDir.value === 'asc' ? -1 : 1
    if (av > bv) return sortDir.value === 'asc' ?  1 : -1
    return 0
  })
  return d
})

const pageCount    = computed(() => Math.ceil(filteredData.value.length / pageSize.value))
const paginatedData= computed(() => {
  const start = (page.value - 1) * pageSize.value
  return filteredData.value.slice(start, start + pageSize.value)
})

watch([filteredData, pageSize], () => { page.value = 1 })

function sortBy(col) {
  if (sortCol.value === col) sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc'
  else { sortCol.value = col; sortDir.value = 'asc' }
}

function applyFilters() { /* filters are reactive */ }
function clearFilters() { filters.value = { reportType:'', fromDate:'', toDate:'', status:'', category:'' }; searchText.value = '' }

function statusClass(s) {
  return { 'st-done': s==='Completed', 'st-pend': s==='Pending', 'st-fail': s==='Cancelled' }
}
</script>

<style scoped>
.dp-page { display:flex; flex-direction:column; gap:16px; font-size:var(--fs,13px); color:var(--text); }

/* Page Header */
.dp-page-head { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px; }
.dp-page-title { display:flex; align-items:center; gap:12px; }
.dp-page-icon {
  width:44px; height:44px; border-radius:12px; background:var(--accent-badge);
  display:flex; align-items:center; justify-content:center; font-size:20px; flex-shrink:0;
}
.dp-h1 { font-family:'Sora','DM Sans',sans-serif; font-size:20px; font-weight:800; color:var(--text); margin:0 0 2px; }
.dp-sub { font-size:11.5px; color:var(--text-muted); margin:0; }
.dp-head-actions { display:flex; gap:8px; flex-wrap:wrap; }
.dp-export-btn, .dp-new-btn {
  display:flex; align-items:center; gap:6px; padding:8px 16px; border-radius:9px;
  font-size:12.5px; font-weight:700; font-family:inherit; cursor:pointer; transition:all .18s;
}
.dp-export-btn { background:var(--surface); border:1px solid var(--border); color:var(--text-muted); }
.dp-export-btn:hover { border-color:var(--accent); color:var(--accent); }
.dp-new-btn { background:var(--accent); border:1px solid transparent; color:#fff; }
.dp-new-btn:hover { background:var(--accent-dark); box-shadow:0 4px 14px var(--accent-glow); }

/* Stats */
.dp-stats-row { display:grid; grid-template-columns:repeat(4,1fr); gap:12px; }
.dp-stat-card {
  background:var(--surface); border:1px solid var(--border); border-radius:14px;
  padding:16px 18px; transition:box-shadow .2s;
}
.dp-stat-card:hover { box-shadow:var(--sh-sm); }
.dp-sc-label { font-size:10.5px; font-weight:700; color:var(--text-muted); text-transform:uppercase; letter-spacing:.6px; margin-bottom:6px; }
.dp-sc-val   { font-family:'Sora',sans-serif; font-size:22px; font-weight:800; margin-bottom:4px; }
.dp-sc-trend { font-size:11px; font-weight:700; }
.dp-sc-trend.up { color:var(--green); } .dp-sc-trend.dn { color:var(--red); }

/* Filter Card */
.dp-filter-card { background:var(--surface); border:1px solid var(--border); border-radius:14px; overflow:hidden; }
.dp-filter-head {
  display:flex; align-items:center; justify-content:space-between;
  padding:12px 18px; border-bottom:1px solid var(--border);
}
.dp-filter-title { display:flex; align-items:center; gap:7px; font-size:13px; font-weight:800; color:var(--text); }
.dp-clear-btn { font-size:11.5px; font-weight:700; color:var(--text-muted); background:none; border:none; cursor:pointer; font-family:inherit; transition:color .15s; }
.dp-clear-btn:hover { color:var(--red); }
.dp-filter-body {
  padding:14px 18px; display:flex; flex-wrap:wrap; align-items:flex-end; gap:12px;
}
.dp-filter-group { display:flex; flex-direction:column; gap:5px; min-width:160px; flex:1; }
.dp-label { font-size:10.5px; font-weight:700; color:var(--text-muted); text-transform:uppercase; letter-spacing:.5px; }
.dp-input, .dp-select {
  background:var(--input-bg,var(--surface2)); border:1px solid var(--border);
  border-radius:8px; padding:7px 10px; color:var(--text);
  font-size:12.5px; font-family:inherit; transition:all .18s; outline:none;
  appearance:auto;
}
.dp-input:focus, .dp-select:focus { border-color:var(--accent); box-shadow:0 0 0 3px var(--accent-soft); }
.dp-select option { background:var(--surface); color:var(--text); }
.dp-filter-actions { display:flex; gap:8px; align-items:flex-end; flex-shrink:0; }
.dp-btn-primary {
  display:flex; align-items:center; gap:6px; padding:8px 18px; border-radius:8px;
  background:var(--accent); color:#fff; border:none;
  font-size:12.5px; font-weight:700; font-family:inherit; cursor:pointer; transition:all .18s;
}
.dp-btn-primary:hover { background:var(--accent-dark); }
.dp-btn-danger {
  padding:8px 16px; border-radius:8px; border:1px solid var(--red-soft);
  background:var(--red-soft); color:var(--red);
  font-size:12.5px; font-weight:700; font-family:inherit; cursor:pointer; transition:all .18s;
}
.dp-btn-danger:hover { background:var(--red); color:#fff; }

/* Table Card */
.dp-table-card { background:var(--surface); border:1px solid var(--border); border-radius:14px; overflow:hidden; }
.dp-table-head { padding:14px 18px; border-bottom:1px solid var(--border); }
.dp-table-title-row { display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; }
.dp-table-title { font-size:13.5px; font-weight:800; color:var(--text); margin-right:8px; }
.dp-record-count { font-size:11px; font-weight:700; padding:2px 8px; border-radius:8px; background:var(--accent-badge); color:var(--accent); }
.dp-table-search {
  display:flex; align-items:center; gap:7px;
  background:var(--input-bg,var(--surface2)); border:1px solid var(--border);
  border-radius:8px; padding:6px 11px; color:var(--text-muted); min-width:200px;
  transition:all .18s;
}
.dp-table-search:focus-within { border-color:var(--accent); box-shadow:0 0 0 3px var(--accent-soft); }
.dp-table-search input { background:none; border:none; outline:none; font-size:12.5px; color:var(--text); font-family:inherit; width:100%; }

/* Table */
.dp-table-wrap { overflow-x:auto; scrollbar-width:thin; scrollbar-color:var(--border) transparent; }
.dp-table { width:100%; border-collapse:collapse; min-width:900px; }
.dp-th {
  padding:10px 14px; text-align:left; background:var(--surface2);
  font-size:10.5px; font-weight:800; text-transform:uppercase; letter-spacing:.7px;
  color:var(--text-muted); white-space:nowrap; cursor:pointer;
  border-bottom:1px solid var(--border); user-select:none; transition:background .15s;
}
.dp-th:hover { background:var(--hover); color:var(--accent); }
.th-inner { display:flex; align-items:center; gap:4px; }
.sort-icon { color:var(--accent); }
.dp-tr { border-bottom:1px solid var(--border); transition:background .15s; }
.dp-tr:last-child { border-bottom:none; }
.dp-tr:hover { background:var(--hover); }
.dp-tr td { padding:10px 14px; font-size:12.5px; }
.dp-id    { font-size:11px; font-weight:800; color:var(--text-muted); font-family:'Sora',sans-serif; }
.dp-name  { font-weight:700; color:var(--text); }
.dp-email { font-size:10.5px; color:var(--text-muted); margin-top:1px; }
.dp-muted { color:var(--text-muted); font-size:12px!important; }
.dp-notes { max-width:140px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }

/* Status */
.dp-status {
  display:inline-flex; align-items:center; gap:5px;
  font-size:11px; font-weight:800; padding:3px 9px; border-radius:10px;
  letter-spacing:.3px;
}
.dp-status-dot { width:5px; height:5px; border-radius:50%; background:currentColor; }
.st-done { background:var(--green-soft);  color:var(--green); }
.st-pend { background:var(--amber-soft);  color:var(--amber); }
.st-fail { background:var(--red-soft);    color:var(--red); }

/* Amount */
.dp-amount { font-family:'Sora',sans-serif; font-size:13px; font-weight:800; color:var(--text); }
.dp-amount.zero { color:var(--text-muted); font-weight:600; }

/* Category */
.dp-cat-badge {
  font-size:10px; font-weight:800; padding:2px 8px; border-radius:6px;
  background:var(--accent-badge); color:var(--accent); text-transform:uppercase; letter-spacing:.4px;
}

/* Row actions */
.dp-row-actions { display:flex; gap:4px; }
.dp-row-btn {
  width:26px; height:26px; border-radius:6px; border:1px solid var(--border);
  background:transparent; cursor:pointer; font-size:11px;
  display:flex; align-items:center; justify-content:center; transition:all .15s;
}
.dp-row-btn:hover { background:var(--hover); border-color:var(--accent); }

/* Pagination */
.dp-pagination {
  display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px;
  padding:12px 18px; border-top:1px solid var(--border);
}
.dp-pag-info { font-size:11.5px; color:var(--text-muted); }
.dp-pag-btns { display:flex; gap:4px; }
.dp-pag-btn {
  min-width:28px; height:28px; border-radius:7px; border:1px solid var(--border);
  background:transparent; color:var(--text-muted);
  font-size:12px; font-weight:700; font-family:inherit; cursor:pointer; transition:all .15s; padding:0 6px;
}
.dp-pag-btn:hover:not(:disabled) { border-color:var(--accent); color:var(--accent); }
.dp-pag-btn.active { background:var(--accent); border-color:var(--accent); color:#fff; }
.dp-pag-btn:disabled { opacity:.35; cursor:not-allowed; }
.dp-pag-size {
  background:var(--surface2); border:1px solid var(--border); border-radius:7px;
  padding:4px 8px; font-size:11.5px; color:var(--text-muted); font-family:inherit;
  cursor:pointer; outline:none;
}
.dp-pag-size option { background:var(--surface); color:var(--text); }

/* Responsive */
@media (max-width:768px) {
  .dp-stats-row { grid-template-columns:1fr 1fr; }
  .dp-filter-body { flex-direction:column; }
  .dp-filter-group { min-width:100%; }
}
@media (max-width:480px) {
  .dp-stats-row { grid-template-columns:1fr; }
}
</style>
