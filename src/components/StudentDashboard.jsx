import { useEffect, useMemo, useState } from 'react'
import ChangePasswordTab from './students/ChangePasswordTab'
import TeacherAssignmentTab from './students/TeacherAssignmentTab'
import StudentProfileActions, { StudentProfileSettingsModal } from './students/StudentProfileActions'
import './studentDashboard.css'

const navItems = ['Home', 'My Info', 'Communication', 'Performance', 'Teacher Assignment', 'Feedback', 'Grievance Form', 'Change Password']
const myInfoTabs = ['Personal', 'Parents', 'Medical', 'Transport', 'Subjects', 'Time Table', 'Attendance', 'Fee', 'Registration Data']

const noticeFeed = [
  {
    date: 'Sep 30, Wednesday',
    title: 'BE CSE 2026 Batch CAT-1 Seating Plan Scheduled on 01.10.2026',
    message: 'Please see the attachment. More',
    type: 'Circular',
    unread: true,
    source: 'Academic Office',
  },
  {
    date: 'Sep 29, Tuesday',
    title: 'BE CSE 2026 Batch CAT-1 Seating Plan Scheduled on 30.09.2026',
    message: 'Please see the attachment. More',
    type: 'Circular',
    unread: true,
    source: 'Academic Office',
  },
  {
    date: 'Sep 25, Friday',
    title: 'Students Debarred from ETE',
    message: 'Students Debarred from ETE-Batch2024 More',
    type: 'Circular',
    unread: true,
    source: 'Examination Cell',
  },
  {
    date: 'Sep 24, Thursday',
    title: 'Batch-2026-Opening of Academic Bank of Credits (ABC) Account',
    message: 'Opening of Academic Bank of Credits (ABC) Account More',
    type: 'Circular',
    unread: true,
    source: 'Academic Office',
  },
  {
    date: 'Sep 18, Friday',
    title: 'Hostel Committee Core for the Academic Year 2026-27',
    message: 'Dear Students, Warm Greetings! I am pleased to announce the Hostel Committee Core Team for the Academic Year 2026-27. Please find the attached list of selected members. More',
    type: 'Circular',
    unread: true,
    source: 'Hostel Administration',
  },
]

const defaultProfile = {
  name: 'Student',
  email: 'student@college.edu',
  profileImage: '',
  rollNumber: '',
  department: '',
  semester: 'Semester 6',
  dob: '',
  permanentAddress: '',
  temporaryAddress: '',
  fatherName: '',
  motherName: '',
  country: 'India',
  mentor: '',
  headOfDepartment: '',
  gender: '',
  personal: {
    name: 'Student',
    email: 'student@college.edu',
    phone: '',
    rollNumber: '',
    department: '',
    semester: 'Semester 6',
    dob: '',
    gender: '',
    category: 'GENERAL',
    permanentAddress: '',
    temporaryAddress: '',
    country: 'India',
    nationality: '',
    domicile: '',
  },
  parents: {
    fatherName: '',
    motherName: '',
    fatherPhone: '',
    motherPhone: '',
    fatherOccupation: '',
    motherOccupation: '',
    guardianName: '',
    guardianContact: '',
  },
  medical: {
    bloodGroup: '',
    allergies: '',
    chronicCondition: '',
    medications: '',
    emergencyContact: '',
    emergencyRelation: '',
  },
  transport: {
    collegeTransport: 'No',
    hostelResident: 'No',
    hostelRoomNo: '',
    transportMode: '',
    pickupPoint: '',
  },
}

const statCards = [
  { label: 'Overall Attendance', value: '80%', accent: 'purple', progress: 80 },
  { label: 'Total Classes', value: '5', accent: 'neutral', bold: true },
  { label: 'Present', value: '4', accent: 'green', badge: '✓' },
  { label: 'Absent', value: '1', accent: 'red', badge: '×' },
]

const records = [
  { date: '10/03/2026', subject: 'Algorithm Design', status: 'Present', time: '11:05:00' },
  { date: '09/03/2026', subject: 'Database Management', status: 'Present', time: '14:03:00' },
  { date: '08/03/2026', subject: 'Data Structures', status: 'Absent', time: '-' },
  { date: '07/03/2026', subject: 'Algorithm Design', status: 'Present', time: '09:02:00' },
  { date: '06/03/2026', subject: 'Database Management', status: 'Present', time: '14:01:00' },
]

const sessionalMarks = [
  { exam: 'Sessional Test 1', score: '82/100', date: 'Jan 2026' },
  { exam: 'Sessional Test 2', score: '90/100', date: 'Mar 2026' },
  { exam: 'Sessional Test 3', score: '88/100', date: 'May 2026' },
]

const teacherRoster = [
  { id: 'teacher-rahul-sharma', name: 'Dr. Rahul Sharma', subject: 'Data Structures', department: 'Computer Science' },
  { id: 'teacher-priya-nair', name: 'Dr. Priya Nair', subject: 'Database Management', department: 'Computer Science' },
  { id: 'teacher-anil-mehra', name: 'Prof. Anil Mehra', subject: 'Operating Systems', department: 'Computer Science' },
  { id: 'teacher-sneha-verma', name: 'Dr. Sneha Verma', subject: 'Software Engineering', department: 'Computer Science' },
]

const feedbackCategories = ['Teaching Skills', 'Syllabus & Course Coverage', 'Classroom Management', 'Assessment Quality', 'General Support']

const grievanceCategories = [
  'Academic Issue',
  'Faculty Behaviour',
  'Attendance Discrepancy',
  'Assessment / Marks Concern',
  'Infrastructure / Classroom',
  'Hostel / Transport',
  'Fee / Scholarship',
  'Harassment / Safety Concern',
  'Other',
]

const grievanceTargets = ['Teacher', 'Department', 'Academic Office', 'Campus Service', 'Hostel / Transport', 'Other']

const semesterMarks = [
  { exam: 'Semester 5', grade: 'A', sgpa: '8.9', cgpa: '8.7' },
  { exam: 'Semester 6', grade: 'A+', sgpa: '9.2', cgpa: '8.9' },
]

const monthlyTrend = [72, 78, 80, 82, 87, 79, 85, 90, 88, 84, 91, 80]

function Icon({ name, className = '' }) {
  const props = {
    viewBox: '0 0 64 64',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '2.8',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    className,
    'aria-hidden': 'true',
  }

  switch (name) {
    case 'back':
      return (
        <svg {...props}>
          <path d="M26 18 14 32l12 14" />
          <path d="M14 32h36" />
        </svg>
      )
    case 'student':
      return (
        <svg {...props}>
          <path d="M12 25.5 32 16l20 9.5L32 35 12 25.5Z" />
          <path d="M20 29.5v10.5c0 2.2 5.4 5 12 5s12-2.8 12-5V29.5" />
          <path d="M52 26.5v12.7" />
        </svg>
      )
    case 'calendar':
      return (
        <svg {...props}>
          <rect x="12" y="18" width="40" height="34" rx="4" />
          <path d="M20 12v12M44 12v12M12 28h40" />
        </svg>
      )
    case 'qr':
      return (
        <svg {...props}>
          <rect x="12" y="12" width="14" height="14" rx="2" />
          <rect x="38" y="12" width="14" height="14" rx="2" />
          <rect x="12" y="38" width="14" height="14" rx="2" />
          <path d="M24 16h8v8h-8zm0 16h8v8h-8zm16-8h8v8h-8zm-8 16h8v8h-8zm-8 0h2m6 0h2m4 0h2m-2-8h8m-10 0h2m-8-8h2m8 0h2M26 26h8v8h-8zm16 0h8v8h-8z" />
        </svg>
      )
    case 'trend':
      return (
        <svg {...props}>
          <path d="M10 42l12-16 10 9 18-24" />
          <path d="M46 11h8v8" />
          <path d="M10 46h44" />
        </svg>
      )
    case 'user':
      return (
        <svg {...props}>
          <circle cx="32" cy="22" r="9" />
          <path d="M18 48c2.6-6.2 8.6-10 14-10s11.4 3.8 14 10" />
        </svg>
      )
    case 'check':
      return (
        <svg {...props}>
          <path d="M16 33 28 45 48 19" />
        </svg>
      )
    case 'close':
      return (
        <svg {...props}>
          <path d="M20 20 44 44M44 20 20 44" />
        </svg>
      )
    default:
      return null
  }
}

