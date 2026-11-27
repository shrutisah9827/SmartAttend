import { useEffect, useState } from 'react';
import {
  createAdminStudent,
  fetchAdminStudents,
  updateAdminStudent,
} from './adminApi';

const statuses = [
  'Applicant', 'Admitted', 'Enrolled', 'Active', 'Graduated',
  'Suspended', 'Inactive', 'Transferred', 'Withdrawn',
];

const fields = [
  ['studentId', 'Student ID'],
  ['enrollmentNumber', 'Enrollment number'],
  ['rollNumber', 'Roll number'],
  ['name', 'Full name'],
  ['photo', 'Photo URL'],
  ['email', 'Contact email'],
  ['phone', 'Contact phone'],
  ['parentGuardian', 'Parent / guardian'],
  ['department', 'Department'],
  ['program', 'Program'],
  ['semester', 'Semester'],
  ['section', 'Section'],
  ['batch', 'Batch'],
  ['academicYear', 'Academic year'],
  ['admissionCategory', 'Admission category'],
];

const emptyStudent = () => Object.fromEntries(fields.map(([key]) => [key, '']));

function StudentManagementTab() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(emptyStudent);
  const [editingId, setEditingId] = useState('');
  const [status, setStatus] = useState('Applicant');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const result = await fetchAdminStudents();
        if (active) setStudents(result.students || []);
      } catch (error) {
        if (active) setMessage(error.message || 'Unable to load student records.');
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => { active = false; };
  }, []);

  const reloadStudents = async () => {
    const result = await fetchAdminStudents();
    setStudents(result.students || []);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage('');

    try {
      const student = { ...form, status };
      if (editingId) await updateAdminStudent(editingId, student);
      else await createAdminStudent(student);
      await reloadStudents();
      setForm(emptyStudent());
      setStatus('Applicant');
      setEditingId('');
      setMessage(editingId ? 'Student record updated.' : 'Student record saved.');
    } catch (error) {
      setMessage(error.message || 'Unable to save student record.');
    } finally {
      setSaving(false);
    }
  };

  const editStudent = (student) => {
    setForm(Object.fromEntries(fields.map(([key]) => [key, student[key] || ''])));
    setStatus(student.status || 'Applicant');
    setEditingId(student.id);
    setMessage('');
  };

  const cancelEdit = () => {
    setForm(emptyStudent());
    setStatus('Applicant');
    setEditingId('');
  };

  return (
    <section className="admin-tab-panel">
      <form className="admin-panel admin-student-form" onSubmit={handleSubmit}>
        <div className="admin-student-form-heading">
          <div>
            <h3>{editingId ? 'Edit student' : 'Add student'}</h3>
            <p className="admin-note">Student records are saved to the institution database.</p>
          </div>
          <span className="admin-tag">{students.length} records</span>
        </div>

        <div className="admin-student-fields">
          {fields.map(([key, label]) => (
            <label className="admin-student-field" key={key}>
              <span>{label}{['studentId', 'enrollmentNumber', 'rollNumber', 'name'].includes(key) ? ' *' : ''}</span>
              <input
                required={['studentId', 'enrollmentNumber', 'rollNumber', 'name'].includes(key)}
                type={key === 'email' ? 'email' : key === 'photo' ? 'url' : 'text'}
                value={form[key]}
                onChange={(event) => setForm((current) => ({ ...current, [key]: event.target.value }))}
              />
            </label>
          ))}
          <label className="admin-student-field">
            <span>Student status</span>
            <select value={status} onChange={(event) => setStatus(event.target.value)}>
              {statuses.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
        </div>

        <div className="admin-student-form-actions">
          {editingId ? <button className="admin-secondary-button" type="button" onClick={cancelEdit}>Cancel</button> : null}
          <button className="admin-primary-button" type="submit" disabled={saving}>
            {saving ? 'Saving…' : editingId ? 'Save changes' : 'Add student'}
          </button>
        </div>
        {message ? <p className="admin-form-message" role="status">{message}</p> : null}
      </form>

      <div className="admin-panel">
        <h3>Student records</h3>
        {loading ? <p className="admin-note">Loading records…</p> : students.length === 0 ? (
          <p className="admin-note">No student records yet. Add a record above to begin.</p>
        ) : (
          <div className="admin-student-records">
            {students.map((student) => (
              <article className="admin-student-record" key={student.id}>
                {student.photo ? <img src={student.photo} alt="" className="admin-student-photo" /> : null}
                <div className="admin-student-record-main">
                  <strong>{student.name}</strong>
                  <span>{student.studentId} · {student.enrollmentNumber} · Roll {student.rollNumber}</span>
                  <span>{[student.department, student.program, student.semester, student.section].filter(Boolean).join(' · ') || 'Academic placement not set'}</span>
                </div>
                <span className={`admin-tag ${student.status === 'Active' ? 'success' : student.status === 'Suspended' || student.status === 'Withdrawn' ? 'warning' : ''}`}>{student.status}</span>
                <button className="admin-secondary-button" type="button" onClick={() => editStudent(student)}>Edit</button>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default StudentManagementTab;
