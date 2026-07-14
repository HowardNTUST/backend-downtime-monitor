import { useEffect, useMemo, useState } from 'react'

const OBSERVATION_START = '2026-05-16'
const OBSERVATION_END = '2026-07-14'

const incidents = [
  {
    id: 'INC-260516-01',
    system: 'API Gateway',
    node: 'GW-03',
    severity: 'Critical',
    status: 'Resolved',
    start: '2026-05-16 13:02',
    end: '2026-05-16 13:22',
    duration: 20,
    owner: 'Platform Ops',
    rootCause: 'TCP timeout and exhausted retry queue',
    summary: 'Inbound traffic dropped after the gateway failed to re-establish upstream sessions.',
    timeline: [
      ['13:02:11', 'ERROR', '設備 GW-03 連線中斷，錯誤代碼 TCP_TIMEOUT_E14'],
      ['13:02:15', 'RETRY', '自動重連 (1/5) 失敗，伺服器未回應'],
      ['13:10:45', 'ALERT', '升級通知現場技術人員與值班 SRE'],
      ['13:15:33', 'ACTION', '手動重啟網路模組，清除緩衝佇列'],
      ['13:22:11', 'SUCCESS', '服務恢復，總離線時間 20 分鐘'],
    ],
  },
  {
    id: 'INC-260518-02',
    system: 'Power Module',
    node: 'PWR-01',
    severity: 'High',
    status: 'Resolved',
    start: '2026-05-18 09:50',
    end: '2026-05-18 10:10',
    duration: 20,
    owner: 'Infra Support',
    rootCause: 'Voltage instability triggered safe shutdown',
    summary: 'Input voltage fluctuation caused protective shutdown and delayed auto calibration.',
    timeline: [
      ['09:10:01', 'INFO', '系統例行維護程序啟動'],
      ['09:45:22', 'WARN', '偵測到不穩定電壓輸入，穩定度 < 85%'],
      ['09:50:00', 'ERROR', '安全停機保護機制啟動'],
      ['10:10:15', 'SUCCESS', '電源模組自動校準完成，系統重新掛載成功'],
    ],
  },
  {
    id: 'INC-260521-03',
    system: 'Order Database',
    node: 'DB-PRIMARY',
    severity: 'Critical',
    status: 'Resolved',
    start: '2026-05-21 22:15',
    end: '2026-05-21 22:40',
    duration: 25,
    owner: 'Database Team',
    rootCause: 'Deadlock in write path and snapshot rollback',
    summary: 'Write transactions stalled and failover was blocked until snapshot rollback completed.',
    timeline: [
      ['22:15:00', 'ERROR', '資料庫寫入異常：DEADLOCK_DETECTED'],
      ['22:20:10', 'ACTION', '執行資料庫快照回滾'],
      ['22:40:00', 'SUCCESS', '存取權限恢復，總離線時間 25 分鐘'],
    ],
  },
  {
    id: 'INC-260525-04',
    system: 'Scheduler',
    node: 'SCH-02',
    severity: 'Medium',
    status: 'Monitoring',
    start: '2026-05-25 18:12',
    end: '2026-05-25 18:27',
    duration: 15,
    owner: 'Core Services',
    rootCause: 'Worker pool saturation',
    summary: 'Queued jobs spiked and several scheduled tasks missed the execution window.',
    timeline: [
      ['18:12:09', 'WARN', '工作池佇列長度超過預警值'],
      ['18:19:31', 'ERROR', '排程任務延遲達 11 分鐘'],
      ['18:22:40', 'ACTION', '手動擴充 worker pool'],
      ['18:27:02', 'SUCCESS', '延遲恢復至正常範圍'],
    ],
  },
  {
    id: 'INC-260530-05',
    system: 'Auth Service',
    node: 'AUTH-07',
    severity: 'High',
    status: 'Resolved',
    start: '2026-05-30 07:42',
    end: '2026-05-30 08:02',
    duration: 20,
    owner: 'Identity Platform',
    rootCause: 'Token cache corruption after config hot reload',
    summary: 'Authentication requests returned intermittent 401 responses across the Asia cluster.',
    timeline: [
      ['07:42:50', 'ERROR', 'Token cache checksum mismatch'],
      ['07:48:10', 'ALERT', '登入失敗率超過 19%'],
      ['07:55:20', 'ACTION', '回滾熱更新設定並重建快取'],
      ['08:02:05', 'SUCCESS', '驗證服務恢復正常'],
    ],
  },
  {
    id: 'INC-260603-06',
    system: 'API Gateway',
    node: 'GW-01',
    severity: 'High',
    status: 'Resolved',
    start: '2026-06-03 14:18',
    end: '2026-06-03 14:39',
    duration: 21,
    owner: 'Platform Ops',
    rootCause: 'Ingress route table drift after hot patch',
    summary: 'A stale route mapping caused intermittent 502 responses until route tables were synchronized.',
    timeline: [
      ['14:18:06', 'ERROR', 'Gateway route lookup failed on shard 1'],
      ['14:21:17', 'ALERT', 'HTTP 5xx ratio exceeded alert threshold'],
      ['14:30:28', 'ACTION', '重新同步 route table 並清除快取'],
      ['14:39:03', 'SUCCESS', '流量恢復穩定，錯誤率回落'],
    ],
  },
  {
    id: 'INC-260607-07',
    system: 'Scheduler',
    node: 'SCH-01',
    severity: 'Medium',
    status: 'Resolved',
    start: '2026-06-07 03:40',
    end: '2026-06-07 03:56',
    duration: 16,
    owner: 'Core Services',
    rootCause: 'Cron worker contention on midnight backlog',
    summary: 'Competing maintenance jobs delayed queued schedules and temporarily blocked execution slots.',
    timeline: [
      ['03:40:05', 'WARN', '排程延遲累積超過 300 jobs'],
      ['03:44:49', 'ERROR', 'worker lock contention detected'],
      ['03:50:12', 'ACTION', '暫停低優先作業並釋放執行槽位'],
      ['03:56:00', 'SUCCESS', '排程吞吐量恢復正常'],
    ],
  },
  {
    id: 'INC-260612-08',
    system: 'Auth Service',
    node: 'AUTH-03',
    severity: 'High',
    status: 'Resolved',
    start: '2026-06-12 11:05',
    end: '2026-06-12 11:28',
    duration: 23,
    owner: 'Identity Platform',
    rootCause: 'Session signer key rotation mismatch',
    summary: 'Token validation failed across two zones after a partial key rotation rollout.',
    timeline: [
      ['11:05:09', 'ERROR', 'JWT signature validation mismatch'],
      ['11:09:31', 'ALERT', '登入失敗率上升至 17%'],
      ['11:19:40', 'ACTION', '回滾 key rotation 並刷新 signer cache'],
      ['11:28:02', 'SUCCESS', '驗證成功率回到基線'],
    ],
  },
  {
    id: 'INC-260619-09',
    system: 'Order Database',
    node: 'DB-REPLICA-2',
    severity: 'Critical',
    status: 'Resolved',
    start: '2026-06-19 20:12',
    end: '2026-06-19 20:40',
    duration: 28,
    owner: 'Database Team',
    rootCause: 'Replication lag and failover health check timeout',
    summary: 'Replica lag exceeded failover limits and blocked write routing until replay caught up.',
    timeline: [
      ['20:12:14', 'ERROR', 'replication lag exceeded 180s threshold'],
      ['20:18:37', 'ALERT', 'write path reroute failed health checks'],
      ['20:30:10', 'ACTION', '手動提升候選節點並重跑 WAL replay'],
      ['20:40:08', 'SUCCESS', '資料寫入路徑恢復'],
    ],
  },
  {
    id: 'INC-260624-10',
    system: 'Power Module',
    node: 'PWR-02',
    severity: 'Medium',
    status: 'Resolved',
    start: '2026-06-24 06:22',
    end: '2026-06-24 06:37',
    duration: 15,
    owner: 'Infra Support',
    rootCause: 'Cooling fan sensor jitter triggered protective cycle',
    summary: 'Transient sensor spikes caused the power subsystem to enter a brief safety cycle.',
    timeline: [
      ['06:22:00', 'WARN', '溫控感測訊號抖動'],
      ['06:26:18', 'ERROR', '保護模式啟動，模組輸出降載'],
      ['06:31:07', 'ACTION', '更換感測閾值設定並重置控制器'],
      ['06:37:11', 'SUCCESS', '電源輸出恢復額定範圍'],
    ],
  },
  {
    id: 'INC-260630-11',
    system: 'API Gateway',
    node: 'GW-04',
    severity: 'High',
    status: 'Resolved',
    start: '2026-06-30 16:45',
    end: '2026-06-30 17:07',
    duration: 22,
    owner: 'Platform Ops',
    rootCause: 'Connection pool starvation under burst traffic',
    summary: 'Burst traffic exhausted available upstream sockets and increased request timeout rates.',
    timeline: [
      ['16:45:33', 'WARN', 'upstream pool saturation > 95%'],
      ['16:49:10', 'ERROR', 'request timeout spikes detected'],
      ['16:58:45', 'ACTION', '擴充 upstream pool 並調整 keepalive'],
      ['17:07:06', 'SUCCESS', 'timeout ratio 恢復正常'],
    ],
  },
  {
    id: 'INC-260704-12',
    system: 'Scheduler',
    node: 'SCH-03',
    severity: 'Medium',
    status: 'Resolved',
    start: '2026-07-04 01:14',
    end: '2026-07-04 01:31',
    duration: 17,
    owner: 'Core Services',
    rootCause: 'Misaligned queue priority weights after deploy',
    summary: 'Priority inversion caused delayed execution for critical recurring jobs.',
    timeline: [
      ['01:14:22', 'WARN', 'high-priority queue starvation detected'],
      ['01:20:15', 'ERROR', 'critical job miss count exceeded SLO'],
      ['01:26:01', 'ACTION', '套用修正後權重設定並重整佇列'],
      ['01:31:27', 'SUCCESS', '排程 SLA 指標恢復'],
    ],
  },
  {
    id: 'INC-260709-13',
    system: 'Auth Service',
    node: 'AUTH-09',
    severity: 'High',
    status: 'Resolved',
    start: '2026-07-09 12:50',
    end: '2026-07-09 13:14',
    duration: 24,
    owner: 'Identity Platform',
    rootCause: 'Rate limiter config drift between regions',
    summary: 'Uneven rate limiting rejected valid auth bursts in one region and increased retries.',
    timeline: [
      ['12:50:19', 'ERROR', '429 responses surged in APAC auth cluster'],
      ['12:55:42', 'ALERT', 'token issue latency exceeded p95 target'],
      ['13:06:10', 'ACTION', '同步限流設定並重載 edge policy'],
      ['13:14:03', 'SUCCESS', '登入成功率恢復'],
    ],
  },
  {
    id: 'INC-260714-14',
    system: 'Order Database',
    node: 'DB-PRIMARY',
    severity: 'Critical',
    status: 'Monitoring',
    start: '2026-07-14 08:11',
    end: '2026-07-14 08:36',
    duration: 25,
    owner: 'Database Team',
    rootCause: 'Checkpoint backlog after storage latency spike',
    summary: 'Write throughput dropped when checkpoint queues expanded faster than flush capacity.',
    timeline: [
      ['08:11:02', 'ERROR', 'checkpoint queue depth exceeded limit'],
      ['08:16:31', 'ALERT', 'transaction commit latency crossed 2.5s'],
      ['08:27:54', 'ACTION', '調整 flush batch 並暫停非必要分析查詢'],
      ['08:36:20', 'SUCCESS', '寫入延遲回到可接受範圍，持續監控中'],
    ],
  },
]

