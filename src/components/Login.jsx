import { useMemo, useState } from 'react'
import TeacherRegistrationWizard from './teachers/TeacherRegistrationWizard'
import { authenticateTeacher } from './teachers/teacherStore'
import { loginAdminAccount, requestAdminAccount } from './admin/adminApi'
import { bootstrapSuperAdmin, loginManagementAccount } from './management/managementApi'
import { registerStudentAccount, loginStudentAccount, updateStudentProfile } from './students/studentApi'
import './login.css'

const roles = [
  {
    id: 'student',
    label: 'STUDENTS',
    title: 'Student Portal',
    subtitle: 'Access your attendance dashboard',
    description: 'Mark attendance via QR scan, view records, and track your attendance percentage across all subjects.',
    color: '#4b5bf5',
    glow: 'rgba(85, 92, 255, 0.18)',
    icon: 'student',
    demo: 'Demo: Enter any email and password to login',
    loginPlaceholder: 'student@college.edu',
  },
  {
    id: 'faculty',
    label: 'FACULTY',
    title: 'Teacher Portal',
    subtitle: 'Manage attendance and view analytics',
    description: 'Create sessions, generate time-limited QR codes, and monitor class attendance in real time.',
    color: '#19a46d',
    glow: 'rgba(17, 164, 115, 0.16)',
    icon: 'faculty',
    demo: 'Demo: Enter any email and password to login',
    loginPlaceholder: 'teacher@college.edu',
  },
  {
    id: 'admin',
    label: 'ADMINISTRATORS',
    title: 'Admin Portal',
    subtitle: 'System Administrator Access',
    description: 'Manage departments, courses, and users. Access system-wide attendance analytics and reports.',
    color: '#b84af4',
    glow: 'rgba(180, 74, 255, 0.18)',
    icon: 'admin',
    demo: 'Sign in with an approved administrator account.',
    loginPlaceholder: 'admin@institution.edu',
  },
  {
    id: 'management',
    label: 'SUPER ADMIN',
    title: 'Super Admin Portal',
    subtitle: 'Institution System Authority',
    description: 'Authenticate as Super Admin to review and approve administrator access requests.',
    color: '#f0344d',
    glow: 'rgba(255, 82, 100, 0.16)',
    icon: 'management',
    demo: 'The first signup creates the institution Super Admin account.',
    loginPlaceholder: 'superadmin@institution.edu',
  },
]

const features = [
  {
    title: 'QR Code Attendance',
    text: 'Secure, time-limited QR codes prevent proxy attendance and manual errors.',
    icon: 'qr',
    tone: 'purple',
  },
  {
    title: 'Real-time Analytics',
    text: 'Subject-wise and weekly attendance charts with drill-down hover tooltips.',
    icon: 'chart',
    tone: 'blue',
  },
  {
    title: 'Time Efficient',
    text: 'Mark an entire class in under 30 seconds — no more roll calls.',
    icon: 'clock',
    tone: 'amber',
  },
  {
    title: 'Multi-role Access',
    text: 'Separate dashboards for Students, Teachers, Admins, and Management.',
    icon: 'group',
    tone: 'green',
  },
]

const reasons = [
  'Eliminates proxy attendance and manual roll-call errors',
  'Early at-risk student identification through analytics',
  'Supports both in-person and online class attendance',
  'Cloud-based with secure JWT-authenticated access',
  'Mobile-responsive — works on any device or browser',
  'Transparent reporting for all institutional levels',
]

const defaultForm = {
  fullName: '',
  email: '',
  password: '',
  confirmPassword: '',
  rollNumber: '',
  department: '',
  dob: '',
  permanentAddress: '',
  temporaryAddress: '',
  fatherName: '',
  motherName: '',
  country: 'India',
  mentor: '',
  headOfDepartment: '',
  gender: '',
  nationality: '',
  category: 'GENERAL',
  mobile: '',
  placeOfBirth: '',
  domicile: '',
  employeeId: '',
  officialEmail: '',
  designation: '',
  staffId: '',
  remember: false,
}

const defaultProfileOverview = {
  personal: {
    fullName: '',
    email: '',
    phone: '',
    dob: '',
    gender: '',
    bloodGroup: '',
    aadhar: '',
    nationality: '',
    category: '',
    religion: '',
    domicile: '',
    permanentAddress: '',
    temporaryAddress: '',
    placeOfBirth: '',
    homeState: '',
    motherTongue: '',
  },
  parents: {
    fatherName: '',
    fatherOccupation: '',
    fatherPhone: '',
    fatherEmail: '',
    motherName: '',
    motherOccupation: '',
    motherPhone: '',
    motherEmail: '',
    guardianName: '',
    guardianRelation: '',
    guardianPhone: '',
    annualIncome: '',
  },
  medical: {
    bloodGroup: '',
    allergies: '',
    chronicCondition: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    hospitalizationHistory: '',
    disabilityStatus: '',
    doctorName: '',
    doctorPhone: '',
    insuranceProvider: '',
    insurancePolicy: '',
  },
  transport: {
    hostelType: '',
    hosteler: 'No',
    hostelName: '',
    roomNumber: '',
    transportMode: '',
    busRoute: '',
    pickupPoint: '',
    collegeTransport: 'No',
    ownVehicle: 'No',
  },
}

