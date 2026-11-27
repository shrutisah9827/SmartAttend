function UserPermissionsTab() {
  return (
    <section className="admin-tab-panel">
      <div className="admin-stat-grid">
        <div className="admin-stat-card"><span className="admin-stat-label">Admin Accounts</span><div className="admin-stat-value">14</div><span className="admin-stat-trend">Active</span></div>
        <div className="admin-stat-card"><span className="admin-stat-label">Faculty Roles</span><div className="admin-stat-value">26</div><span className="admin-stat-trend">Assigned</span></div>
        <div className="admin-stat-card"><span className="admin-stat-label">Pending Approvals</span><div className="admin-stat-value">8</div><span className="admin-stat-trend">Action needed</span></div>
      </div>

      <div className="admin-panel">
        <h3>Access control</h3>
        <ul className="admin-panel-list">
          <li><span>Super Admin</span><span className="admin-tag">Full access</span></li>
          <li><span>Department Admin</span><span className="admin-tag">Restricted</span></li>
          <li><span>Admission Officer</span><span className="admin-tag">Read/Write</span></li>
        </ul>
      </div>
    </section>
  );
}

export default UserPermissionsTab;
