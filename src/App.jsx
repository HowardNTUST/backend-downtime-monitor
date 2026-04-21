import { useMemo, useState } from 'react'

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

function buildDailyData() {
  const start = new Date('2026-05-16')
  return Array.from({ length: 16 }, (_, i) => {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    const key = d.toISOString().slice(0, 10)
    const incident = incidents.find((item) => item.start.startsWith(key))
    return {
      key,
      label: `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`,
      minutes: incident ? incident.duration : 0,
      system: incident ? incident.system : 'Stable',
    }
  })
}

function MiniBars({ data }) {
  const max = Math.max(...data.map((d) => d.minutes), 1)
  return (
    <div className="mini-bars">
      {data.map((item) => (
        <div key={item.key} className="bar-wrap" title={`${item.label} · ${item.minutes}m`}>
          <div
            className={`bar ${item.minutes > 0 ? 'bar-down' : 'bar-ok'}`}
            style={{ height: `${Math.max((item.minutes / max) * 100, item.minutes > 0 ? 12 : 8)}%` }}
          />
          <span>{item.label}</span>
        </div>
      ))}
    </div>
  )
}

function AvailabilityGrid({ data, onSelectDate }) {
  return (
    <div className="availability-grid">
      {data.map((item) => (
        <button
          key={item.key}
          className={`day-tile ${item.minutes > 0 ? 'day-down' : 'day-ok'}`}
          onClick={() => onSelectDate(item.key)}
        >
          <div className="day-label">{item.label}</div>
          <div className="day-value">{item.minutes > 0 ? `${item.minutes}m` : 'OK'}</div>
        </button>
      ))}
    </div>
  )
}

export default function App() {
  const [selectedIncident, setSelectedIncident] = useState(incidents[0])
  const dailyData = useMemo(() => buildDailyData(), [])
  const totalDowntime = incidents.reduce((sum, item) => sum + item.duration, 0)
  const incidentCount = incidents.length
  const avgDowntime = Math.round(totalDowntime / incidentCount)
  const maxIncident = incidents.reduce((prev, curr) => (curr.duration > prev.duration ? curr : prev), incidents[0])
  const affectedSystems = new Set(incidents.map((item) => item.system)).size
  const availability = (((16 * 24 * 60 - totalDowntime) / (16 * 24 * 60)) * 100).toFixed(2)

  const handleDateSelect = (dateKey) => {
    const found = incidents.find((item) => item.start.startsWith(dateKey))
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
            <div className="metric-sub">Within 16-day observation window</div>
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
            <MiniBars data={dailyData} />
            <AvailabilityGrid data={dailyData} onSelectDate={handleDateSelect} />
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
              <div className="detail-row"><span>開始時間</span><strong>{selectedIncident.start}</strong></div>
              <div className="detail-row"><span>結束時間</span><strong>{selectedIncident.end}</strong></div>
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