function Icon({ name, className = '' }) {
  const commonProps = {
    viewBox: '0 0 64 64',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '2.8',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': 'true',
    className,
  }

  switch (name) {
    case 'student':
      return (
        <svg {...commonProps}>
          <path d="M12 25.5 32 16l20 9.5L32 35 12 25.5Z" />
          <path d="M20 29.5v10.5c0 2.2 5.4 5 12 5s12-2.8 12-5V29.5" />
          <path d="M52 26.5v12.7" />
        </svg>
      )
    case 'faculty':
      return (
        <svg {...commonProps}>
          <path d="M12 18.5h18.5v26H12z" />
          <path d="M30.5 18.5H52v26H30.5z" />
          <path d="M18 14.5v-3.5M24 14.5v-3.5M36 14.5v-3.5M42 14.5v-3.5" />
          <path d="M18 30.5h11M18 36h11M36 30.5h10M36 36h10" />
        </svg>
      )
    case 'admin':
      return (
        <svg {...commonProps}>
          <path d="M32 10 49 16v14.5c0 10.5-6.4 17.5-17 23-10.6-5.5-17-12.5-17-23V16l17-6Z" />
          <path d="M23 31.5l6 6 12-14" />
        </svg>
      )
    case 'management':
      return (
        <svg {...commonProps}>
          <path d="M13 47V24.5h38V47" />
          <path d="M21 24.5V18h22v6.5" />
          <path d="M28 31.5h8M24 37.5h16" />
          <path d="M16 47h32" />
        </svg>
      )
    case 'qr':
      return (
        <svg {...commonProps}>
          <path d="M15 15h9v9h-9zm-3 0h3m0 0v3m0 0h3m0 0v3m0 0h-3m0 0v3m0 0h3m0 0v3m0 0h-3m0 0v3m0 0h3m0 0v3m0 0h-3m0 0v3m0 0h-3m0 0v3m0 0h-3m0 0v3m0 0h-3m0 0v3" />
          <path d="M40 15h9v9h-9zm0 22h9v9h-9zm-25 0h9v9h-9z" />
          <path d="M25 15h10v9h-10zm0 17h10v9h-10zm10 0h9v9h-9zm9-9h-9v-9m0 0h9" />
        </svg>
      )
    case 'chart':
      return (
        <svg {...commonProps}>
          <path d="M16 46V24M32 46V14M48 46V18" />
          <path d="M10 46h44" />
          <path d="M16 24l8-7 8 7 8-12 8 8" />
        </svg>
      )
    case 'clock':
      return (
        <svg {...commonProps}>
          <circle cx="32" cy="32" r="18" />
          <path d="M32 21v12l8 5" />
        </svg>
      )
    case 'group':
      return (
        <svg {...commonProps}>
          <path d="M27 41a9 9 0 1 1 18 0" />
          <path d="M19 32a7 7 0 1 1 14 0" />
          <path d="M14 41a8 8 0 0 1 10-7.5" />
          <path d="M40 41a8 8 0 0 0-7-7.5" />
        </svg>
      )
    case 'mail':
      return (
        <svg {...commonProps}>
          <rect x="12" y="18" width="40" height="28" rx="3" />
          <path d="m17 22 15 12 15-12" />
        </svg>
      )
    case 'lock':
      return (
        <svg {...commonProps}>
          <rect x="16" y="28" width="32" height="22" rx="3" />
          <path d="M22 28v-6a10 10 0 0 1 20 0v6" />
        </svg>
      )
    case 'user':
      return (
        <svg {...commonProps}>
          <path d="M32 32a9 9 0 1 0-9-9 9 9 0 0 0 9 9Z" />
          <path d="M18 48c2.5-6.6 8.1-10 14-10s11.5 3.4 14 10" />
        </svg>
      )
    case 'eye':
      return (
        <svg {...commonProps}>
          <path d="M2 32s9-15 30-15 30 15 30 15-9 15-30 15S2 32 2 32Z" />
          <circle cx="32" cy="32" r="8" />
        </svg>
      )
    default:
      return null
  }
}

function Field({ label, type = 'text', value, onChange, placeholder, icon, rightSlot }) {
  return (
    <label className="field-block">
      <span>{label}</span>
      <div className="text-field">
        {icon && <Icon name={icon} className="field-icon" />}
        <input type={type} value={value} onChange={onChange} placeholder={placeholder} />
        {rightSlot}
      </div>
    </label>
  )
}

function DualFieldRow({ left, right }) {
  return <div className="two-col-fields">{left}{right}</div>
}

