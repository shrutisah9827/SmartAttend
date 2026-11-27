function FacultyStaffTab() {
  const staff = [
    { name: 'Dr. S. Menon', role: 'Professor', department: 'CSE', status: 'Approved' },
    { name: 'Ms. P. Reddy', role: 'Associate Professor', department: 'EEE', status: 'Pending' },
    { name: 'Mr. K. Singh', role: 'Assistant Professor', department: 'MBA', status: 'Review' },
  ];

  return (
    <section className="admin-tab-panel">
      <div className="admin-stat-grid">
        <div className="admin-stat-card"><span className="admin-stat-label">Total Faculty</span><div className="admin-stat-value">184</div><span className="admin-stat-trend">+12 this year</span></div>
        <div className="admin-stat-card"><span className="admin-stat-label">Approved</span><div className="admin-stat-value">166</div><span className="admin-stat-trend">90%</span></div>
        <div className="admin-stat-card"><span className="admin-stat-label">Pending</span><div className="admin-stat-value">18</div><span className="admin-stat-trend">Review queue</span></div>
      </div>

      <div className="admin-panel">
        <h3>Faculty administration</h3>
        <ul className="admin-panel-list">
          <li><span>Assign department, designation, and workload</span><span className="admin-tag">Configurable</span></li>
          <li><span>Track onboarding and recruitment progress</span><span className="admin-tag success">Active</span></li>
          <li><span>Review leave, duty allocation, and approvals</span><span className="admin-tag warning">6 open</span></li>
        </ul>
      </div>

      <div className="admin-panel">
        <h3>Faculty roster</h3>
        <ul className="admin-panel-list">
          {staff.map((member) => (
            <li key={member.name}>
              <span>{member.name}</span>
              <span>{member.role} • {member.department}</span>
              <span className="admin-tag">{member.status}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default FacultyStaffTab;
