function DepartmentsProgramsTab() {
  const departments = [
    { name: 'Computer Science & Engineering', programs: 'B.Tech, M.Tech, PhD', strength: '1,240 students' },
    { name: 'Electrical & Electronics', programs: 'B.Tech, Diploma', strength: '820 students' },
    { name: 'Business Administration', programs: 'BBA, MBA', strength: '612 students' },
  ];

  return (
    <section className="admin-tab-panel">
      <div className="admin-stat-grid">
        <div className="admin-stat-card"><span className="admin-stat-label">Departments</span><div className="admin-stat-value">12</div><span className="admin-stat-trend">+1 new</span></div>
        <div className="admin-stat-card"><span className="admin-stat-label">Programs</span><div className="admin-stat-value">36</div><span className="admin-stat-trend">Across UG/PG</span></div>
        <div className="admin-stat-card"><span className="admin-stat-label">Sections</span><div className="admin-stat-value">84</div><span className="admin-stat-trend">Active</span></div>
      </div>

      <div className="admin-panel">
        <h3>Department configuration</h3>
        <ul className="admin-panel-list">
          {departments.map((dept) => (
            <li key={dept.name}>
              <span>{dept.name}</span>
              <span>{dept.programs}</span>
              <span>{dept.strength}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default DepartmentsProgramsTab;
