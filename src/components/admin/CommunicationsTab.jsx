function CommunicationsTab() {
  return (
    <section className="admin-tab-panel">
      <div className="admin-panel">
        <h3>Campus communications</h3>
        <ul className="admin-panel-list">
          <li><span>Holiday announcement</span><span className="admin-tag">Sent</span></li>
          <li><span>Fee deadline reminder</span><span className="admin-tag warning">Pending</span></li>
          <li><span>Exam instructions email</span><span className="admin-tag success">Delivered</span></li>
        </ul>
      </div>
    </section>
  );
}

export default CommunicationsTab;
