import { useEffect, useMemo, useState } from 'react'

const defaultAssignments = [
  {
    id: 'assign-101',
    teacherId: 'teacher-rahul-sharma',
    teacherName: 'Dr. Rahul Sharma',
    subject: 'Data Structures',
    title: 'Tree Traversal Worksheet',
    dueDate: '2026-10-15',
    instructions: 'Solve questions 1 to 5 and explain the traversal order for each tree diagram. Submit your answer in a clear handwritten or typed format.',
    status: 'Open',
    createdAt: '2026-10-05T09:00:00.000Z',
  },
  {
    id: 'assign-102',
    teacherId: 'teacher-priya-nair',
    teacherName: 'Dr. Priya Nair',
    subject: 'Database Management',
    title: 'ER Diagram Practice',
    dueDate: '2026-10-18',
    instructions: 'Create an ER diagram for the given hospital admission system and identify key entities, attributes, and relationships.',
    status: 'Open',
    createdAt: '2026-10-05T10:00:00.000Z',
  },
  {
    id: 'assign-103',
    teacherId: 'teacher-anil-mehra',
    teacherName: 'Prof. Anil Mehra',
    subject: 'Operating Systems',
    title: 'Process Scheduling Case Study',
    dueDate: '2026-10-20',
    instructions: 'Compare FCFS, SJF, and Round Robin scheduling for a given CPU burst sequence and provide a conclusion.',
    status: 'Open',
    createdAt: '2026-10-05T11:00:00.000Z',
  },
]

const readStoredAssignments = () => {
  try {
    const raw = localStorage.getItem('attendify_assignments')
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch (error) {
    return []
  }
}

const readStoredSubmissions = () => {
  try {
    const raw = localStorage.getItem('attendify_assignment_submissions')
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch (error) {
    return []
  }
}

const normalizeSubjectName = (value = '') => String(value || '').trim()

const getAssignmentFileConfig = (assignment = {}) => {
  const summary = `${assignment.subject || ''} ${assignment.title || ''}`.toLowerCase()

  if (/(dsa|data structures|programming|python|java|javascript|c\+\+|c#|algorithm|coding|software)/i.test(summary)) {
    return {
      label: 'Code file',
      accept: '.py,.java,.js,.ts,.cpp,.c,.cs,.html,.css,.json,.txt',
      note: 'Accepted: code or text files for programming assignments.',
    }
  }

  if (/(presentation|ppt|powerpoint|slide|deck)/i.test(summary)) {
    return {
      label: 'PowerPoint file',
      accept: '.ppt,.pptx',
      note: 'Accepted: PPT or PPTX files for presentations.',
    }
  }

  return {
    label: 'Document file',
    accept: '.doc,.docx,.pdf,.rtf,.txt',
    note: 'Accepted: Word, PDF, or text files for theory-based assignments.',
  }
}

const readFileAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('Unable to read file'))
    reader.readAsDataURL(file)
  })

const getStudentSubjects = (student = {}) => {
  const directSubjects = Array.isArray(student?.subjects) ? student.subjects : []
  const personalSubjects = Array.isArray(student?.personal?.subjects) ? student.personal.subjects : []
  const subjects = [...directSubjects, ...personalSubjects]

  if (subjects.length > 0) {
    return subjects.map((item) => normalizeSubjectName(item))
  }

  return ['Data Structures', 'Database Management', 'Operating Systems', 'Software Engineering']
}