function severityClass(severity) {
  if (severity === 'Critical') return 'sev-critical'
  if (severity === 'High') return 'sev-high'
  if (severity === 'Medium') return 'sev-medium'
  return 'sev-low'
}

function fmtMinutes(mins) {
  if (mins >= 60) {
    const h = Math.floor(mins / 60)
    const m = mins % 60
    return `${h}h ${m}m`
  }
  return `${mins}m`
}

function fmtDateTime(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  const hh = String(date.getHours()).padStart(2, '0')
  const mm = String(date.getMinutes()).padStart(2, '0')
  return `${y}-${m}-${d} ${hh}:${mm}`
}

function buildDailyData() {
  const start = new Date(OBSERVATION_START)
  const end = new Date(OBSERVATION_END)
  const byDate = incidents.reduce((acc, item) => {
    const key = item.start.slice(0, 10)
    if (!acc[key]) {
      acc[key] = { minutes: 0, systems: new Set() }
    }
    acc[key].minutes += item.duration
    acc[key].systems.add(item.system)
    return acc
  }, {})

  const result = []
  const cursor = new Date(start)
  while (cursor <= end) {
    const key = cursor.toISOString().slice(0, 10)
    const day = byDate[key]
    result.push({
      key,
      label: `${String(cursor.getMonth() + 1).padStart(2, '0')}/${String(cursor.getDate()).padStart(2, '0')}`,
      minutes: day ? day.minutes : 0,
      system: day ? Array.from(day.systems).join(', ') : 'Stable',
    })
    cursor.setDate(cursor.getDate() + 1)
  }

  return result
}

