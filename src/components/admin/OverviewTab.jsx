function OverviewTab() {
  const stats = [
    { label: 'Total Students', value: '2,846', trend: '+6.2%' },
    { label: 'Active Faculty', value: '184', trend: '+12' },
    { label: 'Departments', value: '12', trend: '+1' },
    { label: 'Active Courses', value: '326', trend: '+18' },
    { label: 'Today\'s Classes', value: '118', trend: 'On track' },
    { label: 'Today\'s Attendance', value: '91.4%', trend: '+2.3%' },
  ];

  return (
    <section className="admin-tab-panel">
      <div className="admin-stat-grid">
        {stats.map((stat) => (
          <div key={stat.label} className="admin-stat-card">
            <span className="admin-stat-label">{stat.label}</span>
            <div className="admin-stat-value">{stat.value}</div>
            <span className="admin-stat-trend">{stat.trend}</span>
          </div>
        ))}
      </div>

      <div className="admin-two-col">
        <div className="admin-panel">
          <h3>Today's classes</h3>
          <ul className="admin-panel-list">
            <li><span>CS-301 | Operating Systems</span><span>09:00 AM</span></li>
            <li><span>ME-210 | Engineering Graphics</span><span>10:30 AM</span></li>
            <li><span>EE-101 | Basic Electrical</span><span>12:00 PM</span></li>
            <li><span>MG-404 | Organizational Behavior</span><span>02:00 PM</span></li>
          </ul>
        </div>

        <div className="admin-panel">
          <h3>Attendance alerts</h3>
          <ul className="admin-panel-list">
            <li><span>CS-3A</span><span className="admin-tag warning">Below 75%</span></li>
            <li><span>ME-2B</span><span className="admin-tag warning">6 absentees</span></li>
            <li><span>EE-1A</span><span className="admin-tag success">Stable</span></li>
          </ul>
        </div>
      </div>

      <div className="admin-card-grid">
        <div className="admin-panel">
          <h3>Newly registered students</h3>
          <ul className="admin-panel-list">
            <li><span>Aisha Khan</span><span>B.Tech CSE</span></li>
            <li><span>Rohit Verma</span><span>B.Tech ECE</span></li>
            <li><span>Shreya Nair</span><span>BBA</span></li>
          </ul>
        </div>

        <div className="admin-panel">
          <h3>Pending faculty approvals</h3>
          <ul className="admin-panel-list">
            <li><span>Dr. S. Menon</span><span>2 pending</span></li>
            <li><span>Ms. P. Reddy</span><span>1 pending</span></li>
            <li><span>Mr. K. Singh</span><span>3 pending</span></li>
          </ul>
        </div>

        <div className="admin-panel">
          <h3>Pending student approvals</h3>
          <ul className="admin-panel-list">
            <li><span>24 admissions</span><span>Review</span></li>
            <li><span>9 transfers</span><span>Pending</span></li>
            <li><span>5 dormitory requests</span><span>Action needed</span></li>
          </ul>
        </div>
      </div>

      <div className="admin-card-grid">
        <div className="admin-panel">
          <h3>Recent announcements</h3>
          <ul className="admin-panel-list">
            <li><span>Mid-semester timetable revision</span><span>Today</span></li>
            <li><span>Scholarship portal opened</span><span>Today</span></li>
            <li><span>Faculty development workshop</span><span>Tomorrow</span></li>
          </ul>
        </div>

        <div className="admin-panel">
          <h3>System notifications</h3>
          <ul className="admin-panel-list">
            <li><span>Server backups completed</span><span className="admin-tag success">Healthy</span></li>
            <li><span>Attendance sync delay</span><span className="admin-tag warning">Monitor</span></li>
            <li><span>Library inventory update</span><span className="admin-tag">Queued</span></li>
          </ul>
        </div>
      </div>
    </section>
  );
}

export default OverviewTab;
