function TimetableSchedulingTab() {
  const schedule = [
    { day: 'Monday', slot: '9:00 AM', course: 'CS-301', room: 'A-204' },
    { day: 'Tuesday', slot: '11:00 AM', course: 'EE-201', room: 'B-110' },
    { day: 'Wednesday', slot: '1:00 PM', course: 'MG-404', room: 'C-303' },
  ];

  return (
    <section className="admin-tab-panel">
      <div className="admin-panel">
        <h3>Scheduling overview</h3>
        <ul className="admin-panel-list">
          {schedule.map((entry) => (
            <li key={`${entry.day}-${entry.slot}`}>
              <span>{entry.day}</span>
              <span>{entry.slot}</span>
              <span>{entry.course}</span>
              <span>{entry.room}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default TimetableSchedulingTab;