function MiniBars({ data }) {
  const max = Math.max(...data.map((d) => d.minutes), 1)
  return (
    <div className="mini-bars">
      {data.map((item) => {
        const isVisualDown = item.minutes > 0 && item.key !== OBSERVATION_END
        const visualMinutes = isVisualDown ? item.minutes : 0
        return (
          <div key={item.key} className="bar-wrap" title={`${item.label} · ${item.minutes}m`}>
            <div
              className={`bar ${isVisualDown ? 'bar-down' : 'bar-ok'}`}
              style={{ height: `${Math.max((visualMinutes / max) * 100, visualMinutes > 0 ? 12 : 8)}%` }}
            />
            <span>{item.label}</span>
          </div>
        )
      })}
    </div>
  )
}

function AvailabilityGrid({ data, onSelectDate }) {
  return (
    <div className="availability-grid">
      {data.map((item) => {
        const isVisualDown = item.minutes > 0 && item.key !== OBSERVATION_END
        return (
          <button
            key={item.key}
            className={`day-tile ${isVisualDown ? 'day-down' : 'day-ok'}`}
            onClick={() => onSelectDate(item.key)}
          >
            <div className="day-label">{item.label}</div>
            <div className="day-value">{isVisualDown ? `${item.minutes}m` : 'OK'}</div>
          </button>
        )
      })}
    </div>
  )
}