export default function TeacherAssignmentTab({ student }) {
  const [assignments, setAssignments] = useState([])
  const [selectedAssignmentId, setSelectedAssignmentId] = useState('')
  const [responseText, setResponseText] = useState('')
  const [uploadedFile, setUploadedFile] = useState(null)
  const [fileError, setFileError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    const storedAssignments = readStoredAssignments()
    const nextAssignments = storedAssignments.length > 0 ? storedAssignments : defaultAssignments

    if (!storedAssignments.length) {
      localStorage.setItem('attendify_assignments', JSON.stringify(defaultAssignments))
    }

    setAssignments(nextAssignments)
  }, [])

  const studentSubjects = useMemo(() => getStudentSubjects(student), [student])

  const relevantAssignments = useMemo(
    () =>
      assignments.filter((assignment) => {
        if (!assignment.subject) return true
        return studentSubjects.includes(normalizeSubjectName(assignment.subject))
      }),
    [assignments, studentSubjects],
  )

  const submissionMap = useMemo(() => {
    const submissions = readStoredSubmissions()
    const map = {}

    submissions.forEach((item) => {
      if (item.studentEmail && student?.email && item.studentEmail !== student.email) return
      map[item.assignmentId] = item
    })

    return map
  }, [student])

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!selectedAssignmentId) {
      setNotice('Please choose an assignment to submit.')
      return
    }

    const assignment = assignments.find((item) => item.id === selectedAssignmentId)
    if (!assignment) {
      setNotice('The selected assignment could not be found.')
      return
    }

    if (!responseText.trim() && !uploadedFile) {
      setNotice('Please write your answer or attach a valid file before submitting.')
      return
    }

    const allowedConfig = getAssignmentFileConfig(assignment)
    const acceptedExtensions = allowedConfig.accept.split(',').map((item) => item.trim().toLowerCase())

    if (uploadedFile) {
      const fileName = uploadedFile.name.toLowerCase()
      const isValid = acceptedExtensions.some((extension) => fileName.endsWith(extension))

      if (!isValid) {
        setFileError(`This assignment accepts ${allowedConfig.note.toLowerCase()}`)
        return
      }
    }

    const submissions = readStoredSubmissions()
    const record = {
      id: Date.now().toString(),
      assignmentId: assignment.id,
      studentName: student?.name || student?.fullName || 'Student',
      studentEmail: student?.email || student?.personal?.email || 'student@college.edu',
      teacherName: assignment.teacherName,
      subject: assignment.subject,
      answer: responseText.trim(),
      attachment: uploadedFile
        ? {
            name: uploadedFile.name,
            size: uploadedFile.size,
            type: uploadedFile.type,
            dataUrl: await readFileAsDataUrl(uploadedFile),
          }
        : null,
      submittedAt: new Date().toISOString(),
      status: 'Submitted',
    }

    const filtered = submissions.filter((item) => item.assignmentId !== assignment.id)
    filtered.unshift(record)
    localStorage.setItem('attendify_assignment_submissions', JSON.stringify(filtered))

    setResponseText('')
    setUploadedFile(null)
    setFileError('')
    setSelectedAssignmentId('')
    setNotice(`Assignment submitted successfully for ${assignment.subject}.`)
  }

  const handleFileChange = (event, assignment) => {
    const file = event.target.files?.[0]
    if (!file) {
      setUploadedFile(null)
      setFileError('')
      return
    }

    const config = getAssignmentFileConfig(assignment)
    const acceptedExtensions = config.accept.split(',').map((item) => item.trim().toLowerCase())
    const fileName = file.name.toLowerCase()
    const isValid = acceptedExtensions.some((extension) => fileName.endsWith(extension))

    if (!isValid) {
      setUploadedFile(null)
      setFileError(`Invalid file type. ${config.note}`)
      event.target.value = ''
      return
    }

    setUploadedFile(file)
    setFileError('')
  }

  return (
    <div className="student-tab-shell">
      <div className="student-tab-header">
        <h2>Teacher Assignment</h2>
        <p>Review assignments issued by your subject teachers and submit your answer from here.</p>
      </div>

      <div className="teacher-assignment-wrapper">
        {relevantAssignments.length === 0 ? (
          <div className="teacher-assignment-empty">
            No teacher assignments are available for your registered subjects right now.
          </div>
        ) : (
          relevantAssignments.map((assignment) => {
            const submission = submissionMap[assignment.id]
            return (
              <article key={assignment.id} className="teacher-assignment-card">
                <div className="teacher-assignment-card-header">
                  <div>
                    <span className="teacher-assignment-subject">{assignment.subject}</span>
                    <h3>{assignment.title}</h3>
                  </div>
                  <span className="teacher-assignment-status">{assignment.status}</span>
                </div>

                <div className="teacher-assignment-meta">
                  <span>Teacher: {assignment.teacherName}</span>
                  <span>Due: {new Date(assignment.dueDate).toLocaleDateString()}</span>
                </div>

                <p className="teacher-assignment-instructions">{assignment.instructions}</p>

                {submission ? (
                  <div className="teacher-assignment-submitted">
                    <strong>Submitted</strong>
                    <span>{new Date(submission.submittedAt).toLocaleString()}</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="teacher-assignment-action"
                    onClick={() => {
                      setSelectedAssignmentId(assignment.id)
                      setNotice('')
                    }}
                  >
                    Complete Assignment
                  </button>
                )}

                {selectedAssignmentId === assignment.id && !submission && (
                  <form className="teacher-assignment-form" onSubmit={handleSubmit}>
                    <label>
                      Your answer / solution
                      <textarea
                        rows="6"
                        value={responseText}
                        onChange={(event) => setResponseText(event.target.value)}
                        placeholder="Write your assignment answer here..."
                      />
                    </label>

                    <label className="teacher-assignment-upload">
                      <span>Attach submission file</span>
                      <input
                        type="file"
                        accept={getAssignmentFileConfig(assignment).accept}
                        onChange={(event) => handleFileChange(event, assignment)}
                      />
                    </label>

                    <small className="teacher-assignment-file-note">
                      {getAssignmentFileConfig(assignment).note}
                    </small>

                    {uploadedFile && (
                      <div className="teacher-assignment-file-selected">
                        Selected file: {uploadedFile.name}
                      </div>
                    )}

                    {fileError && <div className="student-error-message">{fileError}</div>}

                    <button type="submit" className="student-submit-btn">Submit Assignment</button>
                  </form>
                )}
              </article>
            )
          })
        )}
      </div>

      {notice ? <div className="student-success-message">{notice}</div> : null}
    </div>
  )
}