const communicationActions = [
  {
    id: 'viewCirculars',
    title: 'View Circulars',
    subtitle: 'View latest circulars or notices',
    description: 'Access recent notices, academic circulars, examination alerts, and official announcements from the institution.',
    status: 'Unread updates: 12',
    icon: '◫',
  },
  {
    id: 'applyGatePass',
    title: 'Apply Gate Pass',
    subtitle: 'Apply for your upcoming gate passes.',
    description: 'Submit gate pass requests for outings, official visits, and campus movement approvals.',
    status: 'Pending requests: 2',
    icon: '▣',
  },
  {
    id: 'viewResources',
    title: 'View Resources',
    subtitle: 'View resources shared by teachers',
    description: 'Open lecture notes, handouts, reference materials, and scanned resources uploaded by faculty.',
    status: 'New resources: 5',
    icon: '▤',
  },
  {
    id: 'viewPlanners',
    title: 'View Planners',
    subtitle: 'Used to view and download the planners uploaded',
    description: 'Review academic planners, semester schedules, and downloadable planning calendars for your batch.',
    status: 'Planner files: 4',
    icon: '◭',
  },
  {
    id: 'applyLeave',
    title: 'Apply Leave',
    subtitle: 'Apply for leave',
    description: 'Request leave approval for medical, personal, or academic reasons with supporting remarks.',
    status: 'Leave requests: 1',
    icon: '✦',
  },
  {
    id: 'viewCustomPages',
    title: 'View Custom Pages',
    subtitle: 'View/Participate in the ongoing activities open for you',
    description: 'Browse open activities, events, workshops, and engagement opportunities made available to students.',
    status: 'Open activities: 3',
    icon: '★',
  },
  {
    id: 'messageInbox',
    title: 'Message Inbox',
    subtitle: 'Send/Receive messages from teachers and staff members',
    description: 'Check communication messages from faculty, admin staff, and the management office in one place.',
    status: 'Messages: 9',
    icon: '✉',
  },
  {
    id: 'reEvaluationReceipt',
    title: 'Re-Evaluation Receipt',
    subtitle: 'Apply for your reevaluation receipt',
    description: 'Track reevaluation requests and receipts for course result verification and re-checking.',
    status: 'Re-evaluation: 1',
    icon: '↺',
  },
  {
    id: 'reappearReceipt',
    title: 'Re-Appear Receipt',
    subtitle: 'Apply for your reappear evaluation receipt',
    description: 'Submit and review reappear form receipts for any backlog examinations or supplementary attempts.',
    status: 'Reappear forms: 2',
    icon: '↻',
  },
  {
    id: 'studentVerification',
    title: 'Student Data Verification Form',
    subtitle: 'Student Data Verification Form',
    description: 'Verify your up-to-date academic and personal details before official records are submitted.',
    status: 'Verification pending',
    icon: '✓',
  },
  {
    id: 'noDues',
    title: 'No Dues Verification',
    subtitle: 'To apply and get student\'s no dues form',
    description: 'Complete no-dues clearance formalities for library, hostel, lab, and administrative approvals.',
    status: 'Clearance pending',
    icon: '◌',
  },
  {
    id: 'convocation',
    title: 'Convocation Registration',
    subtitle: 'To apply for convocation registration and payment',
    description: 'Register for the convocation ceremony, pay required fees, and check ceremony-related instructions.',
    status: 'Registration open',
    icon: '◎',
  },
  {
    id: 'myInteractions',
    title: 'My Interactions',
    subtitle: 'View interaction',
    description: 'Track your conversations, requests, and follow-ups made through the communication system.',
    status: 'Interactions: 6',
    icon: '◍',
  },
  {
    id: 'lostFound',
    title: 'View Lost/Found Items',
    subtitle: 'Get details of lost and found items',
    description: 'Check reported lost or found items and claim belongings reported on campus.',
    status: 'Items: 4',
    icon: '◈',
  },
  {
    id: 'imageGallery',
    title: 'Image Gallery',
    subtitle: 'null',
    description: 'Browse uploaded pictures, event photos, and institutional visual records shared with students.',
    status: 'Gallery uploads: 8',
    icon: '◐',
  },
]