function Login({ onStudentAuthenticated, onTeacherAuthenticated, onAdminAuthenticated, onManagementAuthenticated }) {
  const [selectedRole, setSelectedRole] = useState(null)
  const [authMode, setAuthMode] = useState('login')
  const [form, setForm] = useState(defaultForm)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [profileSetupOpen, setProfileSetupOpen] = useState(false)
  const [profileSetupData, setProfileSetupData] = useState(defaultProfileOverview)
  const [teacherNotice, setTeacherNotice] = useState('')

  const selectedRoleData = useMemo(
    () => roles.find((role) => role.id === selectedRole) ?? null,
    [selectedRole],
  )

  const updateForm = (field) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const openRole = (roleId) => {
    setSelectedRole(roleId)
    setAuthMode('login')
    setTeacherNotice('')
    setForm({ ...defaultForm, email: '', password: '', confirmPassword: '' })
  }

  const closeRole = () => setSelectedRole(null)

  const rememberStudentProfile = (profile) => {
    if (!profile?.email) return

    try {
      localStorage.setItem('attendify_last_student', JSON.stringify(profile))
    } catch {
      // localStorage can be unavailable in some browsers, so the login flow still continues without persistence.
    }
  }

  const buildStudentProfile = (source = form) => ({
    name: source.fullName || source.name || 'Student',
    email: source.email || '',
    username: (source.email || '').split('@')[0] || '',
    loginIdentifier: source.email || '',
    rollNumber: source.rollNumber || '',
    department: source.department || '',
    semester: source.semester || 'Semester 6',
    dob: source.dob || '',
    permanentAddress: source.permanentAddress || '',
    temporaryAddress: source.temporaryAddress || '',
    fatherName: source.fatherName || '',
    motherName: source.motherName || '',
    country: source.country || 'India',
    mentor: source.mentor || '',
    headOfDepartment: source.headOfDepartment || '',
    gender: source.gender || '',
    nationality: source.nationality || '',
    category: source.category || 'GENERAL',
    mobile: source.mobile || '',
    placeOfBirth: source.placeOfBirth || '',
    domicile: source.domicile || '',
    password: source.password || '',
  })

  const handleProfileSetupSave = async () => {
    const preparedProfile = {
      ...buildStudentProfile(form),
      ...profileSetupData,
      name: profileSetupData.personal?.fullName || form.fullName || 'Student',
      email: form.email || profileSetupData.personal?.email || '',
      password: form.password || '',
      profileCompleted: true,
      personal: {
        ...(defaultProfileOverview.personal || {}),
        ...(profileSetupData.personal || {}),
        fullName: profileSetupData.personal?.fullName || form.fullName || '',
        email: form.email || profileSetupData.personal?.email || '',
        phone: profileSetupData.personal?.phone || form.mobile || '',
        dob: profileSetupData.personal?.dob || form.dob || '',
        gender: profileSetupData.personal?.gender || form.gender || '',
        category: profileSetupData.personal?.category || form.category || '',
        nationality: profileSetupData.personal?.nationality || form.nationality || '',
        permanentAddress: profileSetupData.personal?.permanentAddress || form.permanentAddress || '',
        temporaryAddress: profileSetupData.personal?.temporaryAddress || form.temporaryAddress || '',
      },
      parents: {
        ...(defaultProfileOverview.parents || {}),
        ...(profileSetupData.parents || {}),
        fatherName: profileSetupData.parents?.fatherName || form.fatherName || '',
        motherName: profileSetupData.parents?.motherName || form.motherName || '',
      },
      medical: {
        ...(defaultProfileOverview.medical || {}),
        ...(profileSetupData.medical || {}),
      },
      transport: {
        ...(defaultProfileOverview.transport || {}),
        ...(profileSetupData.transport || {}),
      },
    }

    try {
      const savedStudent = await updateStudentProfile(preparedProfile)
      rememberStudentProfile(savedStudent)
      setProfileSetupOpen(false)
      setSelectedRole(null)
      setForm({ ...defaultForm, email: '', password: '', confirmPassword: '' })

      if (typeof onStudentAuthenticated === 'function') {
        onStudentAuthenticated(savedStudent)
      }
    } catch (error) {
      window.alert(error.message || 'Unable to save your student profile right now.')
    }
  }

  const handleStudentSubmit = async () => {
    if (selectedRoleData?.id !== 'student') return

    if (authMode === 'login') {
      try {
        const student = await loginStudentAccount({
          email: form.email,
          password: form.password,
        })

        if (form.remember) {
          rememberStudentProfile(student)
        }

        if (typeof onStudentAuthenticated === 'function') {
          onStudentAuthenticated(student)
        }
      } catch (error) {
        window.alert(error.message || 'No student account found with these login details.')
      }
      return
    }

    const profile = buildStudentProfile(form)

    if (!profile.email || !profile.password || !form.confirmPassword) {
      window.alert('Please fill in the email and password to create your account.')
      return
    }

    if (form.password !== form.confirmPassword) {
      window.alert('Password and confirm password do not match.')
      return
    }

    try {
      const registeredStudent = await registerStudentAccount({
        ...profile,
        password: form.password,
        fullName: form.fullName,
        name: form.fullName,
        studentId: profile.rollNumber || '',
        role: 'student',
      })

      rememberStudentProfile(registeredStudent)

      const overview = {
        personal: {
          ...defaultProfileOverview.personal,
          fullName: form.fullName,
          email: form.email,
          phone: form.mobile,
          dob: form.dob,
          gender: form.gender,
          nationality: form.nationality,
          category: form.category,
          permanentAddress: form.permanentAddress,
          temporaryAddress: form.temporaryAddress,
        },
        parents: {
          ...defaultProfileOverview.parents,
          fatherName: form.fatherName,
          motherName: form.motherName,
        },
        medical: { ...defaultProfileOverview.medical },
        transport: { ...defaultProfileOverview.transport },
      }

      setProfileSetupData(overview)
      setProfileSetupOpen(true)
    } catch (error) {
      window.alert(error.message || 'Unable to create your student account right now.')
    }
  }

  const handleTeacherSubmit = async () => {
    setTeacherNotice('')

    try {
      const teacher = await authenticateTeacher(form.email, form.password)
      if (!teacher) {
        setTeacherNotice('No teacher account matches that email and password.')
        return
      }

      onTeacherAuthenticated?.(teacher)
    } catch (error) {
      setTeacherNotice(error.message || 'Unable to sign in right now. Please try again.')
    }
  }

  const handleAdminSubmit = async () => {
    const email = String(form.email || '').trim().toLowerCase()
    const password = String(form.password || '')

    if (!email || !password) {
      window.alert('Please enter the admin email and password.')
      return
    }

    try {
      const result = await loginAdminAccount({ email, password })
      onAdminAuthenticated?.(result.admin)
    } catch (error) {
      window.alert(error.message || 'No approved admin account matches these credentials.')
    }
  }

  const handleManagementSubmit = async () => {
    const isFirstSignup = authMode === 'signup'
    const email = String(isFirstSignup ? form.officialEmail : form.email || '').trim().toLowerCase()
    const password = String(form.password || '')

    if (!email || !password) {
      window.alert(isFirstSignup ? 'Please enter your official email and password.' : 'Please enter the Super Admin email and password.')
      return
    }

    if (isFirstSignup && password !== form.confirmPassword) {
      window.alert('Password and confirmation do not match.')
      return
    }

    try {
      const result = isFirstSignup
        ? await bootstrapSuperAdmin({
            fullName: form.fullName,
            email,
            designation: form.designation,
            employeeId: form.employeeId,
            institution: form.department,
            password,
          })
        : await loginManagementAccount({ email, password })
      onManagementAuthenticated?.(result.management)
    } catch (error) {
      window.alert(error.message || 'Unable to sign in to the Super Admin portal.')
    }
  }

  const handleAdminRequest = async () => {
    const email = String(form.officialEmail || '').trim().toLowerCase()
    const password = String(form.password || '')
    const fullName = String(form.fullName || 'Administrator').trim()

    if (!email || !password || !fullName) {
      window.alert('Please complete the admin name, email, and password fields.')
      return
    }

    try {
      const result = await requestAdminAccount({
        fullName,
        email,
        department: form.department || 'Administration',
        password,
      })

      window.alert(result.message || 'Admin account request submitted. It requires approval before access is granted.')
    } catch (error) {
      window.alert(error.message || 'Unable to submit the admin account request.')
    }
  }

  const renderLoginForm = () => (
    <>
      <Field
        label="Email Address / Username"
        type="text"
        value={form.email}
        onChange={updateForm('email')}
        placeholder={selectedRoleData?.loginPlaceholder ?? 'student@college.edu'}
        icon="mail"
      />

      <Field
        label="Password"
        type={showPassword ? 'text' : 'password'}
        value={form.password}
        onChange={updateForm('password')}
        placeholder="Enter your password"
        icon="lock"
        rightSlot={
          <button type="button" className="password-toggle" onClick={() => setShowPassword((prev) => !prev)} aria-label="Toggle password visibility">
            <Icon name="eye" className="eye-icon" />
          </button>
        }
      />

      <div className="auth-meta-row">
        <label className="checkbox-line">
          <input type="checkbox" checked={form.remember} onChange={updateForm('remember')} />
          <span>Remember me</span>
        </label>
        <button type="button" className="inline-link">
          Forgot password?
        </button>
      </div>

      <button
        type="button"
        className="primary-action"
        style={{ '--role-color': selectedRoleData?.color ?? '#4b5bf5' }}
        onClick={() => {
          if (selectedRoleData?.id === 'student') {
            handleStudentSubmit()
          } else if (selectedRoleData?.id === 'faculty') {
            handleTeacherSubmit()
          } else if (selectedRoleData?.id === 'admin') {
            handleAdminSubmit()
          } else if (selectedRoleData?.id === 'management') {
            handleManagementSubmit()
          }
        }}
      >
        Login
      </button>
      {selectedRoleData?.id === 'faculty' && teacherNotice ? (
        <div className="teacher-auth-notice" role="alert">{teacherNotice}</div>
      ) : null}
    </>
  )

  const renderSignupForm = () => {
    if (selectedRoleData?.id === 'student') {
      return (
        <>
          <Field label="Full Name" value={form.fullName} onChange={updateForm('fullName')} placeholder="John Doe" icon="user" />
          <Field label="Email Address" type="email" value={form.email} onChange={updateForm('email')} placeholder="student@college.edu" icon="mail" />
          <DualFieldRow
            left={<Field label="Roll Number" value={form.rollNumber} onChange={updateForm('rollNumber')} placeholder="CS2021001" />}
            right={<Field label="Department" value={form.department} onChange={updateForm('department')} placeholder="Computer Science" icon="mail" />}
          />
          <DualFieldRow
            left={<Field label="Date of Birth" value={form.dob} onChange={updateForm('dob')} placeholder="30-12-2003" />}
            right={<Field label="Gender" value={form.gender} onChange={updateForm('gender')} placeholder="Female" />}
          />
          <Field label="Permanent Address" value={form.permanentAddress} onChange={updateForm('permanentAddress')} placeholder="12 Green Park, Jaipur, Rajasthan" />
          <Field label="Temporary Address" value={form.temporaryAddress} onChange={updateForm('temporaryAddress')} placeholder="Room 204, Hostel B, Campus Residency" />
          <DualFieldRow
            left={<Field label="Father's Name" value={form.fatherName} onChange={updateForm('fatherName')} placeholder="Rajesh Sharma" />}
            right={<Field label="Mother's Name" value={form.motherName} onChange={updateForm('motherName')} placeholder="Meena Sharma" />}
          />
          <DualFieldRow
            left={<Field label="Country" value={form.country} onChange={updateForm('country')} placeholder="India" />}
            right={<Field label="Nationality" value={form.nationality} onChange={updateForm('nationality')} placeholder="India" />}
          />
          <DualFieldRow
            left={<Field label="Mentor" value={form.mentor} onChange={updateForm('mentor')} placeholder="Dr. Raman Kumar" />}
            right={<Field label="Head of Department" value={form.headOfDepartment} onChange={updateForm('headOfDepartment')} placeholder="Dr. R. D. Singh" />}
          />
          <DualFieldRow
            left={<Field label="Mobile No." value={form.mobile} onChange={updateForm('mobile')} placeholder="7876332762" />}
            right={<Field label="Category" value={form.category} onChange={updateForm('category')} placeholder="GENERAL" />}
          />
          <DualFieldRow
            left={<Field label="Place of Birth" value={form.placeOfBirth} onChange={updateForm('placeOfBirth')} placeholder="---" />}
            right={<Field label="Domicile" value={form.domicile} onChange={updateForm('domicile')} placeholder="Nepal" />}
          />
          <Field
            label="Password"
            type={showPassword ? 'text' : 'password'}
            value={form.password}
            onChange={updateForm('password')}
            placeholder="Create a password"
            icon="lock"
            rightSlot={
              <button type="button" className="password-toggle" onClick={() => setShowPassword((prev) => !prev)} aria-label="Toggle password visibility">
                <Icon name="eye" className="eye-icon" />
              </button>
            }
          />
          <Field
            label="Confirm Password"
            type={showConfirmPassword ? 'text' : 'password'}
            value={form.confirmPassword}
            onChange={updateForm('confirmPassword')}
            placeholder="Confirm your password"
            icon="lock"
            rightSlot={
              <button type="button" className="password-toggle" onClick={() => setShowConfirmPassword((prev) => !prev)} aria-label="Toggle password visibility">
                <Icon name="eye" className="eye-icon" />
              </button>
            }
          />

          <button
            type="button"
            className="primary-action"
            style={{ '--role-color': selectedRoleData?.color ?? '#4b5bf5' }}
            onClick={handleStudentSubmit}
          >
            Create Account
          </button>
        </>
      )
    }

    if (selectedRoleData?.id === 'faculty') {
      return (
        <TeacherRegistrationWizard
          onCancel={() => {
            setTeacherNotice('')
            setAuthMode('login')
          }}
          onAccountCreated={({ email }) => {
            setForm((current) => ({ ...current, email, password: '', confirmPassword: '' }))
            setAuthMode('login')
            setTeacherNotice('Account created. Sign in using your email and password.')
          }}
        />
      )
    }

    if (selectedRoleData?.id === 'admin') {
      return (
        <>
          <div className="notice-box">Note: New admin accounts require approval from a Super Admin before access is granted.</div>
          <Field label="Full Name" value={form.fullName} onChange={updateForm('fullName')} placeholder="John Smith" icon="user" />
          <Field label="Official Email" type="email" value={form.officialEmail} onChange={updateForm('officialEmail')} placeholder="admin@institution.edu" icon="mail" />
          <DualFieldRow
            left={<Field label="Staff ID" value={form.staffId} onChange={updateForm('staffId')} placeholder="ADM001" />}
            right={<Field label="Department" value={form.department} onChange={updateForm('department')} placeholder="IT / Admin" icon="mail" />}
          />
          <Field
            label="Password"
            type={showPassword ? 'text' : 'password'}
            value={form.password}
            onChange={updateForm('password')}
            placeholder="Create a strong password"
            icon="lock"
            rightSlot={
              <button type="button" className="password-toggle" onClick={() => setShowPassword((prev) => !prev)} aria-label="Toggle password visibility">
                <Icon name="eye" className="eye-icon" />
              </button>
            }
          />
          <Field
            label="Confirm Password"
            type={showConfirmPassword ? 'text' : 'password'}
            value={form.confirmPassword}
            onChange={updateForm('confirmPassword')}
            placeholder="Confirm your password"
            icon="lock"
            rightSlot={
              <button type="button" className="password-toggle" onClick={() => setShowConfirmPassword((prev) => !prev)} aria-label="Toggle password visibility">
                <Icon name="eye" className="eye-icon" />
              </button>
            }
          />
          <button type="button" className="primary-action" style={{ '--role-color': selectedRoleData?.color ?? '#b84af4' }} onClick={handleAdminRequest}>
            Request Admin Account
          </button>
        </>
      )
    }

    return (
      <>
        <Field label="Full Name" value={form.fullName} onChange={updateForm('fullName')} placeholder="Dr. Jane Doe" icon="user" />
        <Field label="Designation" value={form.designation} onChange={updateForm('designation')} placeholder="Select your designation..." icon="mail" />
        <Field label="Official Email" type="email" value={form.officialEmail} onChange={updateForm('officialEmail')} placeholder="hod@institution.edu" icon="mail" />
        <DualFieldRow
          left={<Field label="Employee ID" value={form.employeeId} onChange={updateForm('employeeId')} placeholder="EMP001" />}
          right={<Field label="Institution" value={form.department} onChange={updateForm('department')} placeholder="College / University" icon="mail" />}
        />
        <Field
          label="Password"
          type={showPassword ? 'text' : 'password'}
          value={form.password}
          onChange={updateForm('password')}
          placeholder="Create a strong password"
          icon="lock"
          rightSlot={
            <button type="button" className="password-toggle" onClick={() => setShowPassword((prev) => !prev)} aria-label="Toggle password visibility">
              <Icon name="eye" className="eye-icon" />
            </button>
          }
        />
        <Field
          label="Confirm Password"
          type={showConfirmPassword ? 'text' : 'password'}
          value={form.confirmPassword}
          onChange={updateForm('confirmPassword')}
          placeholder="Confirm your password"
          icon="lock"
          rightSlot={
            <button type="button" className="password-toggle" onClick={() => setShowConfirmPassword((prev) => !prev)} aria-label="Toggle password visibility">
              <Icon name="eye" className="eye-icon" />
            </button>
          }
        />
        <button type="button" className="primary-action" style={{ '--role-color': selectedRoleData?.color ?? '#f0344d' }} onClick={handleManagementSubmit}>
          Enter Management Portal
        </button>
      </>
    )
  }

  const updateProfileSetup = (section, field) => (event) => {
    const value = event.target.value
    setProfileSetupData((prev) => ({
      ...prev,
      [section]: {
        ...(prev[section] || {}),
        [field]: value,
      },
    }))
  }

  const renderProfileSetupModal = () => (
    <div className="auth-overlay" onClick={() => setProfileSetupOpen(false)}>
      <div className="auth-card profile-setup-card" onClick={(event) => event.stopPropagation()}>
        <div className="auth-logo" style={{ '--role-color': '#4b5bf5' }}>
          <Icon name="user" className="auth-logo-icon" />
        </div>

        <h3>Complete the details overview first then you can enter to room</h3>
        <p className="auth-subtitle">Add your full academic and personal background before entering the student room.</p>

        <div className="auth-tabs">
          <button type="button" className="active">Personal</button>
          <button type="button" className="">Parents</button>
          <button type="button" className="">Medical</button>
          <button type="button" className="">Transport</button>
        </div>

        <div className="auth-form profile-setup-form">
          <div className="two-col-fields">
            <Field label="Full Name" value={profileSetupData.personal?.fullName || form.fullName} onChange={updateProfileSetup('personal', 'fullName')} placeholder="Shruti Sah" />
            <Field label="Phone Number" value={profileSetupData.personal?.phone || form.mobile} onChange={updateProfileSetup('personal', 'phone')} placeholder="9876543210" />
          </div>
          <div className="two-col-fields">
            <Field label="Date of Birth" value={profileSetupData.personal?.dob || form.dob} onChange={updateProfileSetup('personal', 'dob')} placeholder="12-03-2004" />
            <Field label="Gender" value={profileSetupData.personal?.gender || form.gender} onChange={updateProfileSetup('personal', 'gender')} placeholder="Female" />
          </div>
          <Field label="Permanent Address" value={profileSetupData.personal?.permanentAddress || form.permanentAddress} onChange={updateProfileSetup('personal', 'permanentAddress')} placeholder="Enter full permanent address" />
          <Field label="Temporary Address" value={profileSetupData.personal?.temporaryAddress || form.temporaryAddress} onChange={updateProfileSetup('personal', 'temporaryAddress')} placeholder="Enter current temporary address" />
          <div className="two-col-fields">
            <Field label="Nationality" value={profileSetupData.personal?.nationality || form.nationality} onChange={updateProfileSetup('personal', 'nationality')} placeholder="Indian" />
            <Field label="Category" value={profileSetupData.personal?.category || form.category} onChange={updateProfileSetup('personal', 'category')} placeholder="GENERAL" />
          </div>
          <div className="two-col-fields">
            <Field label="Blood Group" value={profileSetupData.personal?.bloodGroup || profileSetupData.medical?.bloodGroup || ''} onChange={updateProfileSetup('personal', 'bloodGroup')} placeholder="O+" />
            <Field label="Domicile" value={profileSetupData.personal?.domicile || form.domicile} onChange={updateProfileSetup('personal', 'domicile')} placeholder="State / City" />
          </div>

          <div className="two-col-fields">
            <Field label="Father's Name" value={profileSetupData.parents?.fatherName || form.fatherName} onChange={updateProfileSetup('parents', 'fatherName')} placeholder="Father name" />
            <Field label="Mother's Name" value={profileSetupData.parents?.motherName || form.motherName} onChange={updateProfileSetup('parents', 'motherName')} placeholder="Mother name" />
          </div>
          <div className="two-col-fields">
            <Field label="Father Occupation" value={profileSetupData.parents?.fatherOccupation} onChange={updateProfileSetup('parents', 'fatherOccupation')} placeholder="Service / Business" />
            <Field label="Mother Occupation" value={profileSetupData.parents?.motherOccupation} onChange={updateProfileSetup('parents', 'motherOccupation')} placeholder="Teacher / Homemaker" />
          </div>
          <div className="two-col-fields">
            <Field label="Father Phone" value={profileSetupData.parents?.fatherPhone} onChange={updateProfileSetup('parents', 'fatherPhone')} placeholder="9876543210" />
            <Field label="Mother Phone" value={profileSetupData.parents?.motherPhone} onChange={updateProfileSetup('parents', 'motherPhone')} placeholder="9876543210" />
          </div>
          <div className="two-col-fields">
            <Field label="Guardian Name" value={profileSetupData.parents?.guardianName} onChange={updateProfileSetup('parents', 'guardianName')} placeholder="Guardian name" />
            <Field label="Guardian Relation" value={profileSetupData.parents?.guardianRelation} onChange={updateProfileSetup('parents', 'guardianRelation')} placeholder="Guardian relation" />
          </div>

          <Field label="Medical Condition / Allergies" value={profileSetupData.medical?.allergies} onChange={updateProfileSetup('medical', 'allergies')} placeholder="None / Asthma / Diabetes" />
          <Field label="Chronic Illness / Health Condition" value={profileSetupData.medical?.chronicCondition} onChange={updateProfileSetup('medical', 'chronicCondition')} placeholder="Describe any chronic issue" />
          <div className="two-col-fields">
            <Field label="Emergency Contact Name" value={profileSetupData.medical?.emergencyContactName} onChange={updateProfileSetup('medical', 'emergencyContactName')} placeholder="Contact person" />
            <Field label="Emergency Contact Phone" value={profileSetupData.medical?.emergencyContactPhone} onChange={updateProfileSetup('medical', 'emergencyContactPhone')} placeholder="9876543210" />
          </div>
          <div className="two-col-fields">
            <Field label="Doctor Name" value={profileSetupData.medical?.doctorName} onChange={updateProfileSetup('medical', 'doctorName')} placeholder="Doctor's name" />
            <Field label="Doctor Phone" value={profileSetupData.medical?.doctorPhone} onChange={updateProfileSetup('medical', 'doctorPhone')} placeholder="Doctor contact" />
          </div>
          <div className="two-col-fields">
            <Field label="Insurance Provider" value={profileSetupData.medical?.insuranceProvider} onChange={updateProfileSetup('medical', 'insuranceProvider')} placeholder="Insurance provider" />
            <Field label="Insurance Policy" value={profileSetupData.medical?.insurancePolicy} onChange={updateProfileSetup('medical', 'insurancePolicy')} placeholder="Policy number" />
          </div>

          <div className="two-col-fields">
            <Field label="College Transport" value={profileSetupData.transport?.collegeTransport} onChange={updateProfileSetup('transport', 'collegeTransport')} placeholder="Yes / No" />
            <Field label="Own Vehicle" value={profileSetupData.transport?.ownVehicle} onChange={updateProfileSetup('transport', 'ownVehicle')} placeholder="Yes / No" />
          </div>
          <div className="two-col-fields">
            <Field label="Hosteler" value={profileSetupData.transport?.hosteler} onChange={updateProfileSetup('transport', 'hosteler')} placeholder="Yes / No" />
            <Field label="Hostel Name / Room No." value={profileSetupData.transport?.hostelName} onChange={updateProfileSetup('transport', 'hostelName')} placeholder="Hostel name / Room no." />
          </div>
          <div className="two-col-fields">
            <Field label="Transport Mode" value={profileSetupData.transport?.transportMode} onChange={updateProfileSetup('transport', 'transportMode')} placeholder="Bus / Car / Walk" />
            <Field label="Pickup Point / Bus Route" value={profileSetupData.transport?.pickupPoint} onChange={updateProfileSetup('transport', 'pickupPoint')} placeholder="Pickup point / bus route" />
          </div>

          <button type="button" className="primary-action" style={{ '--role-color': '#4b5bf5' }} onClick={handleProfileSetupSave}>Save and Enter</button>
        </div>
      </div>
    </div>
  )

  return (
    <>
      <div className="attendify-shell">
        <header className="attendify-header">
          <div className="brand-block">
            <div className="brand-mark">
              <Icon name={selectedRoleData?.icon ?? 'student'} className="brand-icon" />
            </div>
            <div className="brand-text">
              <div className="brand-name">Smart Attendance</div>
              <div className="brand-subtitle">Automated Monitoring System</div>
            </div>
          </div>
          <div className="header-tag">Select your role below to sign in</div>
        </header>

        <main className="landing-content">
          <section className="hero-panel">
            <div className="eyebrow">COLLEGE / UNIVERSITY / SCHOOL</div>
            <h1>
              Automated Attendance
              <span>Monitoring System</span>
            </h1>
            <p>
              Replace manual roll calls with QR-code attendance, real-time analytics, and role-based dashboards for every level of your institution.
            </p>

            <div className="role-grid">
              {roles.map((role) => (
                <article key={role.id} className="role-card" style={{ '--role-color': role.color, '--role-glow': role.glow }}>
                  <div className="role-icon-box">
                    <Icon name={role.icon} className="role-icon" />
                  </div>
                  <div className="role-label">{role.label}</div>
                  <h2>{role.title}</h2>
                  <p>{role.description}</p>
                  <button type="button" className="role-action" onClick={() => openRole(role.id)}>
                    Sign In <span>›</span>
                  </button>
                </article>
              ))}
            </div>
          </section>

          <section className="feature-panel">
            <h2 className="panel-title">Key Features</h2>
            <div className="feature-grid">
              {features.map((feature) => (
                <div key={feature.title} className="feature-box">
                  <div className={`feature-icon ${feature.tone}`}>
                    <Icon name={feature.icon} className="feature-svg" />
                  </div>
                  <h3>{feature.title}</h3>
                  <p>{feature.text}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="benefits-panel">
            <h2 className="panel-title why-title">Why Smart Attendance?</h2>
            <div className="benefits-grid">
              {reasons.map((reason) => (
                <div key={reason} className="benefit-item">
                  <span className="check-badge">✓</span>
                  <span>{reason}</span>
                </div>
              ))}
            </div>
          </section>
        </main>
      </div>

      {selectedRoleData && (
        <div className="auth-overlay" onClick={closeRole}>
          <div className="auth-card" onClick={(event) => event.stopPropagation()}>
            <div className="auth-logo" style={{ '--role-color': selectedRoleData.color }}>
              <Icon name={selectedRoleData.icon} className="auth-logo-icon" />
            </div>

            <h3>{selectedRoleData.title}</h3>
            <p className="auth-subtitle">{selectedRoleData.subtitle}</p>

            <div className="auth-tabs">
              <button type="button" className={authMode === 'login' ? 'active' : ''} onClick={() => setAuthMode('login')}>
                Login
              </button>
              <button type="button" className={authMode === 'signup' ? 'active' : ''} onClick={() => setAuthMode('signup')}>
                Sign Up
              </button>
            </div>

            <div className="auth-form">{authMode === 'login' ? renderLoginForm() : renderSignupForm()}</div>

            <div className="demo-banner">{selectedRoleData.demo}</div>
          </div>
        </div>
      )}

      {profileSetupOpen && renderProfileSetupModal()}
    </>
  )
}

export default Login
