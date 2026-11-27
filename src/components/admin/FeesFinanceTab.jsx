function FeesFinanceTab() {
  return (
    <section className="admin-tab-panel">
      <div className="admin-stat-grid">
        <div className="admin-stat-card"><span className="admin-stat-label">Collected</span><div className="admin-stat-value">₹84.2L</div><span className="admin-stat-trend">+12.5%</span></div>
        <div className="admin-stat-card"><span className="admin-stat-label">Pending</span><div className="admin-stat-value">₹16.8L</div><span className="admin-stat-trend">Review</span></div>
        <div className="admin-stat-card"><span className="admin-stat-label">Waivers</span><div className="admin-stat-value">14</div><span className="admin-stat-trend">Approved</span></div>
      </div>
    </section>
  );
}

export default FeesFinanceTab;