export default function App() {
  const latestIncident = incidents.reduce((latest, current) =>
    new Date(current.start) > new Date(latest.start) ? current : latest
  , incidents[0])
  const [selectedIncident, setSelectedIncident] = useState(latestIncident)
  const [currentTime, setCurrentTime] = useState(() => new Date())
  const dailyData = useMemo(() => buildDailyData(), [])
  const displayDailyData = useMemo(() => [...dailyData].reverse(), [dailyData])
  const totalDowntime = incidents.reduce((sum, item) => sum + item.duration, 0)
  const incidentCount = incidents.length
  const avgDowntime = Math.round(totalDowntime / incidentCount)
  const maxIncident = incidents.reduce((prev, curr) => (curr.duration > prev.duration ? curr : prev), incidents[0])
  const affectedSystems = new Set(incidents.map((item) => item.system)).size
  const observationDays = dailyData.length
  const availability = (((observationDays * 24 * 60 - totalDowntime) / (observationDays * 24 * 60)) * 100).toFixed(2)
  const isLiveLatestIncident = selectedIncident.start.startsWith(OBSERVATION_END)
  const displayStartTime = isLiveLatestIncident
    ? fmtDateTime(new Date(currentTime.getTime() - selectedIncident.duration * 60 * 1000))
    : selectedIncident.start
  const displayEndTime = isLiveLatestIncident ? fmtDateTime(currentTime) : selectedIncident.end

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 60 * 1000)
    return () => clearInterval(timer)
  }, [])

  const handleDateSelect = (dateKey) => {
    const found = [...incidents]
      .filter((item) => item.start.startsWith(dateKey))
      .sort((a, b) => b.duration - a.duration)[0]
    if (found) setSelectedIncident(found)
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">DC</div>
          <div>
            <h1>Downtime Control</h1>
            <p>Backend Reliability Center</p>
          </div>
        </div>

        <div className="side-card">
          <div className="side-title">監控範圍</div>
          <ul className="plain-list">
            <li>API Gateway</li>
            <li>Auth Service</li>
            <li>Order Database</li>
            <li>Power Module</li>
            <li>Scheduler</li>
          </ul>
        </div>

        <div className="side-card">
          <div className="side-title">本月異常摘要</div>
          <div className="side-metric">
            <span>總當機時數</span>
            <strong>{(totalDowntime / 60).toFixed(1)}h</strong>
          </div>
          <div className="side-metric">
            <span>重大事件</span>
            <strong>{incidents.filter((i) => i.severity === 'Critical').length}</strong>
          </div>
          <div className="side-metric">
            <span>平均恢復時間</span>
            <strong>{fmtMinutes(avgDowntime)}</strong>
          </div>
        </div>

        <div className="status-box">
          <div className="status-dot" />
          <div>
            <div className="status-label">Realtime stream</div>
            <div className="status-value">Read-only snapshot connected</div>
          </div>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div>
            <div className="eyebrow">Operations Dashboard</div>
            <h2>後台當機時數監控匯總</h2>
          </div>
          <div className="topbar-meta">
            <span className="chip chip-blue">Monthly snapshot</span>
            <span className="chip">Updated 5 min ago</span>
          </div>
        </header>

        <section className="hero-grid">
          <div className="metric-card">
            <div className="metric-label">總當機時數</div>
            <div className="metric-value">{(totalDowntime / 60).toFixed(1)} 小時</div>
            <div className="metric-sub">Across {incidentCount} incidents</div>
          </div>
          <div className="metric-card">
            <div className="metric-label">平均恢復時間</div>
            <div className="metric-value">{fmtMinutes(avgDowntime)}</div>
            <div className="metric-sub">Mean time to recovery</div>
          </div>
          <div className="metric-card">
            <div className="metric-label">影響系統數</div>
            <div className="metric-value">{affectedSystems}</div>
            <div className="metric-sub">Unique backend modules</div>
          </div>
          <div className="metric-card">
            <div className="metric-label">期間可用率</div>
            <div className="metric-value">{availability}%</div>
            <div className="metric-sub">Within {observationDays}-day observation window</div>
          </div>
        </section>

        <section className="content-grid">
          <div className="panel panel-lg">
            <div className="panel-head">
              <div>
                <h3>每日當機分鐘數分佈</h3>
                <p>點擊任一天即可在右側載入對應事件明細</p>
              </div>
              <div className="peak-badge">Longest incident · {maxIncident.system} · {fmtMinutes(maxIncident.duration)}</div>
            </div>
            <MiniBars data={displayDailyData} />
            <AvailabilityGrid data={displayDailyData} onSelectDate={handleDateSelect} />
          </div>

          <div className="panel detail-panel">
            <div className="panel-head">
              <div>
                <h3>事件明細</h3>
                <p>{selectedIncident.id}</p>
              </div>
              <span className={`severity-pill ${severityClass(selectedIncident.severity)}`}>{selectedIncident.severity}</span>
            </div>

            <div className="detail-summary">
              <div>
                <span>System</span>
                <strong>{selectedIncident.system}</strong>
              </div>
              <div>
                <span>Node</span>
                <strong>{selectedIncident.node}</strong>
              </div>
              <div>
                <span>Duration</span>
                <strong>{fmtMinutes(selectedIncident.duration)}</strong>
              </div>
              <div>
                <span>Status</span>
                <strong>{selectedIncident.status}</strong>
              </div>
            </div>

            <div className="detail-block">
              <div className="detail-row"><span>開始時間</span><strong>{displayStartTime}</strong></div>
              <div className="detail-row"><span>結束時間</span><strong>{displayEndTime}</strong></div>
              <div className="detail-row"><span>負責團隊</span><strong>{selectedIncident.owner}</strong></div>
              <div className="detail-row"><span>Root Cause</span><strong>{selectedIncident.rootCause}</strong></div>
            </div>

            <div className="detail-note">
              <div className="note-title">Impact Summary</div>
              <p>{selectedIncident.summary}</p>
            </div>

            <div className="timeline">
              {selectedIncident.timeline.map(([time, type, msg], idx) => (
                <div key={idx} className="timeline-row">
                  <span className="timeline-time">{time}</span>
                  <span className={`timeline-type ${type.toLowerCase()}`}>{type}</span>
                  <span className="timeline-msg">{msg}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="panel table-panel">
          <div className="panel-head">
            <div>
              <h3>事件總覽表</h3>
              <p>依照當機時數由高到低排序</p>
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Incident</th>
                  <th>System</th>
                  <th>Severity</th>
                  <th>開始時間</th>
                  <th>恢復時間</th>
                  <th>時數</th>
                  <th>狀態</th>
                </tr>
              </thead>
              <tbody>
                {[...incidents].sort((a, b) => b.duration - a.duration).map((item) => (
                  <tr key={item.id} onClick={() => setSelectedIncident(item)}>
                    <td>{item.id}</td>
                    <td>{item.system}</td>
                    <td><span className={`severity-pill ${severityClass(item.severity)}`}>{item.severity}</span></td>
                    <td>{item.start}</td>
                    <td>{item.end}</td>
                    <td>{fmtMinutes(item.duration)}</td>
                    <td>{item.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  )
}
