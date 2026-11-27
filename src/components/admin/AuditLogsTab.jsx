function AuditLogsTab() {
  const logs = [
    { action: 'Student enrollment updated', time: 'Today • 09:14 AM', user: 'System Admin' },
    { action: 'Fee portal access granted', time: 'Today • 08:48 AM', user: 'Finance Admin' },
    { action: 'Course allocation changed', time: 'Yesterday • 06:12 PM', user: 'HOD' },
  ];

  return (
    <section className="admin-tab-panel">
      <div className="admin-panel">
        <h3>Recent administrative activity</h3>
        <ul className="admin-panel-list">
          {logs.map((log) => (
            <li key={`${log.action}-${log.time}`}>
              <span>{log.action}</span>
              <span>{log.user}</span>
              <span>{log.time}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default AuditLogsTab;
