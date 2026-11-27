function AdmissionsEnrollmentTab() {
  return (
    <section className="admin-tab-panel">
      <div className="admin-stat-grid">
        <div className="admin-stat-card"><span className="admin-stat-label">Applications</span><div className="admin-stat-value">1,420</div><span className="admin-stat-trend">This cycle</span></div>
        <div className="admin-stat-card"><span className="admin-stat-label">Admitted</span><div className="admin-stat-value">812</div><span className="admin-stat-trend">57.2%</span></div>
        <div className="admin-stat-card"><span className="admin-stat-label">Pending</span><div className="admin-stat-value">164</div><span className="admin-stat-trend">Escalation</span></div>
      </div>

      <div className="admin-panel">
        <h3>Enrollment workflow</h3>
        <ul className="admin-panel-list">
          <li><span>Applicant</span><span className="admin-tag">In review</span></li>
          <li><span>Admitted</span><span className="admin-tag success">Approved</span></li>
          <li><span>Enrolled</span><span className="admin-tag">Confirmed</span></li>
          <li><span>Active</span><span className="admin-tag success">Live</span></li>
        </ul>
      </div>
    </section>
  );
}

export default AdmissionsEnrollmentTab;
