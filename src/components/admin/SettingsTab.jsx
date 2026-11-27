function SettingsTab() {
  return (
    <section className="admin-tab-panel">
      <div className="admin-panel">
        <h3>Institution settings</h3>
        <ul className="admin-panel-list">
          <li><span>Academic calendar</span><span className="admin-tag success">Synced</span></li>
          <li><span>Notification templates</span><span className="admin-tag">Configurable</span></li>
          <li><span>System roles and permissions</span><span className="admin-tag">Active</span></li>
          <li><span>Backup and recovery</span><span className="admin-tag success">Healthy</span></li>
        </ul>
      </div>
    </section>
  );
}

export default SettingsTab;
