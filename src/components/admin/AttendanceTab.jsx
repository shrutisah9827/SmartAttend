function AttendanceTab() {
  const classes = [
    { section: 'CS-3A', present: '128', total: '140', percent: '91.4%' },
    { section: 'ME-2B', present: '96', total: '116', percent: '82.8%' },
    { section: 'EE-1A', present: '142', total: '150', percent: '94.7%' },
  ];

  return (
    <section className="admin-tab-panel">
      <div className="admin-stat-grid">
        <div className="admin-stat-card"><span className="admin-stat-label">Overall Attendance</span><div className="admin-stat-value">91.4%</div><span className="admin-stat-trend">+2.3%</span></div>
        <div className="admin-stat-card"><span className="admin-stat-label">Low Attendance Cases</span><div className="admin-stat-value">127</div><span className="admin-stat-trend">Below 75%</span></div>
        <div className="admin-stat-card"><span className="admin-stat-label">Marked Today</span><div className="admin-stat-value">1,214</div><span className="admin-stat-trend">On time</span></div>
      </div>

      <div className="admin-panel">
        <h3>Section-wise attendance</h3>
        <ul className="admin-panel-list">
          {classes.map((entry) => (
            <li key={entry.section}>
              <span>{entry.section}</span>
              <span>{entry.present}/{entry.total}</span>
              <span className="admin-tag">{entry.percent}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default AttendanceTab;
