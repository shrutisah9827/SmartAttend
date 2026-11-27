function CoursesCurriculumTab() {
  const courses = [
    { code: 'CS-301', name: 'Operating Systems', program: 'CSE', credits: '4' },
    { code: 'EE-201', name: 'Circuit Theory', program: 'EEE', credits: '3' },
    { code: 'MG-404', name: 'Organizational Behavior', program: 'MBA', credits: '3' },
  ];

  return (
    <section className="admin-tab-panel">
      <div className="admin-stat-grid">
        <div className="admin-stat-card"><span className="admin-stat-label">Active Courses</span><div className="admin-stat-value">326</div><span className="admin-stat-trend">+18 this term</span></div>
        <div className="admin-stat-card"><span className="admin-stat-label">Core Subjects</span><div className="admin-stat-value">142</div><span className="admin-stat-trend">Required</span></div>
        <div className="admin-stat-card"><span className="admin-stat-label">Electives</span><div className="admin-stat-value">84</div><span className="admin-stat-trend">Available</span></div>
      </div>

      <div className="admin-panel">
        <h3>Curriculum control</h3>
        <ul className="admin-panel-list">
          {courses.map((course) => (
            <li key={course.code}>
              <span>{course.code} • {course.name}</span>
              <span>{course.program}</span>
              <span>{course.credits} credits</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default CoursesCurriculumTab;