function StudentDashboard({ student = defaultProfile, onBack }) {
  const [activeTab, setActiveTab] = useState('Home')
  const [activeMyInfoTab, setActiveMyInfoTab] = useState('Personal')
  const [selectedCommunicationAction, setSelectedCommunicationAction] = useState('viewCirculars')
  const [activeViewRole, setActiveViewRole] = useState('Student')
  const [studentProfileMenuOpen, setStudentProfileMenuOpen] = useState(false)
  const [studentProfileEditorOpen, setStudentProfileEditorOpen] = useState(false)
  const [profileImage, setProfileImage] = useState(() => {
    try {
      return localStorage.getItem('attendify_student_image') || student?.profileImage || ''
    } catch (error) {
      return student?.profileImage || ''
    }
  })
  const [liveStudent, setLiveStudent] = useState(student)
  const [feedbackForm, setFeedbackForm] = useState({
    teacherId: teacherRoster[0].id,
    category: feedbackCategories[0],
    rating: 5,
    message: '',
  })
  const [feedbackNotice, setFeedbackNotice] = useState('')
  const [grievanceForm, setGrievanceForm] = useState({
    category: grievanceCategories[0],
    targetType: 'Teacher',
    targetName: teacherRoster[0].name,
    title: '',
    description: '',
    evidence: '',
    desiredOutcome: '',
    urgency: 'Medium',
  })
  const [grievanceNotice, setGrievanceNotice] = useState('')
  const [gatePassForm, setGatePassForm] = useState({
    applyDate: new Date().toISOString().slice(0, 10),
    passType: 'Day out',
    outDate: '',
    outTime: '',
    inTime: '',
    reason: '',
  })
  const [gatePassNotice, setGatePassNotice] = useState('')

  useEffect(() => {
    setLiveStudent(student)

    try {
      const savedImage = localStorage.getItem('attendify_student_image')
      if (savedImage) {
        setProfileImage(savedImage)
        return
      }
    } catch (error) {
      // ignore local storage issues in restricted environments
    }

    setProfileImage(student?.profileImage || '')
  }, [student])

  const studentData = useMemo(
    () => ({
      ...defaultProfile,
      ...liveStudent,
      profileImage: profileImage || liveStudent?.profileImage || '',
      personal: {
        ...defaultProfile.personal,
        ...(liveStudent?.personal || {}),
      },
      parents: {
        ...(liveStudent?.parents || {}),
      },
      medical: {
        ...(liveStudent?.medical || {}),
      },
      transport: {
        ...(liveStudent?.transport || {}),
      },
    }),
    [liveStudent, profileImage],
  )

  const profileName = studentData.personal?.fullName || studentData.name || 'Student'
  const profileInitials = (profileName.split(/\s+/).filter(Boolean).map((part) => part[0]).slice(0, 2).join('') || 'S').toUpperCase()

  const handleProfileUpdate = ({ name, image }) => {
    const nextStudent = {
      ...(liveStudent || {}),
      name,
      profileImage: image || '',
      personal: {
        ...(liveStudent?.personal || {}),
        fullName: name,
      },
    }

    setLiveStudent(nextStudent)
    setProfileImage(image || '')
    setStudentProfileEditorOpen(false)
    setStudentProfileMenuOpen(false)

    try {
      localStorage.setItem('attendify_last_student', JSON.stringify(nextStudent))
      if (image) {
        localStorage.setItem('attendify_student_image', image)
      } else {
        localStorage.removeItem('attendify_student_image')
      }
    } catch (error) {
      // ignore local storage issues in restricted environments
    }
  }

  const getStoredGatePasses = () => {
    try {
      const raw = localStorage.getItem('attendify_gatepasses')
      const parsed = raw ? JSON.parse(raw) : []
      return Array.isArray(parsed) ? parsed : []
    } catch (error) {
      return []
    }
  }

  const getStoredFeedbacks = () => {
    try {
      const raw = localStorage.getItem('attendify_feedbacks')
      const parsed = raw ? JSON.parse(raw) : []
      return Array.isArray(parsed) ? parsed : []
    } catch (error) {
      return []
    }
  }

  const getStoredGrievances = () => {
    try {
      const raw = localStorage.getItem('attendify_grievances')
      const parsed = raw ? JSON.parse(raw) : []
      return Array.isArray(parsed) ? parsed : []
    } catch (error) {
      return []
    }
  }

  const saveStoredFeedbacks = (records) => {
    localStorage.setItem('attendify_feedbacks', JSON.stringify(records))
  }

  const saveStoredGrievances = (records) => {
    localStorage.setItem('attendify_grievances', JSON.stringify(records))
  }

  const saveStoredGatePasses = (records) => {
    localStorage.setItem('attendify_gatepasses', JSON.stringify(records))
  }

  const resolveGrievance = (grievanceId, status, actorName) => {
    const updated = getStoredGrievances().map((item) => {
      if (item.id !== grievanceId) return item

      const actionTimestamp = new Date().toISOString()
      const nextActions = [
        { actor: actorName, action: status, timestamp: actionTimestamp },
        ...(Array.isArray(item.actions) ? item.actions : []),
      ]

      return {
        ...item,
        status,
        updatedAt: actionTimestamp,
        actions: nextActions,
      }
    })

    saveStoredGrievances(updated)
  }

  const handleGatePassSubmit = (event) => {
    event.preventDefault()

    if (!gatePassForm.reason.trim()) {
      setGatePassNotice('Please enter a valid leave or gate pass reason before submitting.')
      return
    }

    const record = {
      id: Date.now(),
      studentName: studentData.name,
      studentEmail: studentData.email,
      rollNumber: studentData.rollNumber,
      department: studentData.department,
      applyDate: gatePassForm.applyDate,
      passType: gatePassForm.passType,
      outDate: gatePassForm.outDate || 'Not specified',
      outTime: gatePassForm.outTime || 'Not specified',
      inTime: gatePassForm.inTime || 'Not specified',
      reason: gatePassForm.reason,
      status: 'Pending mentor approval',
      decision: 'Pending',
      reviewedBy: 'Mentor / HOD',
      createdAt: new Date().toISOString(),
    }

    const updated = [record, ...getStoredGatePasses()]
    saveStoredGatePasses(updated)
    setGatePassNotice('Gate pass request submitted successfully and sent to your mentor / HOD for review.')
    setGatePassForm({
      applyDate: new Date().toISOString().slice(0, 10),
      passType: 'Day out',
      outDate: '',
      outTime: '',
      inTime: '',
      reason: '',
    })
  }

  const handleGatePassDecision = (id, decision) => {
    const updated = getStoredGatePasses().map((item) => {
      if (item.id !== id) return item
      return {
        ...item,
        status: decision === 'Approved' ? 'Approved by mentor / HOD' : 'Rejected by mentor / HOD',
        decision,
        reviewedBy: 'Mentor / HOD',
      }
    })

    saveStoredGatePasses(updated)
  }

  const studentGatePasses = getStoredGatePasses().filter((item) => item.studentEmail === studentData.email)
  const reviewGatePasses = getStoredGatePasses().filter((item) => item.studentEmail !== studentData.email || activeViewRole !== 'Student')

  const roleOptions = ['Student', 'Teacher', 'Admin', 'Management']

  const profileItems = [
    ['Name', studentData.personal?.fullName || studentData.name],
    ['Email', studentData.personal?.email || studentData.email],
    ['Phone Number', studentData.personal?.phone || studentData.mobile || '---'],
    ['Roll Number', studentData.rollNumber],
    ['DOB', studentData.personal?.dob || studentData.dob],
    ['Gender', studentData.personal?.gender || studentData.gender || '---'],
    ['Permanent Address', studentData.personal?.permanentAddress || studentData.permanentAddress],
    ['Temporary Address', studentData.personal?.temporaryAddress || studentData.temporaryAddress],
    ['Father\'s Name', studentData.parents?.fatherName || studentData.fatherName],
    ['Mother\'s Name', studentData.parents?.motherName || studentData.motherName],
    ['Country', studentData.personal?.country || studentData.country || 'India'],
    ['Department / Stream', studentData.department],
    ['Mentor', studentData.mentor],
    ['Head of Department', studentData.headOfDepartment],
  ]

  const parentItems = [
    ['Father\'s Name', studentData.parents?.fatherName || studentData.fatherName || '---'],
    ['Father Occupation', studentData.parents?.fatherOccupation || '---'],
    ['Father Phone', studentData.parents?.fatherPhone || '---'],
    ['Mother\'s Name', studentData.parents?.motherName || studentData.motherName || '---'],
    ['Mother Occupation', studentData.parents?.motherOccupation || '---'],
    ['Mother Phone', studentData.parents?.motherPhone || '---'],
    ['Guardian Name', studentData.parents?.guardianName || '---'],
    ['Guardian Relation', studentData.parents?.guardianRelation || '---'],
    ['Guardian Phone', studentData.parents?.guardianPhone || '---'],
    ['Annual Income', studentData.parents?.annualIncome || '---'],
  ]

  const medicalItems = [
    ['Blood Group', studentData.medical?.bloodGroup || studentData.personal?.bloodGroup || '---'],
    ['Allergies', studentData.medical?.allergies || '---'],
    ['Chronic Illness', studentData.medical?.chronicCondition || '---'],
    ['Emergency Contact', studentData.medical?.emergencyContactName || '---'],
    ['Emergency Phone', studentData.medical?.emergencyContactPhone || '---'],
    ['Hospitalization History', studentData.medical?.hospitalizationHistory || '---'],
    ['Disability Status', studentData.medical?.disabilityStatus || '---'],
    ['Doctor Name', studentData.medical?.doctorName || '---'],
    ['Doctor Phone', studentData.medical?.doctorPhone || '---'],
    ['Insurance Provider', studentData.medical?.insuranceProvider || '---'],
  ]

  const transportItems = [
    ['Hosteler', studentData.transport?.hosteler || 'No'],
    ['Hostel Name', studentData.transport?.hostelName || '---'],
    ['Room Number', studentData.transport?.roomNumber || '---'],
    ['College Transport', studentData.transport?.collegeTransport || 'No'],
    ['Own Vehicle', studentData.transport?.ownVehicle || 'No'],
    ['Transport Mode', studentData.transport?.transportMode || '---'],
    ['Bus Route / Pickup Point', studentData.transport?.pickupPoint || studentData.transport?.busRoute || '---'],
  ]

  const renderHomeTimeline = () => (
    <>
      <div className="notice-summary">
        <div className="summary-block">
          <span>Overall Attendance</span>
          <strong>80%</strong>
          <div className="summary-progress"><span style={{ width: '80%' }} /></div>
        </div>
        <div className="summary-block">
          <span>Total Classes</span>
          <strong>5</strong>
        </div>
        <div className="summary-block green">
          <span>Present</span>
          <strong>4</strong>
        </div>
        <div className="summary-block red">
          <span>Absent</span>
          <strong>1</strong>
        </div>
      </div>

      <div className="home-timeline-panel">
        <div className="timeline-header-row">
          <div className="timeline-title">My Timeline</div>
          <div className="calendar-chip">My Calendar</div>
        </div>

        <div className="timeline-layout">
          <div className="timeline-column">
            {noticeFeed.map((notice) => (
              <div key={`${notice.date}-${notice.title}`} className="notice-item">
                <div className="timeline-rail">
                  <span className="timeline-dot" />
                </div>

                <div className="notice-content">
                  <div className="notice-date">{notice.date}</div>
                  <div className="notice-row">
                    <div className="notice-type-badge">{notice.type}</div>
                    {notice.unread && <span className="unread-pill">Unread</span>}
                  </div>
                  <h4>{notice.title}</h4>
                  <p>{notice.message}</p>
                </div>
              </div>
            ))}
          </div>

          <aside className="integration-panel">
            <div className="integration-header">Integrations</div>
            <ul>
              <li><span className="integration-icon">◦</span> Access UHostel</li>
              <li><span className="integration-icon">◦</span> Access UBus</li>
              <li><span className="integration-icon">◦</span> Payment Link(s)</li>
              <li><span className="integration-icon">◦</span> Filters</li>
            </ul>
            <div className="filter-box">
              <span>Circulars</span>
              <strong>82</strong>
            </div>
          </aside>
        </div>
      </div>
    </>
  )

  const renderOverview = () => (
    <>
      <div className="stats-grid">
        {statCards.map((card) => (
          <div key={card.label} className="stat-card">
            <div className="stat-text">{card.label}</div>
            <div className="stat-body">
              <div className={`stat-value ${card.accent}`}>{card.value}</div>
              {card.label !== 'Overall Attendance' && card.label !== 'Total Classes' ? (
                <div className={`mini-badge ${card.accent}`}>
                  <Icon name={card.badge === '✓' ? 'check' : 'close'} className="mini-badge-icon" />
                </div>
              ) : (
                <div className="mini-icon-wrap">
                  {card.label === 'Overall Attendance' ? <Icon name="trend" className="mini-icon" /> : <Icon name="calendar" className="mini-icon" />}
                </div>
              )}
            </div>
            {card.label === 'Overall Attendance' && <div className="progress-bar"><span style={{ width: `${card.progress}%` }} /></div>}
          </div>
        ))}
      </div>

      <div className="attendance-panel">
        <div className="panel-header-row">
          <h3>Mark Your Attendance</h3>
          <div className="qr-box"><Icon name="qr" className="qr-icon" /></div>
        </div>
        <p>Scan QR code to mark your attendance for today&apos;s class</p>
      </div>

      <div className="tab-row">
        {['Overview', 'Attendance Records', 'Analytics', 'Profile'].map((tab) => (
          <button
            key={tab}
            type="button"
            className={activeTab === tab ? 'tab-button active' : 'tab-button'}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="chart-panel">
        <h3>Monthly Attendance Trend</h3>
        <div className="line-chart-wrap">
          <svg viewBox="0 0 760 260" className="trend-svg" preserveAspectRatio="none">
            {[0, 25, 50, 75, 100].map((tick) => (
              <g key={tick}>
                <line x1="60" y1={220 - (tick * 1.8)} x2="730" y2={220 - (tick * 1.8)} className="grid-line" />
                <text x="18" y={224 - (tick * 1.8)} className="chart-label-small">{tick}</text>
              </g>
            ))}

            {['Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb'].map((label, index) => (
              <g key={label}>
                <line x1={80 + (index * 125)} y1="220" x2={80 + (index * 125)} y2="20" className="grid-line" />
                <text x={80 + (index * 125) - 14} y="245" className="chart-label-x">{label}</text>
              </g>
            ))}

            <polyline
              points={monthlyTrend
                .map((value, index) => `${80 + (index * 125)},${220 - (value * 1.6)}`)
                .join(' ')}
              className="trend-line"
            />

            {monthlyTrend.map((value, index) => (
              <circle key={`${value}-${index}`} cx={80 + (index * 125)} cy={220 - (value * 1.6)} r="4" className="trend-dot" />
            ))}
          </svg>
          <div className="chart-legend">
            <span className="legend-dot blue" /> Attendance %
          </div>
        </div>
      </div>

      <div className="mini-grid">
        <div className="mini-stat">
          <div className="mini-label">Best Month</div>
          <div className="mini-number green">October</div>
          <div className="mini-hint">92% attendance</div>
        </div>
        <div className="mini-stat">
          <div className="mini-label">Average Attendance</div>
          <div className="mini-number">88.5%</div>
          <div className="mini-hint">Last 6 months</div>
        </div>
        <div className="mini-stat">
          <div className="mini-label">Attendance Goal</div>
          <div className="mini-number green">75%</div>
          <div className="mini-hint">Goal achieved</div>
        </div>
      </div>
    </>
  )

  const renderAttendanceRecords = () => (
    <div className="table-panel">
      <h3>Recent Attendance Records</h3>
      <div className="records-table">
        <div className="table-head row">
          <span>Date</span>
          <span>Subject</span>
          <span>Status</span>
          <span>Marked At</span>
        </div>
        {records.map((record) => (
          <div key={`${record.date}-${record.subject}`} className="table-row row">
            <span>{record.date}</span>
            <span>{record.subject}</span>
            <span>
              <span className={record.status === 'Present' ? 'status pill-present' : 'status pill-absent'}>
                {record.status === 'Present' ? '✓ Present' : '✕ Absent'}
              </span>
            </span>
            <span>{record.time}</span>
          </div>
        ))}
      </div>
    </div>
  )

  const renderAnalytics = () => (
    <div className="analytics-grid">
      <div className="analytics-card">
        <h3>Sessional Test Progress</h3>
        {sessionalMarks.map((item) => (
          <div key={item.exam} className="marks-row">
            <span>{item.exam}</span>
            <strong>{item.score}</strong>
            <small>{item.date}</small>
          </div>
        ))}
      </div>

      <div className="analytics-card">
        <h3>Semester Performance</h3>
        {semesterMarks.map((item) => (
          <div key={item.exam} className="marks-row grade-row">
            <span>{item.exam}</span>
            <strong>{item.grade}</strong>
            <small>SGPA {item.sgpa}</small>
            <small>CGPA {item.cgpa}</small>
          </div>
        ))}
      </div>
    </div>
  )

  const renderProfile = () => (
    <>
      <div className="myinfo-subtabs" aria-label="My Info tabs">
        {myInfoTabs.map((tab) => (
          <button
            key={tab}
            type="button"
            className={activeMyInfoTab === tab ? 'myinfo-subtab active' : 'myinfo-subtab'}
            onClick={() => setActiveMyInfoTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeMyInfoTab === 'Personal' ? (
        <div className="profile-panel">
          <h3>Student Profile</h3>
          <div className="profile-header">
            <div className="profile-avatar">
              <Icon name="user" className="profile-user-icon" />
            </div>
            <div className="profile-details">
              <div className="profile-name">{studentData.personal?.fullName || studentData.name}</div>
              <div className="profile-email">{studentData.personal?.email || studentData.email}</div>
            </div>
          </div>

          <div className="profile-grid">
            {profileItems.map(([label, value]) => (
              <div key={label} className="profile-item">
                <span className="profile-label">{label}</span>
                <span className="profile-value">{value}</span>
              </div>
            ))}
          </div>
        </div>
      ) : activeMyInfoTab === 'Parents' ? (
        <div className="profile-panel">
          <h3>Parents Details</h3>
          <div className="profile-grid">
            {parentItems.map(([label, value]) => (
              <div key={label} className="profile-item">
                <span className="profile-label">{label}</span>
                <span className="profile-value">{value}</span>
              </div>
            ))}
          </div>
        </div>
      ) : activeMyInfoTab === 'Medical' ? (
        <div className="profile-panel">
          <h3>Medical Details</h3>
          <div className="profile-grid">
            {medicalItems.map(([label, value]) => (
              <div key={label} className="profile-item">
                <span className="profile-label">{label}</span>
                <span className="profile-value">{value}</span>
              </div>
            ))}
          </div>
        </div>
      ) : activeMyInfoTab === 'Transport' ? (
        <div className="profile-panel">
          <h3>Transport & Hostel Details</h3>
          <div className="profile-grid">
            {transportItems.map(([label, value]) => (
              <div key={label} className="profile-item">
                <span className="profile-label">{label}</span>
                <span className="profile-value">{value}</span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="placeholder-panel">
          <h3>{activeMyInfoTab}</h3>
          <p>Details for this section will be added here as soon as the data is provided.</p>
        </div>
      )}
    </>
  )

  const renderCommunication = () => {
    const selectedEntry = communicationActions.find((entry) => entry.id === selectedCommunicationAction) ?? communicationActions[0]

    if (selectedCommunicationAction === 'applyGatePass') {
      return (
        <div className="communication-gatepass-shell">
          <div className="gatepass-request-panel">
            <div className="gatepass-header-row">
              <div className="gatepass-user-block">
                <div className="gatepass-avatar"><Icon name="user" className="profile-user-icon" /></div>
                <div>
                  <div className="gatepass-user-name">Hi, {studentData.personal?.fullName || studentData.name || 'Student'}</div>
                  <div className="gatepass-user-meta">{studentData.rollNumber || 'Roll Number'}</div>
                  <div className="gatepass-user-meta">{studentData.department || 'Department'}</div>
                </div>
              </div>
              <button type="button" className="view-button">View</button>
            </div>

            <form className="gatepass-form" onSubmit={handleGatePassSubmit}>
              <div className="gatepass-row">
                <div className="gatepass-inline-group">
                  <label>Apply Date</label>
                  <input type="date" value={gatePassForm.applyDate} onChange={(event) => setGatePassForm((prev) => ({ ...prev, applyDate: event.target.value }))} />
                </div>
              </div>

              <div className="gatepass-row field-row-inline">
                <div className="gatepass-inline-group">
                  <label>Apply For</label>
                  <div className="radio-row">
                    <label><input type="radio" checked={gatePassForm.passType === 'Day out'} onChange={() => setGatePassForm((prev) => ({ ...prev, passType: 'Day out' }))} /> Day out</label>
                    <label><input type="radio" checked={gatePassForm.passType === 'Night out'} onChange={() => setGatePassForm((prev) => ({ ...prev, passType: 'Night out' }))} /> Night out</label>
                  </div>
                </div>
              </div>

              <div className="gatepass-row gatepass-grid-two">
                <div className="gatepass-inline-group">
                  <label>Out Date</label>
                  <input type="date" value={gatePassForm.outDate} onChange={(event) => setGatePassForm((prev) => ({ ...prev, outDate: event.target.value }))} />
                </div>
                <div className="gatepass-inline-group">
                  <label>Out Time (approximate i.e. 4:50 PM)</label>
                  <input type="text" placeholder="Time (approximate)" value={gatePassForm.outTime} onChange={(event) => setGatePassForm((prev) => ({ ...prev, outTime: event.target.value }))} />
                </div>
                <div className="gatepass-inline-group">
                  <label>In Time (approximate i.e. 6:00 PM)</label>
                  <input type="text" placeholder="Time (approximate)" value={gatePassForm.inTime} onChange={(event) => setGatePassForm((prev) => ({ ...prev, inTime: event.target.value }))} />
                </div>
              </div>

              <div className="gatepass-row">
                <div className="gatepass-inline-group full-width">
                  <label>Leave Required Reason <span className="required-note">(Min. 10 Words)</span></label>
                  <textarea rows="4" placeholder="Enter Reason" value={gatePassForm.reason} onChange={(event) => setGatePassForm((prev) => ({ ...prev, reason: event.target.value }))} />
                </div>
              </div>

              {gatePassNotice && <div className="gatepass-notice">{gatePassNotice}</div>}

              <button type="submit" className="gatepass-submit-btn">Submit</button>
            </form>
          </div>

          <div className="gatepass-status-panel">
            <h3>My Gate Pass Status</h3>
            {studentGatePasses.length === 0 ? (
              <p>No gate pass request submitted yet.</p>
            ) : (
              <div className="gatepass-status-list">
                {studentGatePasses.slice(0, 4).map((item) => (
                  <div key={item.id} className="gatepass-status-item">
                    <div className="status-header-row">
                      <span>{item.passType}</span>
                      <span className={item.decision === 'Approved' ? 'status-pill approved' : item.decision === 'Rejected' ? 'status-pill rejected' : 'status-pill pending'}>{item.status}</span>
                    </div>
                    <small>{item.outDate} • {item.reason}</small>
                  </div>
                ))}
              </div>
            )}
          </div>

          {activeViewRole !== 'Student' && (
            <div className="gatepass-review-panel">
              <h3>{activeViewRole} Review Queue</h3>
              <div className="gatepass-review-list">
                {reviewGatePasses.length === 0 ? (
                  <p>No gate passes to review.</p>
                ) : (
                  reviewGatePasses.slice(0, 6).map((item) => (
                    <div key={item.id} className="gatepass-review-item">
                      <div>
                        <strong>{item.studentName}</strong>
                        <small>{item.rollNumber} • {item.department}</small>
                        <p>{item.reason}</p>
                      </div>
                      <div className="review-actions">
                        <button type="button" className="approve-btn" onClick={() => handleGatePassDecision(item.id, 'Approved')}>Approve</button>
                        <button type="button" className="reject-btn" onClick={() => handleGatePassDecision(item.id, 'Rejected')}>Reject</button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      )
    }

    return (
      <div className="communication-panel">
        <div className="communication-header">
          <span className="communication-header-box" />
          <span>Communication</span>
        </div>

        <div className="communication-grid">
          {communicationActions.map((item) => (
            <button
              key={item.id}
              type="button"
              className={selectedCommunicationAction === item.id ? 'communication-card selected' : 'communication-card'}
              onClick={() => setSelectedCommunicationAction(item.id)}
            >
              <span className="communication-card-check">{selectedCommunicationAction === item.id ? '✓' : ''}</span>
              <span className="communication-card-icon">{item.icon}</span>
              <span className="communication-card-copy">
                <strong>{item.title}</strong>
                <small>{item.subtitle}</small>
              </span>
            </button>
          ))}
        </div>

        <div className="communication-detail-panel">
          <div className="communication-detail-header">
            <span className="communication-detail-badge">{selectedEntry.icon}</span>
            <h3>{selectedEntry.title}</h3>
          </div>
          <p>{selectedEntry.description}</p>
          <div className="communication-status-row">
            <span>Status</span>
            <strong>{selectedEntry.status}</strong>
          </div>
        </div>
      </div>
    )
  }

  const handleFeedbackSubmit = (event) => {
    event.preventDefault()

    const trimmedMessage = feedbackForm.message.trim()
    if (!trimmedMessage) {
      setFeedbackNotice('Please write a brief feedback message before sending it.')
      return
    }

    const teacher = teacherRoster.find((item) => item.id === feedbackForm.teacherId) ?? teacherRoster[0]
    const record = {
      id: Date.now(),
      studentName: studentData.personal?.fullName || studentData.name || 'Student',
      studentEmail: studentData.email,
      studentRoll: studentData.rollNumber,
      teacherId: teacher.id,
      teacherName: teacher.name,
      teacherSubject: teacher.subject,
      department: teacher.department,
      category: feedbackForm.category,
      rating: Number(feedbackForm.rating) || 5,
      message: trimmedMessage,
      createdAt: new Date().toISOString(),
    }

    const nextFeedbacks = [record, ...getStoredFeedbacks()]
    saveStoredFeedbacks(nextFeedbacks)
    setFeedbackForm({
      teacherId: teacherRoster[0].id,
      category: feedbackCategories[0],
      rating: 5,
      message: '',
    })
    setFeedbackNotice('Feedback sent successfully to the selected teacher.')
  }

  const renderFeedback = () => {
    const allFeedbacks = getStoredFeedbacks()
    const studentFeedbacks = allFeedbacks.filter((entry) => entry.studentEmail === studentData.email)
    const selectedTeacher = teacherRoster.find((teacher) => teacher.id === feedbackForm.teacherId) ?? teacherRoster[0]

    if (activeViewRole === 'Teacher') {
      const teacherFeedbacks = allFeedbacks.slice(0, 8)

      return (
        <div className="feedback-shell">
          <div className="feedback-summary-box">
            <div>
              <span className="feedback-summary-label">Student Interactions</span>
              <h3>{allFeedbacks.length}</h3>
            </div>
            <div>
              <span className="feedback-summary-label">Teachers Covered</span>
              <h3>{new Set(allFeedbacks.map((item) => item.teacherId)).size}</h3>
            </div>
            <div>
              <span className="feedback-summary-label">Recent Score</span>
              <h3>{allFeedbacks.length ? `${Math.round(allFeedbacks.reduce((sum, item) => sum + Number(item.rating || 0), 0) / allFeedbacks.length)}/5` : '0/5'}</h3>
            </div>
          </div>

          <div className="feedback-list-panel">
            <div className="panel-header-row compact-header">
              <h3>Feedback Received</h3>
            </div>
            {teacherFeedbacks.length === 0 ? (
              <p className="empty-feedback-state">No feedback has been submitted yet.</p>
            ) : (
              <div className="feedback-stack">
                {teacherFeedbacks.map((entry) => (
                  <article key={entry.id} className="feedback-card feedback-view-card">
                    <div className="feedback-card-top">
                      <div>
                        <strong>{entry.studentName}</strong>
                        <small>{entry.studentRoll} • {entry.department}</small>
                      </div>
                      <span className="feedback-score">{entry.rating}/5</span>
                    </div>
                    <div className="feedback-meta">
                      <span>{entry.teacherName}</span>
                      <span>{entry.category}</span>
                    </div>
                    <p>{entry.message}</p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      )
    }

    if (activeViewRole === 'Admin' || activeViewRole === 'Management') {
      const teacherReports = teacherRoster.map((teacher) => {
        const count = allFeedbacks.filter((entry) => entry.teacherId === teacher.id).length
        return { ...teacher, count }
      })

      return (
        <div className="feedback-shell">
          <div className="feedback-summary-box">
            <div>
              <span className="feedback-summary-label">Total Feedback</span>
              <h3>{allFeedbacks.length}</h3>
            </div>
            <div>
              <span className="feedback-summary-label">Student Activity</span>
              <h3>{new Set(allFeedbacks.map((item) => item.studentEmail)).size}</h3>
            </div>
            <div>
              <span className="feedback-summary-label">Top Teacher</span>
              <h3>{teacherReports.sort((a, b) => b.count - a.count)[0]?.name || 'N/A'}</h3>
            </div>
          </div>

          <div className="feedback-list-panel">
            <div className="panel-header-row compact-header">
              <h3>{activeViewRole} Interaction Tracking</h3>
            </div>
            <div className="feedback-stack">
              {teacherReports.map((teacher) => (
                <div key={teacher.id} className="teacher-feedback-summary">
                  <div>
                    <strong>{teacher.name}</strong>
                    <small>{teacher.subject}</small>
                  </div>
                  <span>{teacher.count} feedback</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )
    }

    return (
      <div className="feedback-shell">
        <form className="feedback-form-panel" onSubmit={handleFeedbackSubmit}>
          <div className="panel-header-row compact-header">
            <h3>Send Feedback</h3>
          </div>

          <div className="feedback-form-grid">
            <label className="feedback-field">
              <span>Teacher</span>
              <select
                value={feedbackForm.teacherId}
                onChange={(event) => setFeedbackForm((prev) => ({ ...prev, teacherId: event.target.value }))}
              >
                {teacherRoster.map((teacher) => (
                  <option key={teacher.id} value={teacher.id}>{teacher.name} • {teacher.subject}</option>
                ))}
              </select>
            </label>

            <label className="feedback-field">
              <span>Category</span>
              <select
                value={feedbackForm.category}
                onChange={(event) => setFeedbackForm((prev) => ({ ...prev, category: event.target.value }))}
              >
                {feedbackCategories.map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </label>

            <label className="feedback-field">
              <span>Rating</span>
              <input
                type="range"
                min="1"
                max="5"
                value={feedbackForm.rating}
                onChange={(event) => setFeedbackForm((prev) => ({ ...prev, rating: Number(event.target.value) }))}
              />
              <strong className="feedback-rating-value">{feedbackForm.rating}/5</strong>
            </label>
          </div>

          <label className="feedback-field feedback-message-field">
            <span>Brief feedback</span>
            <textarea
              rows="5"
              placeholder={`Share your feedback about ${selectedTeacher.name} on teaching quality, class delivery, or syllabus coverage.`}
              value={feedbackForm.message}
              onChange={(event) => setFeedbackForm((prev) => ({ ...prev, message: event.target.value }))}
            />
          </label>

          {feedbackNotice && <div className="feedback-notice">{feedbackNotice}</div>}

          <button type="submit" className="feedback-submit-btn">Send Feedback</button>
        </form>

        <div className="feedback-list-panel">
          <div className="panel-header-row compact-header">
            <h3>My Feedback History</h3>
          </div>
          {studentFeedbacks.length === 0 ? (
            <p className="empty-feedback-state">No feedback has been submitted yet.</p>
          ) : (
            <div className="feedback-stack">
              {studentFeedbacks.slice(0, 6).map((entry) => (
                <article key={entry.id} className="feedback-card">
                  <div className="feedback-card-top">
                    <div>
                      <strong>{entry.teacherName}</strong>
                      <small>{entry.teacherSubject}</small>
                    </div>
                    <span className="feedback-score">{entry.rating}/5</span>
                  </div>
                  <div className="feedback-meta">
                    <span>{entry.category}</span>
                    <span>{new Date(entry.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p>{entry.message}</p>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    )
  }

  const handleGrievanceSubmit = (event) => {
    event.preventDefault()

    const trimmedTitle = grievanceForm.title.trim()
    const trimmedDescription = grievanceForm.description.trim()
    const trimmedOutcome = grievanceForm.desiredOutcome.trim()

    if (!trimmedTitle || !trimmedDescription || !trimmedOutcome) {
      setGrievanceNotice('Please fill in the complaint title, issue details, and desired resolution before submitting.')
      return
    }

    const targetName = grievanceForm.targetType === 'Teacher'
      ? (teacherRoster.find((teacher) => teacher.id === grievanceForm.targetName)?.name ?? grievanceForm.targetName)
      : grievanceForm.targetName || (grievanceForm.targetType === 'Department' ? studentData.department || 'Department' : 'Institution')

    const record = {
      id: Date.now(),
      studentName: studentData.personal?.fullName || studentData.name || 'Student',
      studentEmail: studentData.email,
      studentRoll: studentData.rollNumber,
      studentDepartment: studentData.department,
      category: grievanceForm.category,
      targetType: grievanceForm.targetType,
      targetName,
      title: trimmedTitle,
      description: trimmedDescription,
      evidence: grievanceForm.evidence.trim(),
      desiredOutcome: trimmedOutcome,
      urgency: grievanceForm.urgency,
      status: 'Submitted',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      actions: [
        {
          actor: 'Student',
          action: 'Complaint submitted',
          timestamp: new Date().toISOString(),
        },
      ],
    }

    const nextGrievances = [record, ...getStoredGrievances()]
    saveStoredGrievances(nextGrievances)
    setGrievanceForm({
      category: grievanceCategories[0],
      targetType: 'Teacher',
      targetName: teacherRoster[0].name,
      title: '',
      description: '',
      evidence: '',
      desiredOutcome: '',
      urgency: 'Medium',
    })
    setGrievanceNotice('Complaint submitted successfully and routed to the relevant department for review.')
  }

  const renderGrievance = () => {
    const allGrievances = getStoredGrievances()
    const myGrievances = allGrievances.filter((entry) => entry.studentEmail === studentData.email)

    if (activeViewRole === 'Teacher') {
      const teacherGrievances = allGrievances.filter((entry) => entry.targetType === 'Teacher')
      return (
        <div className="grievance-shell">
          <div className="grievance-summary-box">
            <div>
              <span>Teacher Complaints</span>
              <strong>{teacherGrievances.length}</strong>
            </div>
            <div>
              <span>Pending Review</span>
              <strong>{teacherGrievances.filter((entry) => entry.status !== 'Resolved').length}</strong>
            </div>
            <div>
              <span>Resolved</span>
              <strong>{teacherGrievances.filter((entry) => entry.status === 'Resolved').length}</strong>
            </div>
          </div>

          <div className="grievance-list-panel">
            <h3>Teacher Case Queue</h3>
            {teacherGrievances.length === 0 ? (
              <p className="empty-grievance-state">No teacher-related grievances are pending.</p>
            ) : (
              <div className="grievance-stack">
                {teacherGrievances.map((entry) => (
                  <article key={entry.id} className="grievance-card">
                    <div className="grievance-card-header">
                      <div>
                        <strong>{entry.title}</strong>
                        <small>{entry.studentName} • {entry.studentRoll}</small>
                      </div>
                      <span className={`grievance-status ${entry.status.toLowerCase().replace(/\s+/g, '-')}`}>{entry.status}</span>
                    </div>

                    <p>{entry.description}</p>
                    <div className="grievance-meta">
                      <span>{entry.category}</span>
                      <span>{entry.urgency}</span>
                      <span>{entry.targetName}</span>
                    </div>

                    <div className="grievance-actions-row">
                      <button type="button" className="grievance-action review" onClick={() => resolveGrievance(entry.id, 'Under Review', 'Teacher Dashboard')}>Mark Under Review</button>
                      <button type="button" className="grievance-action resolve" onClick={() => resolveGrievance(entry.id, 'Resolved', 'Teacher Dashboard')}>Resolve</button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      )
    }

    if (activeViewRole === 'Admin' || activeViewRole === 'Management') {
      const routedGrievances = allGrievances
      return (
        <div className="grievance-shell">
          <div className="grievance-summary-box">
            <div>
              <span>Total Complaints</span>
              <strong>{routedGrievances.length}</strong>
            </div>
            <div>
              <span>Under Review</span>
              <strong>{routedGrievances.filter((entry) => entry.status === 'Under Review').length}</strong>
            </div>
            <div>
              <span>Resolved</span>
              <strong>{routedGrievances.filter((entry) => entry.status === 'Resolved').length}</strong>
            </div>
          </div>

          <div className="grievance-list-panel">
            <h3>{activeViewRole} Complaint Tracker</h3>
            {routedGrievances.length === 0 ? (
              <p className="empty-grievance-state">No complaint activity has been logged yet.</p>
            ) : (
              <div className="grievance-stack">
                {routedGrievances.map((entry) => (
                  <article key={entry.id} className="grievance-card">
                    <div className="grievance-card-header">
                      <div>
                        <strong>{entry.title}</strong>
                        <small>{entry.studentName} • {entry.studentRoll} • {entry.targetType}</small>
                      </div>
                      <span className={`grievance-status ${entry.status.toLowerCase().replace(/\s+/g, '-')}`}>{entry.status}</span>
                    </div>

                    <p>{entry.description}</p>
                    <div className="grievance-meta">
                      <span>{entry.category}</span>
                      <span>{entry.urgency}</span>
                      <span>{entry.targetName}</span>
                    </div>
                    <div className="grievance-activity-box">
                      {Array.isArray(entry.actions) && entry.actions.slice(0, 3).map((action, index) => (
                        <div key={`${action.actor}-${index}`} className="grievance-activity-item">
                          <span>{action.actor}</span>
                          <small>{action.action}</small>
                        </div>
                      ))}
                    </div>
                    <div className="grievance-actions-row">
                      <button type="button" className="grievance-action review" onClick={() => resolveGrievance(entry.id, 'Under Review', `${activeViewRole} Dashboard`)}>Under Review</button>
                      <button type="button" className="grievance-action resolve" onClick={() => resolveGrievance(entry.id, 'Resolved', `${activeViewRole} Dashboard`)}>Resolved</button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      )
    }

    return (
      <div className="grievance-shell">
        <form className="grievance-form-panel" onSubmit={handleGrievanceSubmit}>
          <h3>Grievance Form</h3>
          <p>Identify the exact issue so it can be routed to the correct authority immediately.</p>

          <div className="grievance-form-grid">
            <label className="grievance-field">
              <span>Complaint Title</span>
              <input
                type="text"
                placeholder="e.g. Faculty conduct during class"
                value={grievanceForm.title}
                onChange={(event) => setGrievanceForm((prev) => ({ ...prev, title: event.target.value }))}
              />
            </label>

            <label className="grievance-field">
              <span>Issue Category</span>
              <select
                value={grievanceForm.category}
                onChange={(event) => setGrievanceForm((prev) => ({ ...prev, category: event.target.value }))}
              >
                {grievanceCategories.map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </label>

            <label className="grievance-field">
              <span>Complaint Against</span>
              <select
                value={grievanceForm.targetType}
                onChange={(event) => setGrievanceForm((prev) => ({
                  ...prev,
                  targetType: event.target.value,
                  targetName: event.target.value === 'Teacher' ? teacherRoster[0].name : studentData.department || 'Department',
                }))}
              >
                {grievanceTargets.map((target) => (
                  <option key={target} value={target}>{target}</option>
                ))}
              </select>
            </label>

            <label className="grievance-field">
              <span>{grievanceForm.targetType === 'Teacher' ? 'Teacher Name' : 'Department / Office / Service'}</span>
              {grievanceForm.targetType === 'Teacher' ? (
                <select
                  value={grievanceForm.targetName}
                  onChange={(event) => setGrievanceForm((prev) => ({ ...prev, targetName: event.target.value }))}
                >
                  {teacherRoster.map((teacher) => (
                    <option key={teacher.id} value={teacher.name}>{teacher.name} • {teacher.subject}</option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  placeholder={grievanceForm.targetType === 'Department' ? 'Department name' : grievanceForm.targetType === 'Academic Office' ? 'Academic Office / Exam Cell' : 'Service / Office / Unit'}
                  value={grievanceForm.targetName}
                  onChange={(event) => setGrievanceForm((prev) => ({ ...prev, targetName: event.target.value }))}
                />
              )}
            </label>

            <label className="grievance-field">
              <span>Urgency</span>
              <select
                value={grievanceForm.urgency}
                onChange={(event) => setGrievanceForm((prev) => ({ ...prev, urgency: event.target.value }))}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </label>
          </div>

          <label className="grievance-field grievance-full-width">
            <span>Nature of complaint</span>
            <textarea
              rows="4"
              placeholder="Describe the issue clearly: what happened, when it happened, and who was involved."
              value={grievanceForm.description}
              onChange={(event) => setGrievanceForm((prev) => ({ ...prev, description: event.target.value }))}
            />
          </label>

          <label className="grievance-field grievance-full-width">
            <span>Supporting documentation / evidence</span>
            <textarea
              rows="3"
              placeholder="Add dates, screenshots, class timings, attendance records, mails, witness details, or other evidence."
              value={grievanceForm.evidence}
              onChange={(event) => setGrievanceForm((prev) => ({ ...prev, evidence: event.target.value }))}
            />
          </label>

          <label className="grievance-field grievance-full-width">
            <span>Desired resolution</span>
            <textarea
              rows="3"
              placeholder="State the remedy or outcome you are requesting to resolve the issue fairly and quickly."
              value={grievanceForm.desiredOutcome}
              onChange={(event) => setGrievanceForm((prev) => ({ ...prev, desiredOutcome: event.target.value }))}
            />
          </label>

          {grievanceNotice && <div className="grievance-notice">{grievanceNotice}</div>}

          <button type="submit" className="grievance-submit-btn">Submit Complaint</button>
        </form>

        <div className="grievance-list-panel">
          <h3>My Complaint History</h3>
          {myGrievances.length === 0 ? (
            <p className="empty-grievance-state">No grievance has been submitted yet.</p>
          ) : (
            <div className="grievance-stack">
              {myGrievances.map((entry) => (
                <article key={entry.id} className="grievance-card">
                  <div className="grievance-card-header">
                    <div>
                      <strong>{entry.title}</strong>
                      <small>{entry.targetType} • {entry.targetName}</small>
                    </div>
                    <span className={`grievance-status ${entry.status.toLowerCase().replace(/\s+/g, '-')}`}>{entry.status}</span>
                  </div>
                  <p>{entry.description}</p>
                  <div className="grievance-meta">
                    <span>{entry.category}</span>
                    <span>{entry.urgency}</span>
                    <span>{new Date(entry.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="grievance-activity-box">
                    {Array.isArray(entry.actions) && entry.actions.slice(0, 2).map((action, index) => (
                      <div key={`${action.actor}-${index}`} className="grievance-activity-item">
                        <span>{action.actor}</span>
                        <small>{action.action}</small>
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    )
  }

  const renderTeacherAssignment = () => <TeacherAssignmentTab student={studentData} />
  const renderChangePassword = () => <ChangePasswordTab student={studentData} />

  const activeContent = {
    Home: renderHomeTimeline,
    'My Info': renderProfile,
    Communication: renderCommunication,
    Performance: renderAnalytics,
    'Teacher Assignment': renderTeacherAssignment,
    Feedback: renderFeedback,
    'Grievance Form': renderGrievance,
    'Change Password': renderChangePassword,
  }[activeTab]

  return (
    <div className="student-shell">
      <header className="student-header">
        <div className="student-header-left">
          <button type="button" className="back-button" onClick={onBack}>
            <Icon name="back" className="back-icon" />
            <span>Back</span>
          </button>

          <div className="student-title-wrap">
            <div className="student-mini-icon"><Icon name="student" className="student-mini-svg" /></div>
            <div>
              <h1>Student Portal</h1>
              <p>{studentData.name}</p>
            </div>
          </div>
        </div>

        <div className="student-header-right">
          <div className="role-switcher" aria-label="Dashboard role switcher">
            {roleOptions.map((role) => (
              <button
                key={role}
                type="button"
                className={activeViewRole === role ? 'role-switch active' : 'role-switch'}
                onClick={() => setActiveViewRole(role)}
              >
                {role}
              </button>
            ))}
          </div>
          <div className="student-id">{studentData.rollNumber}</div>
          <div className="student-dept">{studentData.department}</div>
          <div className="student-profile-menu-wrap">
            <button type="button" className="student-header-profile" onClick={() => setStudentProfileMenuOpen((isOpen) => !isOpen)}>
              {profileImage ? (
                <img src={profileImage} alt={profileName} className="student-header-avatar" />
              ) : (
                <span className="student-header-avatar">{profileInitials}</span>
              )}
              <span className="student-header-profile-name">{profileName}</span>
            </button>

            {studentProfileMenuOpen ? (
              <StudentProfileActions
                studentName={profileName}
                profileImage={profileImage}
                initials={profileInitials}
                onSettings={() => {
                  setStudentProfileMenuOpen(false)
                  setStudentProfileEditorOpen(true)
                }}
                onLogout={() => {
                  setStudentProfileMenuOpen(false)
                  onBack()
                }}
                onClose={() => setStudentProfileMenuOpen(false)}
              />
            ) : null}
          </div>
          <button type="button" className="header-arrow">↗</button>
        </div>
      </header>

      {studentProfileEditorOpen ? (
        <StudentProfileSettingsModal
          currentName={profileName}
          currentImage={profileImage}
          onClose={() => setStudentProfileEditorOpen(false)}
          onSave={handleProfileUpdate}
        />
      ) : null}

      <nav className="top-nav" aria-label="Student navigation">
        {navItems.map((item) => (
          <button
            key={item}
            type="button"
            className={activeTab === item ? 'nav-item active' : 'nav-item'}
            onClick={() => setActiveTab(item)}
          >
            {item}
          </button>
        ))}
      </nav>

      {activeContent && <main className="student-main">{activeContent()}</main>}
    </div>
  )
}

export default StudentDashboard
