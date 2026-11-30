import React, { useState, useEffect, useMemo } from 'react';
import {
  Card,
  Table,
  Button,
  Tag,
  Space,
  Typography,
  Modal,
  Form,
  Input,
  Select,
  Tabs,
  Row,
  Col,
  Statistic,
  DatePicker,
  TimePicker,
  message,
  Tooltip,
  Badge,
  Progress,
  Radio,
  Avatar,
  Divider,
  Upload as AntUpload,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  Clock,
  CheckCircle,
  AlertTriangle,
  Download,
  Calendar,
  Filter,
  UserCheck,
  ShieldAlert,
  Coffee,
  Utensils,
  Play,
  Square,
  Plus,
  User,
  CheckSquare,
  FileText,
  Briefcase,
  Layers,
  ArrowRight,
  Sparkles,
  Mail,
  Send,
  Fingerprint,
  Scan,
  ShieldCheck,
  Timer,
  Info,
  CalendarDays,
  Paperclip,
  Upload,
  MessageSquare,
  CheckCircle2,
  FileUp,
  File,
  HelpCircle,
  LogIn,
  LogOut,
  Building,
} from 'lucide-react';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../../components';
import { useAuth } from '../../context/AuthContext';

const { Text } = Typography;

// --------------------------------------------------------------------------
// STORAGE KEYS FOR PERSISTENCE & BIDIRECTIONAL SYNC
// --------------------------------------------------------------------------
const STORAGE_ATTENDANCE_KEY = 'erp_shared_attendance_records_v2';
const STORAGE_TASKS_KEY = 'erp_shared_employee_tasks_v1';
const STORAGE_LEAVES_KEY = 'erp_shared_employee_leaves_v1';
const STORAGE_QUERIES_KEY = 'erp_shared_project_queries_v1';
const STORAGE_MISSING_PUNCH_KEY = 'erp_shared_missing_punch_requests_v1';

// --------------------------------------------------------------------------
// TYPES & DATA CONTRACTS
// --------------------------------------------------------------------------
export interface MissingPunchRequest {
  id: string; // e.g. MPR-2026-001
  empId: string;
  empName: string;
  department: string;
  attendanceDate: string; // YYYY-MM-DD
  actualPunchIn: string; // e.g. '09:00 AM'
  scheduledPunchOut: string; // e.g. '06:30 PM'
  actualPunchOut?: string; // Confirmed by HR on approval
  reasonCategory: 'Working Overtime' | 'Client / Project Work' | 'Forgot to Punch Out' | 'Emergency Work' | 'Technical Issue' | 'Other';
  explanation: string;
  attachmentName?: string;
  submittedAt: string; // e.g. '07:05 PM'
  status: 'Pending HR Review' | 'Approved' | 'Rejected' | 'Clarification Requested';
  reviewedBy?: string;
  reviewedAt?: string;
  hrRemarks?: string;
}

export interface TaskAttachment {
  name: string;
  size: string;
  uploadedAt: string;
}

export interface AttendanceRecord {
  key: string;
  empId: string;
  name: string;
  email: string;
  date: string;
  checkIn: string;
  checkOut: string;
  punchInTimestamp?: number; // millisecond timestamp for real timer calculation
  punchOutTimestamp?: number;
  lunchBreakMins: number; // in minutes
  teaBreakMins: number;   // in minutes
  totalBreakMins: number; // lunch + tea
  grossHours: string;     // total span
  netHours: string;       // gross - break
  status: 'Present' | 'Late' | 'Half Day' | 'Absent' | 'On Leave';
  overtime: string;
  source: 'Biometric' | 'Web Portal' | 'HR Manual Entry';
  isPunchedIn?: boolean;
  isOnLunch?: boolean;
  isOnBreak?: boolean;
  lunchStartTime?: string;
  teaStartTime?: string;
  shiftStartTime?: string; // default '09:00 AM'
  shiftEndTime?: string;   // default '06:30 PM'
  missingPunchReported?: boolean;
}

export interface EmployeeTaskItem {
  id: string;
  title: string;
  empId: string;
  empName: string;
  empEmail: string; // HR assigns via employee Gmail / official email
  priority: 'Urgent' | 'High' | 'Medium' | 'Low';
  deadline: string;
  assignedBy: string;
  assignedAt: string;
  status: 'In Progress' | 'Completed' | 'Pending Review';
  progress: number;
  category?: string;
  description?: string;
  employeeNotes?: string;
  attachments?: TaskAttachment[];
}

export interface ProjectQueryMessage {
  id: string;
  senderRole: 'Employee' | 'HR';
  senderName: string;
  senderEmail: string;
  timestamp: string;
  message: string;
  attachmentName?: string;
}

export interface ProjectQueryTicket {
  id: string;
  projectOrTopic: string;
  empId: string;
  empName: string;
  empEmail: string;
  status: 'Open' | 'Resolved';
  createdAt: string;
  messages: ProjectQueryMessage[];
}

export interface EmployeeLeaveRequest {
  id: string;
  empId: string;
  empName: string;
  empEmail: string;
  leaveType: 'Casual Leave' | 'Sick Leave' | 'Earned Leave' | 'Compensatory Off';
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: 'Approved' | 'Pending' | 'Rejected';
  appliedOn: string;
}

// --------------------------------------------------------------------------
// COMPANY EMPLOYEES ROSTER REFERENCE (WITH GMAIL / EMAILS)
// --------------------------------------------------------------------------
const COMPANY_EMPLOYEES = [
  { id: 'EMP-001', name: 'Janani', email: 'janani@gmail.com', dept: 'Executive Management', role: 'General Manager' },
  { id: 'EMP-002', name: 'Suresh Kumar', email: 'suresh@gmail.com', dept: 'Service Contracts', role: 'Service Manager' },
  { id: 'EMP-003', name: 'Murugan K.', email: 'murugan@gmail.com', dept: 'Field Services', role: 'Lead Field Engineer' },
  { id: 'EMP-004', name: 'Ananya Sharma', email: 'ananya@gmail.com', dept: 'Human Resources', role: 'HR Specialist' },
  { id: 'EMP-005', name: 'Dinesh V.', email: 'dinesh@gmail.com', dept: 'Technical Dispatch', role: 'Hydraulics Specialist' },
  { id: 'EMP-006', name: 'Karthik Raja', email: 'karthik@gmail.com', dept: 'Accounts & Finance', role: 'Senior Accountant' },
];

// --------------------------------------------------------------------------
// INITIAL SEED DATA
// --------------------------------------------------------------------------
const DEFAULT_MISSING_PUNCH_REQUESTS: MissingPunchRequest[] = [
  {
    id: 'MPR-2026-001',
    empId: 'EMP-002',
    empName: 'Suresh Kumar',
    department: 'Service Contracts',
    attendanceDate: '2026-11-25',
    actualPunchIn: '09:00 AM',
    scheduledPunchOut: '06:30 PM',
    reasonCategory: 'Working Overtime',
    explanation: 'Stayed on site at client facility completing critical AMC server inspection past 07:00 PM without internet access.',
    submittedAt: '07:15 PM',
    status: 'Pending HR Review',
  },
  {
    id: 'MPR-2026-002',
    empId: 'EMP-003',
    empName: 'Murugan K.',
    department: 'Field Services',
    attendanceDate: '2026-11-24',
    actualPunchIn: '09:00 AM',
    scheduledPunchOut: '06:30 PM',
    actualPunchOut: '07:45 PM',
    reasonCategory: 'Client / Project Work',
    explanation: 'Emergency hydraulic actuator troubleshooting at Ambattur site.',
    submittedAt: '07:08 PM',
    status: 'Approved',
    reviewedBy: 'Ananya Sharma (HR Manager)',
    reviewedAt: '2026-11-25 09:30 AM',
    hrRemarks: 'Approved based on site report. Overtime adjusted in payroll calculation.',
  },
];

const DEFAULT_ATTENDANCE: AttendanceRecord[] = [
  {
    key: '1',
    empId: 'EMP-001',
    name: 'Janani',
    email: 'janani@gmail.com',
    date: dayjs().format('YYYY-MM-DD'),
    checkIn: '--:--',
    checkOut: '--:--',
    lunchBreakMins: 0,
    teaBreakMins: 0,
    totalBreakMins: 0,
    grossHours: '0.0 hrs',
    netHours: '0.0 hrs',
    status: 'Absent',
    overtime: '0.0 hrs',
    source: 'Web Portal',
    isPunchedIn: false,
    isOnLunch: false,
    isOnBreak: false,
    shiftStartTime: '09:00 AM',
    shiftEndTime: '06:30 PM',
  },
  {
    key: '1-prev',
    empId: 'EMP-001',
    name: 'Janani',
    email: 'janani@gmail.com',
    date: '2026-11-24',
    checkIn: '08:58 AM',
    checkOut: '06:05 PM',
    lunchBreakMins: 45,
    teaBreakMins: 15,
    totalBreakMins: 60,
    grossHours: '9.1 hrs',
    netHours: '8.1 hrs',
    status: 'Present',
    overtime: '0.1 hrs',
    source: 'Web Portal',
    isPunchedIn: false,
  },
  {
    key: '2',
    empId: 'EMP-002',
    name: 'Suresh Kumar',
    email: 'suresh@gmail.com',
    date: '2026-11-25',
    checkIn: '09:42 AM',
    checkOut: '--:--',
    lunchBreakMins: 40,
    teaBreakMins: 20,
    totalBreakMins: 60,
    grossHours: '7.5 hrs',
    netHours: '6.5 hrs',
    status: 'Late',
    overtime: '0.0 hrs',
    source: 'Biometric',
    isPunchedIn: true,
  },
  {
    key: '3',
    empId: 'EMP-003',
    name: 'Murugan K.',
    email: 'murugan@gmail.com',
    date: '2026-11-25',
    checkIn: '08:45 AM',
    checkOut: '06:15 PM',
    lunchBreakMins: 50,
    teaBreakMins: 15,
    totalBreakMins: 65,
    grossHours: '9.5 hrs',
    netHours: '8.4 hrs',
    status: 'Present',
    overtime: '1.4 hrs',
    source: 'Web Portal',
    isPunchedIn: false,
  },
  {
    key: '4',
    empId: 'EMP-004',
    name: 'Ananya Sharma',
    email: 'ananya@gmail.com',
    date: '2026-11-25',
    checkIn: '09:05 AM',
    checkOut: '--:--',
    lunchBreakMins: 35,
    teaBreakMins: 15,
    totalBreakMins: 50,
    grossHours: '8.1 hrs',
    netHours: '7.3 hrs',
    status: 'Present',
    overtime: '0.0 hrs',
    source: 'HR Manual Entry',
    isPunchedIn: true,
  },
  {
    key: '5',
    empId: 'EMP-005',
    name: 'Dinesh V.',
    email: 'dinesh@gmail.com',
    date: '2026-11-25',
    checkIn: '--:--',
    checkOut: '--:--',
    lunchBreakMins: 0,
    teaBreakMins: 0,
    totalBreakMins: 0,
    grossHours: '0.0 hrs',
    netHours: '0.0 hrs',
    status: 'On Leave',
    overtime: '0.0 hrs',
    source: 'Web Portal',
    isPunchedIn: false,
  },
  {
    key: '6',
    empId: 'EMP-006',
    name: 'Karthik Raja',
    email: 'karthik@gmail.com',
    date: '2026-11-25',
    checkIn: '--:--',
    checkOut: '--:--',
    lunchBreakMins: 0,
    teaBreakMins: 0,
    totalBreakMins: 0,
    grossHours: '0.0 hrs',
    netHours: '0.0 hrs',
    status: 'Absent',
    overtime: '0.0 hrs',
    source: 'Biometric',
    isPunchedIn: false,
  },
];

const DEFAULT_TASKS: EmployeeTaskItem[] = [
  {
    id: 'TSK-101',
    empId: 'EMP-001',
    empName: 'Janani',
    empEmail: 'janani@gmail.com',
    title: 'Prepare ERP Product & AMC Commercial Proposals',
    description: 'Finalize pricing for client quotes and review margins',
    priority: 'High',
    deadline: '2026-11-28',
    assignedBy: 'HR Director',
    assignedAt: '2026-11-25 10:00 AM',
    status: 'In Progress',
    progress: 65,
  },
  {
    id: 'TSK-102',
    empId: 'EMP-001',
    empName: 'Janani',
    empEmail: 'janani@gmail.com',
    title: 'Review November HR Attendance & Payroll Reconciliation',
    description: 'Verify employee check-ins, lunch break hours and regularization approvals',
    priority: 'Urgent',
    deadline: '2026-11-26',
    assignedBy: 'HR Director',
    assignedAt: '2026-11-25 09:30 AM',
    status: 'In Progress',
    progress: 90,
  },
  {
    id: 'TSK-103',
    empId: 'EMP-001',
    empName: 'Janani',
    empEmail: 'janani@gmail.com',
    title: 'Approve Pending Team Leave Applications',
    description: 'Clear leave applications submitted for the upcoming week',
    priority: 'Medium',
    deadline: '2026-11-27',
    assignedBy: 'Operations Lead',
    assignedAt: '2026-11-24 04:15 PM',
    status: 'Pending Review',
    progress: 40,
  },
  {
    id: 'TSK-104',
    empId: 'EMP-002',
    empName: 'Suresh Kumar',
    empEmail: 'suresh@gmail.com',
    title: 'Dispatch field service engineer for AMC Client breakdown',
    priority: 'High',
    deadline: '2026-11-26',
    assignedBy: 'HR Admin',
    assignedAt: '2026-11-25 11:00 AM',
    status: 'In Progress',
    progress: 50,
  },
  {
    id: 'TSK-105',
    empId: 'EMP-003',
    empName: 'Murugan K.',
    empEmail: 'murugan@gmail.com',
    title: 'Client machine site breakdown fix and service ticket closure',
    priority: 'Urgent',
    deadline: '2026-11-25',
    assignedBy: 'HR Admin',
    assignedAt: '2026-11-25 08:30 AM',
    status: 'Completed',
    progress: 100,
  },
];

const DEFAULT_LEAVES: EmployeeLeaveRequest[] = [
  {
    id: 'LV-901',
    empId: 'EMP-001',
    empName: 'Janani',
    empEmail: 'janani@gmail.com',
    leaveType: 'Casual Leave',
    startDate: '2026-11-12',
    endDate: '2026-11-12',
    days: 1,
    reason: 'Personal family occasion',
    status: 'Approved',
    appliedOn: '2026-11-10',
  },
  {
    id: 'LV-902',
    empId: 'EMP-001',
    empName: 'Janani',
    empEmail: 'janani@gmail.com',
    leaveType: 'Sick Leave',
    startDate: '2026-12-02',
    endDate: '2026-12-03',
    days: 2,
    reason: 'Health checkup consultation',
    status: 'Pending',
    appliedOn: '2026-11-24',
  },
  {
    id: 'LV-903',
    empId: 'EMP-005',
    empName: 'Dinesh V.',
    empEmail: 'dinesh@gmail.com',
    leaveType: 'Casual Leave',
    startDate: '2026-11-25',
    endDate: '2026-11-25',
    days: 1,
    reason: 'Family medical emergency',
    status: 'Approved',
    appliedOn: '2026-11-24',
  },
];

const DEFAULT_QUERIES: ProjectQueryTicket[] = [
  {
    id: 'QRY-301',
    projectOrTopic: 'Apex Commercial Proposal Pricing',
    empId: 'EMP-001',
    empName: 'Janani',
    empEmail: 'janani@gmail.com',
    status: 'Open',
    createdAt: '2026-11-25 11:30 AM',
    messages: [
      {
        id: 'msg-1',
        senderRole: 'Employee',
        senderName: 'Janani',
        senderEmail: 'janani@gmail.com',
        timestamp: '11:30 AM',
        message: 'Sir, for the Apex Precision proposal, should we apply 12% GST or 18% GST for software license modules?',
      },
      {
        id: 'msg-2',
        senderRole: 'HR',
        senderName: 'HR Director',
        senderEmail: 'hr@abctraders.com',
        timestamp: '11:45 AM',
        message: 'Software licenses fall under SAC 997331 which carries 18% GST. Please apply 18% standard GST.',
      },
    ],
  },
  {
    id: 'QRY-302',
    projectOrTopic: 'Tambaram Site Hydraulic Pump Spare Availablity',
    empId: 'EMP-003',
    empName: 'Murugan K.',
    empEmail: 'murugan@gmail.com',
    status: 'Resolved',
    createdAt: '2026-11-25 09:15 AM',
    messages: [
      {
        id: 'msg-1',
        senderRole: 'Employee',
        senderName: 'Murugan K.',
        senderEmail: 'murugan@gmail.com',
        timestamp: '09:15 AM',
        message: 'The replacement seals are out of stock in Coimbatore Hub. Can we courier from Chennai HQ?',
      },
      {
        id: 'msg-2',
        senderRole: 'HR',
        senderName: 'HR Operations',
        senderEmail: 'hr@abctraders.com',
        timestamp: '09:30 AM',
        message: 'Approved. Dispatched via express courier today morning.',
      },
    ],
  },
];

export const AttendanceManagementPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Role Simulator / View Switcher (HR Admin View vs Employee Portal View)
  const isHrOrAdmin = !user?.role || user?.role === 'superadmin' || user?.role === 'company_admin';
  const [viewRole, setViewRole] = useState<'hr' | 'employee'>(isHrOrAdmin ? 'hr' : 'employee');

  // Load Persisted Synchronized State from localStorage
  const [records, setRecords] = useState<AttendanceRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ATTENDANCE_KEY);
      if (saved) {
        const parsed: AttendanceRecord[] = JSON.parse(saved);
        // Sanitize: ensure no records from prior dates are stuck in active isPunchedIn state
        const today = dayjs().format('YYYY-MM-DD');
        return parsed.map((r) => {
          if (r.date !== today && r.isPunchedIn) {
            return { ...r, isPunchedIn: false, isOnLunch: false, isOnBreak: false };
          }
          return r;
        });
      }
      return DEFAULT_ATTENDANCE;
    } catch {
      return DEFAULT_ATTENDANCE;
    }
  });

  const [tasks, setTasks] = useState<EmployeeTaskItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_TASKS_KEY);
      return saved ? JSON.parse(saved) : DEFAULT_TASKS;
    } catch {
      return DEFAULT_TASKS;
    }
  });

  const [leaves, setLeaves] = useState<EmployeeLeaveRequest[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LEAVES_KEY);
      return saved ? JSON.parse(saved) : DEFAULT_LEAVES;
    } catch {
      return DEFAULT_LEAVES;
    }
  });

  const [queries, setQueries] = useState<ProjectQueryTicket[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_QUERIES_KEY);
      return saved ? JSON.parse(saved) : DEFAULT_QUERIES;
    } catch {
      return DEFAULT_QUERIES;
    }
  });

  // Missing Punch Requests State (Persisted in localStorage & synchronized with HR)
  const [missingPunchRequests, setMissingPunchRequests] = useState<MissingPunchRequest[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_MISSING_PUNCH_KEY);
      return saved ? JSON.parse(saved) : DEFAULT_MISSING_PUNCH_REQUESTS;
    } catch {
      return DEFAULT_MISSING_PUNCH_REQUESTS;
    }
  });

  // Sync to localStorage whenever records change so both tabs and views stay 100% in sync
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ATTENDANCE_KEY, JSON.stringify(records));
    } catch (e) {
      console.warn('Storage sync failed for attendance', e);
    }
  }, [records]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TASKS_KEY, JSON.stringify(tasks));
    } catch (e) {
      console.warn('Storage sync failed for tasks', e);
    }
  }, [tasks]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LEAVES_KEY, JSON.stringify(leaves));
    } catch (e) {
      console.warn('Storage sync failed for leaves', e);
    }
  }, [leaves]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_QUERIES_KEY, JSON.stringify(queries));
    } catch (e) {
      console.warn('Storage sync failed for queries', e);
    }
  }, [queries]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MISSING_PUNCH_KEY, JSON.stringify(missingPunchRequests));
    } catch (e) {
      console.warn('Storage sync failed for missing punch requests', e);
    }
  }, [missingPunchRequests]);

  // Tab state in HR view
  const [activeTab, setActiveTab] = useState('daily');

  // Dedicated Punch Screen Modal State
  const [isDedicatedPunchModalOpen, setIsDedicatedPunchModalOpen] = useState(false);

  // Missing Punch Alert & Reason Form Modal State
  const [isMissingPunchModalOpen, setIsMissingPunchModalOpen] = useState(false);
  const [missingPunchForm] = Form.useForm();
  const [missingPunchAlertDismissed, setMissingPunchAlertDismissed] = useState(false);
  const [missingPunchUploadedFile, setMissingPunchUploadedFile] = useState<{ name: string; size: string } | null>(null);

  // HR Missing Punch Review Modal State
  const [selectedMissingRequest, setSelectedMissingRequest] = useState<MissingPunchRequest | null>(null);
  const [isHrMissingReviewModalOpen, setIsHrMissingReviewModalOpen] = useState(false);
  const [hrReviewPunchOutTime, setHrReviewPunchOutTime] = useState('06:30 PM');
  const [hrReviewRemarks, setHrReviewRemarks] = useState('');

  // Live wall-clock time
  const [liveCurrentTimeStr, setLiveCurrentTimeStr] = useState(dayjs().format('hh:mm:ss A'));
  useEffect(() => {
    const timer = setInterval(() => {
      setLiveCurrentTimeStr(dayjs().format('hh:mm:ss A'));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Modals & State for Task Updates, File Uploads, and Doubt/Query Box
  const [isHrManualModal, setIsHrManualModal] = useState(false);

  // Biometric Fingerprint Punch Modal State
  const [isBiometricModalOpen, setIsBiometricModalOpen] = useState(false);
  const [biometricScanning, setBiometricScanning] = useState(false);
  const [biometricSuccess, setBiometricSuccess] = useState(false);
  const [biometricActionType, setBiometricActionType] = useState<'IN' | 'OUT'>('IN');
  const [isAssignTaskModal, setIsAssignTaskModal] = useState(false);
  const [isApplyLeaveModal, setIsApplyLeaveModal] = useState(false);
  const [isUpdateTaskModal, setIsUpdateTaskModal] = useState(false);
  const [selectedTaskToUpdate, setSelectedTaskToUpdate] = useState<EmployeeTaskItem | null>(null);

  // Live Running Break Timer State (Lunch & Tea Break Stopwatch)
  const [breakElapsedSeconds, setBreakElapsedSeconds] = useState<number>(0);
  const [breakStartTimestamp, setBreakStartTimestamp] = useState<number | null>(null);
  const [activeBreakType, setActiveBreakType] = useState<'lunch' | 'tea' | null>(null);

  // Live Working Session Elapsed Seconds (Active Shift Stopwatch)
  const [sessionSeconds, setSessionSeconds] = useState<number>(0);
  const [customBreakModalOpen, setCustomBreakModalOpen] = useState<boolean>(false);
  const [customBreakType, setCustomBreakType] = useState<'lunch' | 'tea'>('lunch');
  const [customBreakDurationMins, setCustomBreakDurationMins] = useState<number>(60);

  // Doubt/Query Box State
  const [selectedTicketId, setSelectedTicketId] = useState<string>('QRY-301');
  const [newQueryTopic, setNewQueryTopic] = useState('');
  const [newQueryMessage, setNewQueryMessage] = useState('');
  const [isNewQueryModalOpen, setIsNewQueryModalOpen] = useState(false);

  // Forms
  const [hrManualForm] = Form.useForm();
  const [taskForm] = Form.useForm();
  const [leaveForm] = Form.useForm();
  const [taskUpdateForm] = Form.useForm();

  // Active current logged-in employee record (defaults to EMP-001 Janani or match by user email)
  const currentEmpId = useMemo(() => {
    const userEmail = (user?.email || '').toLowerCase();
    const matched = COMPANY_EMPLOYEES.find(e => e.email.toLowerCase() === userEmail);
    return matched ? matched.id : 'EMP-001';
  }, [user]);

  const currentEmp = useMemo(() => {
    return COMPANY_EMPLOYEES.find(e => e.id === currentEmpId) || COMPANY_EMPLOYEES[0];
  }, [currentEmpId]);

  const currentEmpName = user?.name?.replace(/\s*\(.*?\)\s*/g, '').trim() || currentEmp.name;
  const currentEmpEmail = currentEmp.email;

  const todayDateStr = dayjs().format('YYYY-MM-DD');

  const myAttendance = useMemo(() => {
    // Only match attendance record for TODAY. Do not fallback to old dates (which caused 73+ hour timers)!
    const todayRec = records.find((r) => (r.empId === currentEmpId || r.email.toLowerCase() === currentEmpEmail.toLowerCase()) && r.date === todayDateStr);
    if (todayRec) return todayRec;

    return {
      key: `rec-${currentEmpId}-${todayDateStr}`,
      empId: currentEmpId,
      name: currentEmpName,
      email: currentEmpEmail,
      date: todayDateStr,
      checkIn: '--:--',
      checkOut: '--:--',
      lunchBreakMins: 0,
      teaBreakMins: 0,
      totalBreakMins: 0,
      grossHours: '0.0 hrs',
      netHours: '0.0 hrs',
      status: 'Absent' as const,
      overtime: '0.0 hrs',
      source: 'Web Portal' as const,
      isPunchedIn: false,
      isOnLunch: false,
      isOnBreak: false,
      shiftStartTime: '09:00 AM',
      shiftEndTime: '06:30 PM',
    };
  }, [records, currentEmpId, currentEmpName, currentEmpEmail, todayDateStr]);

  // Auto-check for shift end (06:30 PM reminder) & Missing punch grace expiry (07:00 PM alert)
  useEffect(() => {
    if (!myAttendance.isPunchedIn || myAttendance.missingPunchReported || missingPunchAlertDismissed) {
      return;
    }

    const checkShiftAlerts = () => {
      const now = dayjs();
      const currentHour = now.hour();
      const currentMinute = now.minute();
      const currentMinsFromMidnight = currentHour * 60 + currentMinute;

      // Scheduled Shift End: 06:30 PM (18:30 = 1110 mins)
      const shiftEndMins = 18 * 60 + 30;
      // Grace period expiry: 07:00 PM (19:00 = 1140 mins)
      const missingPunchAlertMins = 19 * 60;

      if (currentMinsFromMidnight >= missingPunchAlertMins) {
        // Trigger automatic Missing Punch Alert & Modal Form
        setIsMissingPunchModalOpen(true);
      } else if (currentMinsFromMidnight >= shiftEndMins && currentMinsFromMidnight < missingPunchAlertMins) {
        // Gentle reminder toast at shift end
        console.info('Reminder: Shift ended at 06:30 PM. Please remember to punch out.');
      }
    };

    checkShiftAlerts();
    const interval = setInterval(checkShiftAlerts, 15000);
    return () => clearInterval(interval);
  }, [myAttendance.isPunchedIn, myAttendance.missingPunchReported, missingPunchAlertDismissed]);

  // Live ticking interval for break stopwatch & active working session
  useEffect(() => {
    let interval: any = null;
    if (activeBreakType && breakStartTimestamp) {
      interval = setInterval(() => {
        const diffSec = Math.max(0, Math.floor((Date.now() - breakStartTimestamp) / 1000));
        setBreakElapsedSeconds(diffSec);
      }, 1000);
    } else {
      setBreakElapsedSeconds(0);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [activeBreakType, breakStartTimestamp]);

  // Live ticking interval for overall working shift
  useEffect(() => {
    let timer: any = null;
    // Only calculate active running shift if employee is punched in FOR TODAY
    if (myAttendance.isPunchedIn && myAttendance.checkIn && myAttendance.checkIn !== '--:--' && myAttendance.date === todayDateStr) {
      const calculateShiftElapsed = () => {
        try {
          // If we have a millisecond timestamp, use it for 100% precision
          if (myAttendance.punchInTimestamp) {
            const diffSec = Math.max(0, Math.floor((Date.now() - myAttendance.punchInTimestamp) / 1000));
            const breakSec = (myAttendance.totalBreakMins || 0) * 60;
            setSessionSeconds(Math.max(0, diffSec - breakSec));
            return;
          }
          const inMoment = dayjs(`${todayDateStr} ${myAttendance.checkIn}`, ['YYYY-MM-DD hh:mm A', 'YYYY-MM-DD HH:mm', 'hh:mm A']);
          if (inMoment.isValid()) {
            const now = dayjs();
            const totalDiffSec = Math.max(0, now.diff(inMoment, 'second'));
            // Subtract breaks
            const breakSec = (myAttendance.totalBreakMins || 0) * 60;
            // Cap at sensible shift duration (max 14 hours) to avoid stale multi-day counters
            const clampedSec = Math.min(14 * 3600, Math.max(0, totalDiffSec - breakSec));
            setSessionSeconds(clampedSec);
          } else {
            setSessionSeconds((prev) => prev + 1);
          }
        } catch {
          setSessionSeconds((prev) => prev + 1);
        }
      };
      calculateShiftElapsed();
      timer = setInterval(calculateShiftElapsed, 1000);
    } else {
      setSessionSeconds(0);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [myAttendance.isPunchedIn, myAttendance.checkIn, myAttendance.date, myAttendance.punchInTimestamp, myAttendance.totalBreakMins, todayDateStr]);

  const formatBreakTime = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    if (hours > 0) {
      return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // All attendance records for this specific employee (historical + today)
  const myAttendanceRecords = useMemo(() => {
    return records.filter((r) => r.empId === currentEmpId || r.email.toLowerCase() === currentEmpEmail.toLowerCase());
  }, [records, currentEmpId, currentEmpEmail]);

  // Tasks assigned to this specific employee (matched by email or ID)
  const myTasks = useMemo(() => {
    return tasks.filter((t) => t.empId === currentEmpId || t.empEmail.toLowerCase() === currentEmpEmail.toLowerCase());
  }, [tasks, currentEmpId, currentEmpEmail]);

  // Leaves applied by this employee
  const myLeaves = useMemo(() => {
    return leaves.filter((l) => l.empId === currentEmpId || l.empEmail.toLowerCase() === currentEmpEmail.toLowerCase());
  }, [leaves, currentEmpId, currentEmpEmail]);

  // --------------------------------------------------------------------------
  // EMPLOYEE SELF-SERVICE ACTIONS: PUNCH IN, PUNCH OUT, LUNCH, TEA BREAK
  // (Changes instantly sync to HR Table and Employee Table)
  // --------------------------------------------------------------------------
  const handleEmployeePunchIn = () => {
    const nowTimeStr = dayjs().format('hh:mm A');
    const nowTimestamp = Date.now();
    setRecords((prev) => {
      const existsIndex = prev.findIndex((r) => r.empId === currentEmpId && r.date === todayDateStr);
      if (existsIndex >= 0) {
        const copy = [...prev];
        copy[existsIndex] = {
          ...copy[existsIndex],
          checkIn: nowTimeStr,
          checkOut: '--:--',
          punchInTimestamp: nowTimestamp,
          punchOutTimestamp: undefined,
          status: 'Present',
          isPunchedIn: true,
          grossHours: '0.1 hrs',
          netHours: '0.1 hrs',
          source: 'Web Portal',
          shiftStartTime: '09:00 AM',
          shiftEndTime: '06:30 PM',
          missingPunchReported: false,
        };
        return copy;
      } else {
        const newRecord: AttendanceRecord = {
          key: `rec-${currentEmpId}-${Date.now()}`,
          empId: currentEmpId,
          name: currentEmpName,
          email: currentEmpEmail,
          date: todayDateStr,
          checkIn: nowTimeStr,
          checkOut: '--:--',
          punchInTimestamp: nowTimestamp,
          lunchBreakMins: 0,
          teaBreakMins: 0,
          totalBreakMins: 0,
          grossHours: '0.1 hrs',
          netHours: '0.1 hrs',
          status: 'Present',
          overtime: '0.0 hrs',
          source: 'Web Portal',
          isPunchedIn: true,
          isOnLunch: false,
          isOnBreak: false,
          shiftStartTime: '09:00 AM',
          shiftEndTime: '06:30 PM',
          missingPunchReported: false,
        };
        return [newRecord, ...prev];
      }
    });

    setMissingPunchAlertDismissed(false);
    message.success(`Punch In recorded at ${nowTimeStr}! Live Shift Working Timer active.`);
  };

  const handleEmployeePunchOut = () => {
    const nowTimeStr = dayjs().format('hh:mm A');
    const nowTimestamp = Date.now();
    setRecords((prev) =>
      prev.map((r) => {
        if (r.empId !== currentEmpId || r.date !== todayDateStr) return r;

        // Calculate gross elapsed hours from checkIn if available
        let grossHoursNum = parseFloat(r.grossHours) || 8.5;
        if (r.checkIn && r.checkIn !== '--:--') {
          try {
            const inTime = dayjs(`${r.date} ${r.checkIn}`, 'YYYY-MM-DD hh:mm A');
            const outTime = dayjs();
            const diffHours = outTime.diff(inTime, 'minute') / 60;
            if (diffHours > 0) {
              grossHoursNum = Math.max(0.5, Math.round(diffHours * 10) / 10);
            }
          } catch {
            // fallback
          }
        }

        const totalBreakHours = (r.totalBreakMins || 0) / 60;
        const netWorkNum = Math.max(0, grossHoursNum - totalBreakHours);
        // Standard full day shift is 8.0 hours; anything above is Overtime (OT)
        const standardShift = 8.0;
        const otHoursNum = Math.max(0, Math.round((netWorkNum - standardShift) * 10) / 10);

        return {
          ...r,
          checkOut: nowTimeStr,
          punchOutTimestamp: nowTimestamp,
          grossHours: `${grossHoursNum.toFixed(1)} hrs`,
          netHours: `${netWorkNum.toFixed(1)} hrs`,
          overtime: `${otHoursNum.toFixed(1)} hrs`,
          isPunchedIn: false,
          isOnLunch: false,
          isOnBreak: false,
          missingPunchReported: false,
        };
      })
    );

    setActiveBreakType(null);
    setBreakStartTimestamp(null);
    setBreakElapsedSeconds(0);
    setIsMissingPunchModalOpen(false);
    message.success(`Punch Out recorded at ${nowTimeStr}! Shift completed and attendance locked.`);
  };

  // Submit Employee Missing Punch Reason Form
  const handleSubmitMissingPunchReason = (values: any) => {
    const newReqId = `MPR-2026-${String(missingPunchRequests.length + 1).padStart(3, '0')}`;
    const newReq: MissingPunchRequest = {
      id: newReqId,
      empId: currentEmpId,
      empName: currentEmpName,
      department: currentEmp.dept,
      attendanceDate: todayDateStr,
      actualPunchIn: myAttendance.checkIn || '09:00 AM',
      scheduledPunchOut: myAttendance.shiftEndTime || '06:30 PM',
      reasonCategory: values.reasonCategory,
      explanation: values.explanation,
      attachmentName: missingPunchUploadedFile?.name || values.attachmentName || undefined,
      submittedAt: dayjs().format('hh:mm A'),
      status: 'Pending HR Review',
    };

    setMissingPunchRequests((prev) => [newReq, ...prev]);

    // Mark missing punch reported on attendance record
    setRecords((prev) =>
      prev.map((r) => {
        if (r.empId !== currentEmpId || r.date !== todayDateStr) return r;
        return {
          ...r,
          missingPunchReported: true,
        };
      })
    );

    setIsMissingPunchModalOpen(false);
    setMissingPunchAlertDismissed(true);
    setMissingPunchUploadedFile(null);
    missingPunchForm.resetFields();
    message.success(`Missing Punch Reason (Request ID: ${newReqId}) submitted to HR for approval!`);
  };

  // HR Review: Approve Missing Punch Request
  const handleHrApproveMissingPunch = (req: MissingPunchRequest, confirmedPunchOut: string, remarks: string) => {
    setMissingPunchRequests((prev) =>
      prev.map((m) => {
        if (m.id !== req.id) return m;
        return {
          ...m,
          status: 'Approved',
          actualPunchOut: confirmedPunchOut,
          reviewedBy: `${user?.name || 'HR Specialist'} (HR)`,
          reviewedAt: dayjs().format('YYYY-MM-DD hh:mm A'),
          hrRemarks: remarks || 'Punch out confirmed and attendance synchronized.',
        };
      })
    );

    // Update Attendance Record
    setRecords((prev) =>
      prev.map((r) => {
        if (r.empId !== req.empId || r.date !== req.attendanceDate) return r;

        let grossHoursNum = 9.5;
        try {
          const inTime = dayjs(`${r.date} ${r.checkIn}`, 'YYYY-MM-DD hh:mm A');
          const outTime = dayjs(`${r.date} ${confirmedPunchOut}`, 'YYYY-MM-DD hh:mm A');
          const diffHours = outTime.diff(inTime, 'minute') / 60;
          if (diffHours > 0) grossHoursNum = Math.round(diffHours * 10) / 10;
        } catch {
          grossHoursNum = 9.5;
        }

        const totalBreakHours = (r.totalBreakMins || 0) / 60;
        const netWorkNum = Math.max(0, grossHoursNum - totalBreakHours);
        const otHoursNum = Math.max(0, Math.round((netWorkNum - 8.0) * 10) / 10);

        return {
          ...r,
          checkOut: confirmedPunchOut,
          isPunchedIn: false,
          grossHours: `${grossHoursNum.toFixed(1)} hrs`,
          netHours: `${netWorkNum.toFixed(1)} hrs`,
          overtime: `${otHoursNum.toFixed(1)} hrs`,
          status: 'Present',
        };
      })
    );

    setIsHrMissingReviewModalOpen(false);
    setSelectedMissingRequest(null);
    message.success(`Missing punch request ${req.id} approved! Attendance record updated with punch out ${confirmedPunchOut}.`);
  };

  // HR Review: Reject Missing Punch Request
  const handleHrRejectMissingPunch = (req: MissingPunchRequest, remarks: string) => {
    setMissingPunchRequests((prev) =>
      prev.map((m) => {
        if (m.id !== req.id) return m;
        return {
          ...m,
          status: 'Rejected',
          reviewedBy: `${user?.name || 'HR Specialist'} (HR)`,
          reviewedAt: dayjs().format('YYYY-MM-DD hh:mm A'),
          hrRemarks: remarks || 'Insufficient explanation or unverified presence.',
        };
      })
    );

    setIsHrMissingReviewModalOpen(false);
    setSelectedMissingRequest(null);
    message.warning(`Missing punch request ${req.id} rejected.`);
  };

  // Biometric Fingerprint Handler with Live Hardware Scanner Simulation
  const handleOpenBiometricModal = (action: 'IN' | 'OUT') => {
    setBiometricActionType(action);
    setBiometricScanning(false);
    setBiometricSuccess(false);
    setIsBiometricModalOpen(true);
  };

  const handleStartBiometricScan = () => {
    setBiometricScanning(true);
    setBiometricSuccess(false);

    // Simulate real biometric sensor hardware scanning (1.2s delay)
    setTimeout(() => {
      setBiometricScanning(false);
      setBiometricSuccess(true);

      // Execute actual Punch In / Out
      setTimeout(() => {
        setIsBiometricModalOpen(false);
        if (biometricActionType === 'IN') {
          handleEmployeePunchIn();
          message.success('Biometric Fingerprint Verified! Punch In recorded successfully.');
        } else {
          handleEmployeePunchOut();
          message.success('Biometric Fingerprint Verified! Punch Out recorded successfully.');
        }
      }, 700);
    }, 1200);
  };

  const handleToggleLunch = (customMins?: number) => {
    const nowTimeStr = dayjs().format('hh:mm A');
    const wasOnLunch = !!myAttendance.isOnLunch;

    if (!wasOnLunch) {
      // START LUNCH BREAK
      setBreakStartTimestamp(Date.now());
      setBreakElapsedSeconds(0);
      setActiveBreakType('lunch');

      setRecords((prev) =>
        prev.map((r) => {
          if (r.empId !== currentEmpId || r.date !== todayDateStr) return r;
          return {
            ...r,
            isOnLunch: true,
            isOnBreak: false,
            lunchStartTime: nowTimeStr,
          };
        })
      );
      message.warning(`🍽️ Lunch Break started at ${nowTimeStr} (Standard 1 Hour / 60 Mins default). Running timer active!`);
    } else {
      // END LUNCH BREAK: If customMins provided, use that; otherwise calculate from elapsed stopwatch (default 60 mins if under 1 min or explicit)
      const elapsedMins = customMins !== undefined 
        ? customMins 
        : (breakElapsedSeconds < 60 ? 60 : Math.round(breakElapsedSeconds / 60));

      setActiveBreakType(null);
      setBreakStartTimestamp(null);
      setBreakElapsedSeconds(0);

      setRecords((prev) =>
        prev.map((r) => {
          if (r.empId !== currentEmpId || r.date !== todayDateStr) return r;
          const newLunch = (r.lunchBreakMins || 0) + elapsedMins;
          const newTotalBreak = newLunch + (r.teaBreakMins || 0);

          const grossNum = parseFloat(r.grossHours) || 8.0;
          const breakHours = newTotalBreak / 60;
          const netNum = Math.max(0, grossNum - breakHours).toFixed(1);

          return {
            ...r,
            isOnLunch: false,
            isOnBreak: false,
            lunchBreakMins: newLunch,
            totalBreakMins: newTotalBreak,
            netHours: `${netNum} hrs`,
          };
        })
      );
      message.success(`✅ Resumed from Lunch Break (+${elapsedMins} mins added to HR table breaks).`);
    }
  };

  const handleToggleTeaBreak = (customMins?: number) => {
    const nowTimeStr = dayjs().format('hh:mm A');
    const wasOnBreak = !!myAttendance.isOnBreak;

    if (!wasOnBreak) {
      // START TEA BREAK
      setBreakStartTimestamp(Date.now());
      setBreakElapsedSeconds(0);
      setActiveBreakType('tea');

      setRecords((prev) =>
        prev.map((r) => {
          if (r.empId !== currentEmpId || r.date !== todayDateStr) return r;
          return {
            ...r,
            isOnBreak: true,
            isOnLunch: false,
            teaStartTime: nowTimeStr,
          };
        })
      );
      message.warning(`☕ Quick Tea Break started at ${nowTimeStr} (Standard 15 Mins default). Running timer active!`);
    } else {
      // END TEA BREAK
      const elapsedMins = customMins !== undefined 
        ? customMins 
        : (breakElapsedSeconds < 60 ? 15 : Math.round(breakElapsedSeconds / 60));

      setActiveBreakType(null);
      setBreakStartTimestamp(null);
      setBreakElapsedSeconds(0);

      setRecords((prev) =>
        prev.map((r) => {
          if (r.empId !== currentEmpId || r.date !== todayDateStr) return r;
          const newTea = (r.teaBreakMins || 0) + elapsedMins;
          const newTotalBreak = (r.lunchBreakMins || 0) + newTea;

          const grossNum = parseFloat(r.grossHours) || 8.0;
          const breakHours = newTotalBreak / 60;
          const netNum = Math.max(0, grossNum - breakHours).toFixed(1);

          return {
            ...r,
            isOnBreak: false,
            isOnLunch: false,
            teaBreakMins: newTea,
            totalBreakMins: newTotalBreak,
            netHours: `${netNum} hrs`,
          };
        })
      );
      message.success(`✅ Resumed from Tea Break (+${elapsedMins} mins added to total breaks).`);
    }
  };

  // Quick helper to directly log completed custom break without running stopwatch
  const handleDirectAddBreak = (type: 'lunch' | 'tea', durationMinutes: number) => {
    setRecords((prev) =>
      prev.map((r) => {
        if (r.empId !== currentEmpId || r.date !== todayDateStr) return r;
        const newLunch = type === 'lunch' ? (r.lunchBreakMins || 0) + durationMinutes : (r.lunchBreakMins || 0);
        const newTea = type === 'tea' ? (r.teaBreakMins || 0) + durationMinutes : (r.teaBreakMins || 0);
        const newTotalBreak = newLunch + newTea;

        const grossNum = parseFloat(r.grossHours) || 8.0;
        const breakHours = newTotalBreak / 60;
        const netNum = Math.max(0, grossNum - breakHours).toFixed(1);

        return {
          ...r,
          isOnLunch: false,
          isOnBreak: false,
          lunchBreakMins: newLunch,
          teaBreakMins: newTea,
          totalBreakMins: newTotalBreak,
          netHours: `${netNum} hrs`,
        };
      })
    );
    setCustomBreakModalOpen(false);
    message.success(`Recorded ${durationMinutes} mins ${type === 'lunch' ? 'Lunch' : 'Tea'} Break directly into attendance record!`);
  };

  // --------------------------------------------------------------------------
  // HR MANUAL ATTENDANCE SUBMISSION
  // (Changes instantly sync to Employee View and HR Table)
  // --------------------------------------------------------------------------
  const handleHrManualSubmit = (values: any) => {
    const grossNum = Number(values.grossHours) || 8.0;
    const lunchMins = Number(values.lunchBreakMins) || 45;
    const teaMins = Number(values.teaBreakMins) || 15;
    const totalBreakMins = lunchMins + teaMins;
    const breakHours = totalBreakMins / 60;
    const netNum = Math.max(0, grossNum - breakHours);
    // Auto calculate OT if not explicitly specified
    const standardShift = 8.0;
    const calcOt = Math.max(0, netNum - standardShift);
    const otValue = values.overtime !== undefined && values.overtime !== null && values.overtime !== ''
      ? `${Number(values.overtime).toFixed(1)} hrs`
      : `${calcOt.toFixed(1)} hrs`;

    const targetEmpId = values.empId;
    const targetEmpObj = COMPANY_EMPLOYEES.find(e => e.id === targetEmpId);
    const targetEmpName = targetEmpObj ? targetEmpObj.name : values.name;
    const targetEmpEmail = targetEmpObj ? targetEmpObj.email : `${targetEmpName.toLowerCase()}@gmail.com`;

    const newRecord: AttendanceRecord = {
      key: `rec-${Date.now()}`,
      empId: targetEmpId,
      name: targetEmpName,
      email: targetEmpEmail,
      date: values.date ? values.date.format('YYYY-MM-DD') : todayDateStr,
      checkIn: values.checkIn || '09:00 AM',
      checkOut: values.checkOut || '06:00 PM',
      lunchBreakMins: lunchMins,
      teaBreakMins: teaMins,
      totalBreakMins,
      grossHours: `${grossNum.toFixed(1)} hrs`,
      netHours: `${netNum.toFixed(1)} hrs`,
      status: values.status || 'Present',
      overtime: otValue,
      source: 'HR Manual Entry',
      isPunchedIn: false,
    };

    setRecords((prev) => {
      const existingIdx = prev.findIndex(
        (r) => r.empId === targetEmpId && r.date === newRecord.date
      );
      if (existingIdx >= 0) {
        const copy = [...prev];
        copy[existingIdx] = newRecord;
        return copy;
      }
      return [newRecord, ...prev];
    });

    message.success(`HR Attendance logged for ${targetEmpName}! Net working time: ${netNum} hrs calculated (Lunch: ${lunchMins}m, Tea: ${teaMins}m).`);
    setIsHrManualModal(false);
    hrManualForm.resetFields();
  };

  // --------------------------------------------------------------------------
  // HR TASK ASSIGNMENT VIA GMAIL / EMAIL
  // (Instant dispatch: employee will see this task in their login immediately)
  // --------------------------------------------------------------------------
  const handleAssignTaskSubmit = (values: any) => {
    const targetEmail = values.empEmail.trim().toLowerCase();
    const matchedEmployee = COMPANY_EMPLOYEES.find(
      (e) => e.email.toLowerCase() === targetEmail || e.id.toLowerCase() === targetEmail
    );

    const empId = matchedEmployee ? matchedEmployee.id : 'EMP-001';
    const empName = matchedEmployee ? matchedEmployee.name : targetEmail.split('@')[0];

    const newTask: EmployeeTaskItem = {
      id: `TSK-${Date.now().toString().slice(-4)}`,
      title: values.title,
      description: values.description,
      empId,
      empName,
      empEmail: targetEmail,
      priority: values.priority || 'High',
      deadline: values.deadline ? values.deadline.format('YYYY-MM-DD') : dayjs().add(2, 'day').format('YYYY-MM-DD'),
      assignedBy: 'HR Management',
      assignedAt: dayjs().format('YYYY-MM-DD hh:mm A'),
      status: 'In Progress',
      progress: 0,
    };

    setTasks([newTask, ...tasks]);
    message.success(`Task assigned to ${empName} (${targetEmail})! It is now visible in their employee portal instantly.`);
    setIsAssignTaskModal(false);
    taskForm.resetFields();
  };

  // --------------------------------------------------------------------------
  // EMPLOYEE TASK PROGRESS & FILE ATTACHMENT UPDATE
  // --------------------------------------------------------------------------
  const [dummyUploadedFileName, setDummyUploadedFileName] = useState<string>('');

  const handleOpenTaskUpdate = (task: EmployeeTaskItem) => {
    setSelectedTaskToUpdate(task);
    setDummyUploadedFileName('');
    taskUpdateForm.setFieldsValue({
      progress: task.progress,
      status: task.status,
      employeeNotes: task.employeeNotes || '',
    });
    setIsUpdateTaskModal(true);
  };

  const handleSaveTaskProgress = (values: any) => {
    if (!selectedTaskToUpdate) return;

    const newAttachments = [...(selectedTaskToUpdate.attachments || [])];
    if (dummyUploadedFileName) {
      newAttachments.push({
        name: dummyUploadedFileName,
        size: '1.4 MB',
        uploadedAt: dayjs().format('DD-MM-YYYY hh:mm A'),
      });
    }

    const updatedProgress = Number(values.progress) || 0;
    const computedStatus =
      updatedProgress === 100
        ? 'Completed'
        : values.status || (updatedProgress > 0 ? 'In Progress' : 'In Progress');

    setTasks((prev) =>
      prev.map((t) =>
        t.id === selectedTaskToUpdate.id
          ? {
            ...t,
            progress: updatedProgress,
            status: computedStatus,
            employeeNotes: values.employeeNotes,
            attachments: newAttachments,
          }
          : t
      )
    );

    message.success(
      `Task ${selectedTaskToUpdate.id} updated! Progress: ${updatedProgress}% (${computedStatus}). Both Employee and HR portals updated.`
    );
    setIsUpdateTaskModal(false);
    setSelectedTaskToUpdate(null);
    setDummyUploadedFileName('');
  };

  // --------------------------------------------------------------------------
  // PROJECT QUERY / DOUBT BOX COMMUNICATION (HR <-> EMPLOYEE)
  // --------------------------------------------------------------------------
  const [chatInputText, setChatInputText] = useState('');

  const handleSendMessage = () => {
    if (!chatInputText.trim()) return;

    const activeTicket = queries.find((q) => q.id === selectedTicketId) || queries[0];
    if (!activeTicket) return;

    const newMsg: ProjectQueryMessage = {
      id: `msg-${Date.now()}`,
      senderRole: viewRole === 'hr' ? 'HR' : 'Employee',
      senderName: viewRole === 'hr' ? 'HR Manager' : currentEmpName,
      senderEmail: viewRole === 'hr' ? 'hr@abctraders.com' : currentEmpEmail,
      timestamp: dayjs().format('hh:mm A'),
      message: chatInputText.trim(),
    };

    setQueries((prev) =>
      prev.map((q) =>
        q.id === activeTicket.id
          ? {
            ...q,
            messages: [...q.messages, newMsg],
          }
          : q
      )
    );

    setChatInputText('');
    message.success('Message sent in project query thread!');
  };

  const handleCreateNewQuery = () => {
    if (!newQueryTopic.trim() || !newQueryMessage.trim()) {
      message.error('Please enter topic and doubt description');
      return;
    }

    const newTicket: ProjectQueryTicket = {
      id: `QRY-${Date.now().toString().slice(-3)}`,
      projectOrTopic: newQueryTopic.trim(),
      empId: currentEmpId,
      empName: currentEmpName,
      empEmail: currentEmpEmail,
      status: 'Open',
      createdAt: dayjs().format('YYYY-MM-DD hh:mm A'),
      messages: [
        {
          id: `msg-${Date.now()}`,
          senderRole: viewRole === 'hr' ? 'HR' : 'Employee',
          senderName: viewRole === 'hr' ? 'HR Manager' : currentEmpName,
          senderEmail: viewRole === 'hr' ? 'hr@abctraders.com' : currentEmpEmail,
          timestamp: dayjs().format('hh:mm A'),
          message: newQueryMessage.trim(),
        },
      ],
    };

    setQueries([newTicket, ...queries]);
    setSelectedTicketId(newTicket.id);
    setNewQueryTopic('');
    setNewQueryMessage('');
    setIsNewQueryModalOpen(false);
    message.success(`New project doubt thread ${newTicket.id} opened for communication!`);
  };

  // --------------------------------------------------------------------------
  // EMPLOYEE APPLY LEAVE
  // --------------------------------------------------------------------------
  const handleEmployeeApplyLeave = (values: any) => {
    const days = values.dates ? values.dates[1].diff(values.dates[0], 'day') + 1 : 1;
    const newLeave: EmployeeLeaveRequest = {
      id: `LV-${Date.now().toString().slice(-4)}`,
      empId: currentEmpId,
      empName: currentEmpName,
      empEmail: currentEmpEmail,
      leaveType: values.leaveType,
      startDate: values.dates ? values.dates[0].format('YYYY-MM-DD') : todayDateStr,
      endDate: values.dates ? values.dates[1].format('YYYY-MM-DD') : todayDateStr,
      days,
      reason: values.reason,
      status: 'Pending',
      appliedOn: todayDateStr,
    };

    setLeaves([newLeave, ...leaves]);
    message.success(`Leave request for ${days} day(s) submitted to HR Manager!`);
    setIsApplyLeaveModal(false);
    leaveForm.resetFields();
  };

  // --------------------------------------------------------------------------
  // FILTERED ATTENDANCE TABLE (HR VIEW)
  // --------------------------------------------------------------------------
  const filtered = records.filter((r) => {
    if (activeTab === 'daily') return true;
    if (activeTab === 'late') return r.status === 'Late';
    if (activeTab === 'absent') return r.status === 'Absent';
    if (activeTab === 'onleave') return r.status === 'On Leave';
    if (activeTab === 'overtime') return r.overtime !== '0.0 hrs' && r.overtime !== '0 hrs';
    return true;
  });

  const columns: ColumnsType<AttendanceRecord> = [
    {
      title: 'Emp ID',
      dataIndex: 'empId',
      key: 'empId',
      width: 100,
      render: (t: string) => <Text strong style={{ color: '#6E56CF', fontFamily: 'monospace' }}>{t}</Text>,
    },
    {
      title: 'Employee Name & Gmail',
      dataIndex: 'name',
      key: 'name',
      width: 200,
      render: (name: string, r: AttendanceRecord) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <Avatar size={32} style={{ backgroundColor: '#EEF2FF', color: '#6E56CF', fontWeight: 700, fontSize: 13 }}>
            {name.charAt(0)}
          </Avatar>
          <div>
            <div style={{ fontWeight: 700, color: '#0F172A', fontSize: 13.5 }}>{name}</div>
            <div style={{ fontSize: 11, color: '#64748B', display: 'flex', alignItems: 'center', gap: 3 }}>
              <Mail size={11} color="#94A3B8" /> {r.email}
            </div>
            {r.isPunchedIn && (
              <div style={{ fontSize: 10.5, color: '#10B981', fontWeight: 700, marginTop: 1 }}>
                ● Active Punch Session
              </div>
            )}
          </div>
        </div>
      ),
    },
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      width: 110,
    },
    {
      title: 'Punch In',
      dataIndex: 'checkIn',
      key: 'checkIn',
      width: 105,
      render: (t) => (
        <span style={{ fontWeight: 600, color: t !== '--:--' ? '#0F172A' : '#94A3B8' }}>{t}</span>
      ),
    },
    {
      title: 'Punch Out',
      dataIndex: 'checkOut',
      key: 'checkOut',
      width: 105,
      render: (t) => (
        <span style={{ fontWeight: 600, color: t !== '--:--' ? '#0F172A' : '#94A3B8' }}>{t}</span>
      ),
    },
    {
      title: 'Lunch Break Time',
      key: 'lunchBreakMins',
      width: 135,
      render: (_, r) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <Utensils size={13} color="#F59E0B" />
            <span style={{ fontWeight: 700, color: '#D97706' }}>{r.lunchBreakMins} mins</span>
          </div>
          {r.isOnLunch && (
            <span style={{ fontSize: 10, color: '#EF4444', fontWeight: 800 }}>● Currently Eating</span>
          )}
        </div>
      ),
    },
    {
      title: 'Tea Break Time',
      key: 'teaBreakMins',
      width: 130,
      render: (_, r) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <Coffee size={13} color="#6366F1" />
            <span style={{ fontWeight: 700, color: '#4F46E5' }}>{r.teaBreakMins} mins</span>
          </div>
          {r.isOnBreak && (
            <span style={{ fontSize: 10, color: '#6366F1', fontWeight: 800 }}>● On Tea Break</span>
          )}
        </div>
      ),
    },
    {
      title: 'Total Breaks',
      key: 'totalBreakMins',
      width: 115,
      render: (_, r) => (
        <Tag color="orange" style={{ fontWeight: 800, borderRadius: 6 }}>
          {r.totalBreakMins} mins
        </Tag>
      ),
    },
    {
      title: 'Calculated Net Time',
      key: 'netHours',
      width: 140,
      render: (_, r) => (
        <div>
          <div style={{ fontWeight: 800, color: '#10B981', fontSize: 14 }}>{r.netHours}</div>
          <div style={{ fontSize: 10.5, color: '#94A3B8' }}>Gross: {r.grossHours}</div>
        </div>
      ),
    },
    {
      title: 'Overtime (OT)',
      dataIndex: 'overtime',
      key: 'overtime',
      width: 130,
      render: (ot: string) => {
        const otNum = parseFloat(ot) || 0;
        const hasOt = otNum > 0;
        return (
          <div>
            <Tag
              color={hasOt ? 'purple' : 'default'}
              style={{
                fontWeight: 800,
                fontSize: 12,
                borderRadius: 6,
                padding: '2px 8px',
                border: hasOt ? '1px solid #C4B5FD' : '1px solid #E2E8F0',
                backgroundColor: hasOt ? '#F5F3FF' : '#F8FAFC',
                color: hasOt ? '#6E56CF' : '#64748B',
              }}
            >
              {hasOt ? `+${ot}` : '0.0 hrs'}
            </Tag>
            {hasOt && (
              <div style={{ fontSize: 10.5, color: '#7C3AED', fontWeight: 600, marginTop: 2 }}>
                Overtime Verified
              </div>
            )}
          </div>
        );
      },
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 105,
      render: (st: string) => {
        const color =
          st === 'Present'
            ? 'success'
            : st === 'Late'
              ? 'warning'
              : st === 'Absent'
                ? 'error'
                : 'purple';
        return <Tag color={color} style={{ fontWeight: 700, borderRadius: 6 }}>{st}</Tag>;
      },
    },
    {
      title: 'Capture Mode',
      dataIndex: 'source',
      key: 'source',
      width: 130,
      render: (s: string) => (
        <Tag color={s === 'HR Manual Entry' ? 'blue' : s === 'Web Portal' ? 'cyan' : 'default'}>
          {s}
        </Tag>
      ),
    },
  ];

  // Employee's own attendance table columns
  const employeeAttendanceColumns: ColumnsType<AttendanceRecord> = [
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      width: 120,
      render: (d: string) => (
        <span style={{ fontWeight: 700, color: '#0F172A' }}>
          {d} {d === todayDateStr && <Tag color="blue" style={{ marginLeft: 4, fontSize: 10 }}>Today</Tag>}
        </span>
      ),
    },
    {
      title: 'Punch In',
      dataIndex: 'checkIn',
      key: 'checkIn',
      width: 110,
      render: (t) => (
        <span style={{ fontWeight: 700, color: t !== '--:--' ? '#10B981' : '#94A3B8' }}>{t}</span>
      ),
    },
    {
      title: 'Punch Out',
      dataIndex: 'checkOut',
      key: 'checkOut',
      width: 110,
      render: (t) => (
        <span style={{ fontWeight: 700, color: t !== '--:--' ? '#EF4444' : '#94A3B8' }}>{t}</span>
      ),
    },
    {
      title: 'Lunch Break',
      dataIndex: 'lunchBreakMins',
      key: 'lunchBreakMins',
      width: 120,
      render: (m: number) => (
        <span style={{ color: '#D97706', fontWeight: 600 }}>{m} mins</span>
      ),
    },
    {
      title: 'Tea Break',
      dataIndex: 'teaBreakMins',
      key: 'teaBreakMins',
      width: 110,
      render: (m: number) => (
        <span style={{ color: '#4F46E5', fontWeight: 600 }}>{m} mins</span>
      ),
    },
    {
      title: 'Total Break',
      dataIndex: 'totalBreakMins',
      key: 'totalBreakMins',
      width: 110,
      render: (m: number) => (
        <Tag color="orange" style={{ fontWeight: 700 }}>{m} mins</Tag>
      ),
    },
    {
      title: 'Gross Hours',
      dataIndex: 'grossHours',
      key: 'grossHours',
      width: 115,
      render: (gh: string) => (
        <span style={{ fontWeight: 700, color: '#475569' }}>{gh || '--'}</span>
      ),
    },
    {
      title: 'Net Work Hours',
      dataIndex: 'netHours',
      key: 'netHours',
      width: 130,
      render: (h: string) => (
        <span style={{ fontWeight: 800, color: '#10B981', fontSize: 13 }}>{h}</span>
      ),
    },
    {
      title: 'Overtime (OT)',
      dataIndex: 'overtime',
      key: 'overtime',
      width: 125,
      render: (ot: string) => {
        const otNum = parseFloat(ot) || 0;
        const hasOt = otNum > 0;
        return (
          <Tag
            color={hasOt ? 'purple' : 'default'}
            style={{
              fontWeight: 800,
              fontSize: 11.5,
              borderRadius: 6,
              backgroundColor: hasOt ? '#F5F3FF' : '#F8FAFC',
              borderColor: hasOt ? '#C4B5FD' : '#E2E8F0',
              color: hasOt ? '#6E56CF' : '#64748B',
            }}
          >
            {hasOt ? `+${ot}` : '0.0 hrs'}
          </Tag>
        );
      },
    },
    {
      title: 'Mode',
      dataIndex: 'source',
      key: 'source',
      width: 110,
      render: (s: string) => (
        <Tag color={s === 'Biometric' ? 'cyan' : s === 'Web Portal' ? 'blue' : 'gold'} style={{ fontWeight: 600 }}>
          {s}
        </Tag>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (st: string) => {
        const color =
          st === 'Present'
            ? 'success'
            : st === 'Late'
              ? 'warning'
              : st === 'Absent'
                ? 'error'
                : 'purple';
        return <Tag color={color} style={{ fontWeight: 700 }}>{st}</Tag>;
      },
    },
  ];

  return (
    <div style={{ padding: '4px 0 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* 1. TOP HEADER ROW WITH VIEW SWITCHER */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: 14,
          border: '1px solid #E2E8F0',
          padding: '16px 22px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.02)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: '#EEF2FF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#6E56CF',
            }}
          >
            <Clock size={22} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h1 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: '#0F172A', letterSpacing: '-0.02em' }}>
                Attendance & Time Management
              </h1>
              <Tag color={viewRole === 'hr' ? 'purple' : 'blue'} style={{ fontWeight: 800, borderRadius: 10 }}>
                {viewRole === 'hr' ? 'HR Administrator Master View' : 'Employee Self-Service View'}
              </Tag>
            </div>
            <p style={{ margin: '2px 0 0', fontSize: 13, color: '#64748B' }}>
              Real-time synchronized punch logs, lunch/tea break timer deductions, and instant task assignment via Gmail
            </p>
          </div>
        </div>

        {/* Right Controls: Role Switcher & Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          {/* Quick View Toggle */}
          <div
            style={{
              background: '#F1F5F9',
              padding: '3px 4px',
              borderRadius: 10,
              display: 'flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <Button
              type={viewRole === 'hr' ? 'primary' : 'text'}
              size="small"
              onClick={() => setViewRole('hr')}
              style={{
                borderRadius: 7,
                fontWeight: 700,
                fontSize: 12,
                backgroundColor: viewRole === 'hr' ? '#6E56CF' : 'transparent',
                borderColor: viewRole === 'hr' ? '#6E56CF' : 'transparent',
              }}
            >
              HR Master View
            </Button>
            <Button
              type={viewRole === 'employee' ? 'primary' : 'text'}
              size="small"
              onClick={() => setViewRole('employee')}
              style={{
                borderRadius: 7,
                fontWeight: 700,
                fontSize: 12,
                backgroundColor: viewRole === 'employee' ? '#6E56CF' : 'transparent',
                borderColor: viewRole === 'employee' ? '#6E56CF' : 'transparent',
              }}
            >
              My Employee Login ({currentEmpName})
            </Button>
          </div>

          {viewRole === 'hr' ? (
            <Space>
              <Button
                type="primary"
                style={{
                  background: '#2563EB',
                  borderColor: '#1D4ED8',
                  fontWeight: 700,
                  fontSize: 12.5,
                  borderRadius: 8,
                }}
                icon={<ArrowRight size={14} />}
                onClick={() => {
                  window.location.hash = '#/app/hr/payroll';
                  message.info('Opening Integrated Payroll & Drafts Management');
                }}
              >
                Payroll Drafts & Payout
              </Button>
              <Button
                icon={<CheckSquare size={14} />}
                onClick={() => navigate('/app/hr/tasks')}
                style={{
                  borderRadius: 8,
                  fontWeight: 700,
                  fontSize: 12.5,
                  color: '#4F46E5',
                  borderColor: '#C7D2FE',
                }}
              >
                Task Management &rarr;
              </Button>
              <Button
                type="primary"
                icon={<Plus size={15} />}
                onClick={() => setIsHrManualModal(true)}
                style={{
                  backgroundColor: '#6E56CF',
                  borderColor: '#6E56CF',
                  fontWeight: 700,
                  fontSize: 12.5,
                  borderRadius: 8,
                }}
              >
                HR Manual Attendance
              </Button>
            </Space>
          ) : (
            <Button
              type="primary"
              icon={<Calendar size={14} />}
              onClick={() => setIsApplyLeaveModal(true)}
              style={{
                backgroundColor: '#6E56CF',
                borderColor: '#6E56CF',
                fontWeight: 700,
                fontSize: 12.5,
                borderRadius: 8,
              }}
            >
              Apply Leave Request
            </Button>
          )}
        </div>
      </div>

      {/* ==================================================================== */}
      {/* SECTION A: HR ADMINISTRATOR MASTER VIEW                              */}
      {/* ==================================================================== */}
      {viewRole === 'hr' && (
        <>
          {/* KPI STAT CARDS */}
          <Row gutter={[16, 16]}>
            <Col xs={12} sm={4} lg={4}>
              <Card bordered={false} style={{ borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
                <Statistic
                  title={<span style={{ fontSize: 11.5, fontWeight: 700, color: '#64748B' }}>PRESENT</span>}
                  value={records.filter((r) => r.status === 'Present').length}
                  prefix={<CheckCircle size={15} color="#10B981" />}
                  valueStyle={{ color: '#10B981', fontWeight: 800, fontSize: 24 }}
                />
                <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 4 }}>
                  Punched In / Marked
                </div>
              </Card>
            </Col>
            <Col xs={12} sm={5} lg={5}>
              <Card bordered={false} style={{ borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
                <Statistic
                  title={<span style={{ fontSize: 11.5, fontWeight: 700, color: '#7C3AED' }}>OVERTIME TRACKED</span>}
                  value={records.filter((r) => parseFloat(r.overtime) > 0).length}
                  suffix={
                    <span style={{ fontSize: 13, color: '#7C3AED', fontWeight: 700 }}>
                      ({records.reduce((acc, r) => acc + (parseFloat(r.overtime) || 0), 0).toFixed(1)}h total)
                    </span>
                  }
                  prefix={<Timer size={15} color="#7C3AED" />}
                  valueStyle={{ color: '#7C3AED', fontWeight: 800, fontSize: 24 }}
                />
                <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 4 }}>
                  Staff working overtime
                </div>
              </Card>
            </Col>
            <Col xs={12} sm={5} lg={5}>
              <Card bordered={false} style={{ borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
                <Statistic
                  title={<span style={{ fontSize: 11.5, fontWeight: 700, color: '#64748B' }}>ON BREAK / LUNCH</span>}
                  value={records.filter((r) => r.isOnLunch || r.isOnBreak).length}
                  prefix={<Utensils size={15} color="#F59E0B" />}
                  valueStyle={{ color: '#F59E0B', fontWeight: 800, fontSize: 24 }}
                />
                <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 4 }}>
                  Currently away on pause
                </div>
              </Card>
            </Col>
            <Col xs={12} sm={5} lg={5}>
              <Card bordered={false} style={{ borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
                <Statistic
                  title={<span style={{ fontSize: 11.5, fontWeight: 700, color: '#64748B' }}>ACTIVE TASKS</span>}
                  value={tasks.filter((t) => t.status === 'In Progress').length}
                  prefix={<CheckSquare size={15} color="#6E56CF" />}
                  valueStyle={{ color: '#6E56CF', fontWeight: 800, fontSize: 24 }}
                />
                <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 4 }}>
                  Assigned via Gmails
                </div>
              </Card>
            </Col>
            <Col xs={12} sm={5} lg={5}>
              <Card bordered={false} style={{ borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
                <Statistic
                  title={<span style={{ fontSize: 11.5, fontWeight: 700, color: '#64748B' }}>LEAVE APPLICATIONS</span>}
                  value={leaves.filter((l) => l.status === 'Pending').length}
                  prefix={<Calendar size={15} color="#EF4444" />}
                  valueStyle={{ color: '#EF4444', fontWeight: 800, fontSize: 24 }}
                />
                <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 4 }}>
                  Awaiting HR Approval
                </div>
              </Card>
            </Col>
          </Row>

          {/* MAIN HR REGISTER TABLE CARD */}
          <Card bordered={false} style={{ borderRadius: 14, boxShadow: '0 1px 4px rgba(0,0,0,0.03)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, gap: 12, width: '100%', minWidth: 0 }}>
              <div style={{ flex: 1, minWidth: 0, width: '100%', overflow: 'hidden' }}>
                <Tabs
                  activeKey={activeTab}
                  onChange={setActiveTab}
                  tabBarStyle={{ marginBottom: 0 }}
                  tabBarGutter={20}
                  items={[
                    { key: 'daily', label: 'Daily Master Register (HR View)' },
                    { key: 'late', label: 'Late Arrivals' },
                    { key: 'absent', label: 'Absentees' },
                    { key: 'onleave', label: 'On Leave' },
                    { key: 'overtime', label: 'Overtime Tracking' },
                    {
                      key: 'missing-punch',
                      label: (
                        <span>
                          Missing Punch Requests{' '}
                          <Badge
                            count={missingPunchRequests.filter((m) => m.status === 'Pending HR Review').length}
                            style={{ backgroundColor: '#EF4444', marginLeft: 4 }}
                          />
                        </span>
                      ),
                    },
                  ]}
                  style={{ marginBottom: 0, width: '100%' }}
                />
              </div>

              <Space>
                <Button
                  icon={<User size={14} />}
                  onClick={() => navigate('/app/hr/employees')}
                  style={{ fontWeight: 700, color: '#4F46E5', borderColor: '#C7D2FE', borderRadius: 8, flexShrink: 0, height: 36 }}
                >
                  Employee Directory &rarr;
                </Button>
                <Button
                  icon={<CheckSquare size={14} />}
                  onClick={() => navigate('/app/hr/tasks')}
                  style={{ fontWeight: 700, color: '#6E56CF', borderColor: '#C4B5FD', borderRadius: 8, flexShrink: 0, height: 36 }}
                >
                  Task Management &rarr;
                </Button>
              </Space>
            </div>

            {activeTab === 'missing-punch' ? (
              /* HR MISSING PUNCH REQUESTS & CORRECTION APPROVAL DESK */
              <div style={{ padding: '6px 0' }}>
                <div style={{ marginBottom: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#0F172A', display: 'flex', alignItems: 'center', gap: 8 }}>
                      <AlertTriangle size={18} color="#EF4444" />
                      <span>Missing Punch Approvals & Attendance Regularization</span>
                    </h3>
                    <p style={{ margin: '3px 0 0', fontSize: 12.5, color: '#64748B' }}>
                      Employees past scheduled shift end (06:30 PM / 07:00 PM grace) submit reason explanations here for HR audit and payroll hours confirmation.
                    </p>
                  </div>
                  <Tag color="red" style={{ fontWeight: 800, padding: '4px 12px', borderRadius: 20 }}>
                    {missingPunchRequests.filter(m => m.status === 'Pending HR Review').length} Pending HR Review
                  </Tag>
                </div>

                <Table
                  dataSource={missingPunchRequests}
                  rowKey="id"
                  pagination={{ pageSize: 8 }}
                  columns={[
                    {
                      title: 'Request ID',
                      dataIndex: 'id',
                      key: 'id',
                      render: (id) => <span style={{ fontWeight: 800, color: '#6E56CF', fontFamily: 'monospace' }}>{id}</span>,
                    },
                    {
                      title: 'Employee Details',
                      key: 'emp',
                      render: (_, r) => (
                        <div>
                          <div style={{ fontWeight: 700, color: '#0F172A' }}>{r.empName}</div>
                          <div style={{ fontSize: 11, color: '#64748B' }}>{r.empId} &bull; {r.department}</div>
                        </div>
                      ),
                    },
                    {
                      title: 'Shift Timings',
                      key: 'shift',
                      render: (_, r) => (
                        <div>
                          <div style={{ fontSize: 12 }}>In: <strong style={{ color: '#059669' }}>{r.actualPunchIn}</strong></div>
                          <div style={{ fontSize: 12 }}>Shift End: <strong style={{ color: '#DC2626' }}>{r.scheduledPunchOut}</strong></div>
                        </div>
                      ),
                    },
                    {
                      title: 'Reason Category',
                      dataIndex: 'reasonCategory',
                      key: 'reasonCategory',
                      render: (cat) => (
                        <Tag color={cat === 'Working Overtime' ? 'purple' : cat === 'Emergency Work' ? 'volcano' : 'blue'} style={{ fontWeight: 700 }}>
                          {cat}
                        </Tag>
                      ),
                    },
                    {
                      title: 'Employee Explanation',
                      dataIndex: 'explanation',
                      key: 'explanation',
                      render: (exp) => (
                        <div style={{ maxWidth: 260, fontSize: 12, color: '#334155' }}>
                          "{exp}"
                        </div>
                      ),
                    },
                    {
                      title: 'Submitted At',
                      key: 'submitted',
                      render: (_, r) => (
                        <span style={{ fontSize: 11.5, color: '#64748B' }}>
                          {r.attendanceDate} {r.submittedAt}
                        </span>
                      ),
                    },
                    {
                      title: 'Status',
                      dataIndex: 'status',
                      key: 'status',
                      render: (st) => (
                        <Tag
                          color={st === 'Approved' ? 'green' : st === 'Rejected' ? 'red' : 'gold'}
                          style={{ fontWeight: 800 }}
                        >
                          {st}
                        </Tag>
                      ),
                    },
                    {
                      title: 'Actions',
                      key: 'actions',
                      render: (_, r) => (
                        <Space>
                          {r.status === 'Pending HR Review' ? (
                            <Button
                              type="primary"
                              size="small"
                              onClick={() => {
                                setSelectedMissingRequest(r);
                                setHrReviewPunchOutTime(r.scheduledPunchOut || '06:30 PM');
                                setHrReviewRemarks('');
                                setIsHrMissingReviewModalOpen(true);
                              }}
                              style={{ backgroundColor: '#6E56CF', borderColor: '#6E56CF', fontWeight: 700 }}
                            >
                              Review & Approve
                            </Button>
                          ) : (
                            <Button
                              size="small"
                              onClick={() => {
                                setSelectedMissingRequest(r);
                                setHrReviewPunchOutTime(r.actualPunchOut || r.scheduledPunchOut);
                                setHrReviewRemarks(r.hrRemarks || '');
                                setIsHrMissingReviewModalOpen(true);
                              }}
                            >
                              View Audit
                            </Button>
                          )}
                        </Space>
                      ),
                    },
                  ]}
                />
              </div>
            ) : (
              <Table
                dataSource={filtered}
                columns={columns}
                pagination={{ pageSize: 8 }}
                scroll={{ x: 1250 }}
              />
            )}
          </Card>
        </>
      )}

      {/* ==================================================================== */}
      {/* SECTION B: EMPLOYEE SELF-SERVICE LOGIN PORTAL                        */}
      {/* ==================================================================== */}
      {viewRole === 'employee' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Missing Punch Active Alert Banner (If Punched In and time >= 07:00 PM without punch out) */}
          {myAttendance.isPunchedIn && (
            <div
              style={{
                borderRadius: 14,
                backgroundColor: '#FFF1F2',
                border: '1.5px solid #FECDD3',
                padding: '14px 18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 36, height: 36, borderRadius: '50%', backgroundColor: '#FEE2E2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <AlertTriangle size={19} color="#DC2626" />
                </div>
                <div>
                  <div style={{ fontWeight: 800, color: '#991B1B', fontSize: 13.5 }}>
                    Smart Shift Policy: Scheduled Shift Ended at 06:30 PM
                  </div>
                  <div style={{ fontSize: 12, color: '#7F1D1D' }}>
                    Scheduled punch-out is 06:30 PM (Grace limit 07:00 PM). If you are working overtime, on client duty, or forgot to punch out, submit your reason for HR approval.
                  </div>
                </div>
              </div>
              <Space>
                <Button
                  danger
                  type="primary"
                  onClick={() => setIsMissingPunchModalOpen(true)}
                  style={{ fontWeight: 800, borderRadius: 8 }}
                >
                  Submit Missing Punch Reason
                </Button>
                <Button
                  onClick={() => setIsDedicatedPunchModalOpen(true)}
                  style={{ fontWeight: 700, borderRadius: 8, borderColor: '#DC2626', color: '#DC2626' }}
                >
                  Punch Out Screen
                </Button>
              </Space>
            </div>
          )}

          {/* 1. ULTRA-PREMIUM MODERN ATTENDANCE & PUNCH DASHBOARD (MATCHING BRANDED SUITE) */}
          <div
            style={{
              borderRadius: 24,
              background: 'linear-gradient(135deg, #F3EDFF 0%, #FAF7FF 40%, #EDE9FE 100%)',
              border: '1.5px solid rgba(224, 215, 255, 0.8)',
              boxShadow: '0 16px 40px -10px rgba(110, 86, 207, 0.12), 0 4px 16px rgba(15, 23, 42, 0.03)',
              padding: '24px 28px',
              position: 'relative',
              overflow: 'hidden',
              marginBottom: 20,
            }}
          >
            {/* Top Bar inside Card: Company Pill & User Actions */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 12,
                marginBottom: 20,
              }}
            >
              {/* Company Branding Pill */}
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  backgroundColor: '#FFFFFF',
                  padding: '7px 18px',
                  borderRadius: 24,
                  boxShadow: '0 2px 10px rgba(110, 86, 207, 0.08)',
                  border: '1px solid #E8E0FF',
                  cursor: 'pointer',
                }}
              >
                <div
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 6,
                    backgroundColor: '#EEF2FF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#4F46E5',
                  }}
                >
                  <Building size={14} />
                </div>
                <span style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13.5 }}>
                  Sundaram Textiles Pvt Ltd
                </span>
                <span style={{ fontSize: 10, color: '#6B7280' }}>▼</span>
              </div>

              {/* Right Mini Action Badges */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    backgroundColor: '#FFFFFF',
                    padding: '4px 12px',
                    borderRadius: 20,
                    boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
                    border: '1px solid #E8E0FF',
                  }}
                >
                  <span style={{ fontSize: 14 }}>☀️</span>
                  <span style={{ fontSize: 14 }}>🌙</span>
                  <span style={{ fontSize: 14 }}>🎨</span>
                </div>

                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    backgroundColor: '#FFFFFF',
                    padding: '4px 14px',
                    borderRadius: 20,
                    boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
                    border: '1px solid #E8E0FF',
                  }}
                >
                  <div
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: '50%',
                      backgroundColor: '#6E56CF',
                      color: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                      fontSize: 11,
                    }}
                  >
                    {currentEmpName.slice(0, 2).toUpperCase()}
                  </div>
                  <span style={{ fontWeight: 750, color: '#1E1B4B', fontSize: 12.5 }}>
                    {currentEmpName}
                  </span>
                  <span style={{ fontSize: 9, color: '#6B7280' }}>▼</span>
                </div>
              </div>
            </div>

            {/* Main Middle Row: Left Profile Greeting + Right Attendance Actions Glassmorphic Box */}
            <Row gutter={[28, 20]} align="middle">
              {/* LEFT PROFILE & GREETING */}
              <Col xs={24} lg={11}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                  {/* Round Avatar with Live Pulse Dot */}
                  <div style={{ position: 'relative', flexShrink: 0 }}>
                    <div
                      style={{
                        width: 90,
                        height: 90,
                        borderRadius: '50%',
                        backgroundColor: '#DDD6FE',
                        background: 'linear-gradient(135deg, #DDD6FE 0%, #C4B5FD 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 8px 24px rgba(110, 86, 207, 0.22)',
                        border: '3px solid #FFFFFF',
                        overflow: 'hidden',
                      }}
                    >
                      <User size={48} color="#5B21B6" />
                    </div>
                    {/* Live Status indicator */}
                    <span
                      style={{
                        position: 'absolute',
                        bottom: 3,
                        right: 3,
                        width: 18,
                        height: 18,
                        borderRadius: '50%',
                        backgroundColor: myAttendance.isPunchedIn ? '#10B981' : '#94A3B8',
                        border: '2.5px solid #FFFFFF',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                      }}
                    />
                  </div>

                  {/* Profile Details & Designation */}
                  <div>
                    <h1
                      style={{
                        margin: 0,
                        fontSize: 27,
                        fontWeight: 900,
                        color: '#1E1B4B',
                        letterSpacing: '-0.02em',
                      }}
                    >
                      {currentEmpName}
                    </h1>

                    <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span
                        style={{
                          backgroundColor: '#6E56CF',
                          color: '#FFFFFF',
                          padding: '3px 12px',
                          borderRadius: 16,
                          fontSize: 11.5,
                          fontWeight: 750,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                          boxShadow: '0 2px 6px rgba(110, 86, 207, 0.3)',
                        }}
                      >
                        <Briefcase size={12} />
                        {currentEmp.dept || 'Sales Executive'}
                      </span>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        fontSize: 12,
                        color: '#64748B',
                        marginTop: 10,
                        flexWrap: 'wrap',
                        fontWeight: 600,
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <User size={13} color="#6E56CF" /> {currentEmpId}
                      </span>
                      <span>|</span>
                      <span>Chennai HQ</span>
                      <span>|</span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Calendar size={13} color="#6E56CF" /> {dayjs().format('ddd, DD MMM YYYY')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Welcome Back Greeting Sub-card */}
                <div style={{ marginTop: 20 }}>
                  <h3 style={{ margin: 0, fontSize: 21, fontWeight: 900, color: '#1E1B4B' }}>
                    Welcome Back!
                  </h3>
                  <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748B', fontWeight: 500 }}>
                    Track your attendance and manage your work hours efficiently.
                  </p>
                  <div
                    style={{
                      width: 50,
                      height: 4,
                      borderRadius: 4,
                      background: 'linear-gradient(90deg, #6E56CF 0%, #A855F7 100%)',
                      marginTop: 8,
                    }}
                  />
                </div>
              </Col>

              {/* RIGHT ATTENDANCE ACTIONS GRID (6 TILES) */}
              <Col xs={24} lg={13}>
                <div
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: 22,
                    padding: '20px 22px',
                    boxShadow: '0 12px 30px -8px rgba(110, 86, 207, 0.12), 0 4px 12px rgba(15, 23, 42, 0.04)',
                    border: '1.5px solid #F1EDFD',
                  }}
                >
                  {/* Attendance Actions Header Bar with Today's Date */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: 16,
                      flexWrap: 'wrap',
                      gap: 8,
                    }}
                  >
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 8,
                        backgroundColor: '#4A329A',
                        color: '#FFFFFF',
                        padding: '6px 16px',
                        borderRadius: 14,
                        fontWeight: 800,
                        fontSize: 13,
                        boxShadow: '0 2px 8px rgba(74, 50, 154, 0.3)',
                      }}
                    >
                      <Clock size={15} />
                      <span>Attendance Actions</span>
                    </div>

                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        fontSize: 12,
                        color: '#475569',
                        fontWeight: 700,
                      }}
                    >
                      <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#10B981' }} />
                      <span>Today &bull; {dayjs().format('ddd, DD MMM YYYY')}</span>
                    </div>
                  </div>

                  {/* 6 Actions Grid (Punch In, Break, Lunch, Punch Out, Overtime, Logout) */}
                  <Row gutter={[12, 12]}>
                    {/* 1. Punch In Action Card */}
                    <Col xs={12} sm={8}>
                      <div
                        onClick={() => {
                          if (!myAttendance.isPunchedIn) handleEmployeePunchIn();
                        }}
                        style={{
                          backgroundColor: myAttendance.isPunchedIn ? '#F3EDFF' : '#F7F3FF',
                          border: myAttendance.isPunchedIn ? '1.5px solid #C4B5FD' : '1.5px solid #DDD6FE',
                          borderRadius: 16,
                          padding: '16px 12px',
                          textAlign: 'center',
                          cursor: myAttendance.isPunchedIn ? 'default' : 'pointer',
                          transition: 'all 0.2s ease',
                          height: '100%',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: '0 2px 6px rgba(110, 86, 207, 0.05)',
                        }}
                        onMouseEnter={(e) => {
                          if (!myAttendance.isPunchedIn) {
                            e.currentTarget.style.transform = 'translateY(-2px)';
                            e.currentTarget.style.boxShadow = '0 6px 16px rgba(110, 86, 207, 0.15)';
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!myAttendance.isPunchedIn) {
                            e.currentTarget.style.transform = 'translateY(0px)';
                            e.currentTarget.style.boxShadow = '0 2px 6px rgba(110, 86, 207, 0.05)';
                          }
                        }}
                      >
                        <div
                          style={{
                            width: 38,
                            height: 38,
                            borderRadius: 12,
                            backgroundColor: '#EDE9FE',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginBottom: 8,
                            color: '#6E56CF',
                          }}
                        >
                          <LogIn size={20} />
                        </div>
                        <div style={{ fontWeight: 850, fontSize: 14, color: '#1E1B4B' }}>
                          Punch In
                        </div>
                        <div style={{ fontSize: 11, color: '#64748B', marginTop: 2, fontWeight: 600 }}>
                          {myAttendance.isPunchedIn ? (
                            <span style={{ color: '#059669', fontWeight: 700 }}>In: {myAttendance.checkIn}</span>
                          ) : (
                            '09:00 AM – 06:00 PM'
                          )}
                        </div>
                      </div>
                    </Col>

                    {/* 2. Break Action Card */}
                    <Col xs={12} sm={8}>
                      <div
                        onClick={() => {
                          if (myAttendance.isPunchedIn) handleToggleTeaBreak();
                        }}
                        style={{
                          backgroundColor: myAttendance.isOnBreak ? '#EEF2FF' : '#F6F8FF',
                          border: myAttendance.isOnBreak ? '1.5px solid #818CF8' : '1.5px solid #E0E7FF',
                          borderRadius: 16,
                          padding: '16px 12px',
                          textAlign: 'center',
                          cursor: myAttendance.isPunchedIn ? 'pointer' : 'not-allowed',
                          transition: 'all 0.2s ease',
                          height: '100%',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: '0 2px 6px rgba(99, 102, 241, 0.05)',
                        }}
                        onMouseEnter={(e) => {
                          if (myAttendance.isPunchedIn) {
                            e.currentTarget.style.transform = 'translateY(-2px)';
                            e.currentTarget.style.boxShadow = '0 6px 16px rgba(99, 102, 241, 0.15)';
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (myAttendance.isPunchedIn) {
                            e.currentTarget.style.transform = 'translateY(0px)';
                            e.currentTarget.style.boxShadow = '0 2px 6px rgba(99, 102, 241, 0.05)';
                          }
                        }}
                      >
                        <div
                          style={{
                            width: 38,
                            height: 38,
                            borderRadius: 12,
                            backgroundColor: myAttendance.isOnBreak ? '#4F46E5' : '#E0E7FF',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginBottom: 8,
                            color: myAttendance.isOnBreak ? '#FFFFFF' : '#4F46E5',
                          }}
                        >
                          <Coffee size={20} />
                        </div>
                        <div style={{ fontWeight: 850, fontSize: 14, color: '#1E1B4B' }}>
                          Break
                        </div>
                        <div style={{ fontSize: 11, color: '#64748B', marginTop: 2, fontWeight: 600 }}>
                          {myAttendance.isOnBreak ? (
                            <span style={{ color: '#4F46E5', fontWeight: 800 }}>End ({formatBreakTime(breakElapsedSeconds)})</span>
                          ) : (
                            '(15 min)'
                          )}
                        </div>
                      </div>
                    </Col>

                    {/* 3. Lunch Action Card */}
                    <Col xs={12} sm={8}>
                      <div
                        onClick={() => {
                          if (myAttendance.isPunchedIn) handleToggleLunch();
                        }}
                        style={{
                          backgroundColor: myAttendance.isOnLunch ? '#FEF2F2' : '#FFFDF5',
                          border: myAttendance.isOnLunch ? '1.5px solid #F87171' : '1.5px solid #FDE68A',
                          borderRadius: 16,
                          padding: '16px 12px',
                          textAlign: 'center',
                          cursor: myAttendance.isPunchedIn ? 'pointer' : 'not-allowed',
                          transition: 'all 0.2s ease',
                          height: '100%',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: '0 2px 6px rgba(245, 158, 11, 0.05)',
                        }}
                        onMouseEnter={(e) => {
                          if (myAttendance.isPunchedIn) {
                            e.currentTarget.style.transform = 'translateY(-2px)';
                            e.currentTarget.style.boxShadow = '0 6px 16px rgba(245, 158, 11, 0.15)';
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (myAttendance.isPunchedIn) {
                            e.currentTarget.style.transform = 'translateY(0px)';
                            e.currentTarget.style.boxShadow = '0 2px 6px rgba(245, 158, 11, 0.05)';
                          }
                        }}
                      >
                        <div
                          style={{
                            width: 38,
                            height: 38,
                            borderRadius: 12,
                            backgroundColor: myAttendance.isOnLunch ? '#DC2626' : '#FEF3C7',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginBottom: 8,
                            color: myAttendance.isOnLunch ? '#FFFFFF' : '#B45309',
                          }}
                        >
                          <Utensils size={20} />
                        </div>
                        <div style={{ fontWeight: 850, fontSize: 14, color: '#1E1B4B' }}>
                          Lunch
                        </div>
                        <div style={{ fontSize: 11, color: '#64748B', marginTop: 2, fontWeight: 600 }}>
                          {myAttendance.isOnLunch ? (
                            <span style={{ color: '#DC2626', fontWeight: 800 }}>End ({formatBreakTime(breakElapsedSeconds)})</span>
                          ) : (
                            '(1 hr)'
                          )}
                        </div>
                      </div>
                    </Col>

                    {/* 4. Punch Out Action Card */}
                    <Col xs={12} sm={8}>
                      <div
                        onClick={() => {
                          if (myAttendance.isPunchedIn) handleEmployeePunchOut();
                        }}
                        style={{
                          backgroundColor: !myAttendance.isPunchedIn ? '#F8FAFC' : '#FAF5FF',
                          border: !myAttendance.isPunchedIn ? '1.5px solid #E2E8F0' : '1.5px solid #DDD6FE',
                          borderRadius: 16,
                          padding: '16px 12px',
                          textAlign: 'center',
                          cursor: myAttendance.isPunchedIn ? 'pointer' : 'not-allowed',
                          transition: 'all 0.2s ease',
                          height: '100%',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: '0 2px 6px rgba(110, 86, 207, 0.05)',
                        }}
                        onMouseEnter={(e) => {
                          if (myAttendance.isPunchedIn) {
                            e.currentTarget.style.transform = 'translateY(-2px)';
                            e.currentTarget.style.boxShadow = '0 6px 16px rgba(110, 86, 207, 0.15)';
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (myAttendance.isPunchedIn) {
                            e.currentTarget.style.transform = 'translateY(0px)';
                            e.currentTarget.style.boxShadow = '0 2px 6px rgba(110, 86, 207, 0.05)';
                          }
                        }}
                      >
                        <div
                          style={{
                            width: 38,
                            height: 38,
                            borderRadius: 12,
                            backgroundColor: '#EDE9FE',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginBottom: 8,
                            color: '#6E56CF',
                          }}
                        >
                          <LogIn size={20} style={{ transform: 'rotate(180deg)' }} />
                        </div>
                        <div style={{ fontWeight: 850, fontSize: 14, color: '#1E1B4B' }}>
                          Punch Out
                        </div>
                        <div style={{ fontSize: 11, color: '#64748B', marginTop: 2, fontWeight: 600 }}>
                          {myAttendance.checkOut !== '--:--' ? (
                            <span style={{ color: '#6E56CF', fontWeight: 700 }}>Out: {myAttendance.checkOut}</span>
                          ) : (
                            'End of Day'
                          )}
                        </div>
                      </div>
                    </Col>

                    {/* 5. Overtime Action Card */}
                    <Col xs={12} sm={8}>
                      <div
                        onClick={() => setIsDedicatedPunchModalOpen(true)}
                        style={{
                          backgroundColor: '#F0FDF4',
                          border: '1.5px solid #BBF7D0',
                          borderRadius: 16,
                          padding: '16px 12px',
                          textAlign: 'center',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                          height: '100%',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: '0 2px 6px rgba(16, 185, 129, 0.05)',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'translateY(-2px)';
                          e.currentTarget.style.boxShadow = '0 6px 16px rgba(16, 185, 129, 0.15)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'translateY(0px)';
                          e.currentTarget.style.boxShadow = '0 2px 6px rgba(16, 185, 129, 0.05)';
                        }}
                      >
                        <div
                          style={{
                            width: 38,
                            height: 38,
                            borderRadius: 12,
                            backgroundColor: '#DCFCE7',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginBottom: 8,
                            color: '#059669',
                          }}
                        >
                          <Clock size={20} />
                        </div>
                        <div style={{ fontWeight: 850, fontSize: 14, color: '#1E1B4B' }}>
                          Overtime
                        </div>
                        <div style={{ fontSize: 11, color: '#059669', marginTop: 2, fontWeight: 700 }}>
                          {parseFloat(myAttendance.overtime) > 0 ? `+${myAttendance.overtime}` : '(Optional)'}
                        </div>
                      </div>
                    </Col>

                    {/* 6. Logout / Finish Session Card */}
                    <Col xs={12} sm={8}>
                      <div
                        onClick={() => {
                          message.info('Session active. Track your attendance safely.');
                        }}
                        style={{
                          backgroundColor: '#FFF1F2',
                          border: '1.5px solid #FECDD3',
                          borderRadius: 16,
                          padding: '16px 12px',
                          textAlign: 'center',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                          height: '100%',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: '0 2px 6px rgba(244, 63, 94, 0.05)',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'translateY(-2px)';
                          e.currentTarget.style.boxShadow = '0 6px 16px rgba(244, 63, 94, 0.15)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'translateY(0px)';
                          e.currentTarget.style.boxShadow = '0 2px 6px rgba(244, 63, 94, 0.05)';
                        }}
                      >
                        <div
                          style={{
                            width: 38,
                            height: 38,
                            borderRadius: 12,
                            backgroundColor: '#FFE4E6',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginBottom: 8,
                            color: '#E11D48',
                          }}
                        >
                          <LogOut size={20} />
                        </div>
                        <div style={{ fontWeight: 850, fontSize: 14, color: '#1E1B4B' }}>
                          Logout
                        </div>
                        <div style={{ fontSize: 11, color: '#64748B', marginTop: 2, fontWeight: 600 }}>
                          Finish Session
                        </div>
                      </div>
                    </Col>
                  </Row>
                </div>
              </Col>
            </Row>
          </div>

          {/* 2. TODAY'S ATTENDANCE SUMMARY BOTTOM ROW (EXACTLY MATCHING USER SCREENSHOT) */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 22,
              padding: '20px 24px',
              border: '1.5px solid #F1EDFD',
              boxShadow: '0 8px 24px -4px rgba(110, 86, 207, 0.08)',
              marginBottom: 24,
            }}
          >
            {/* Header: Title and View Details Link */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 16,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Building size={17} color="#6E56CF" />
                <span style={{ fontWeight: 800, fontSize: 15, color: '#1E1B4B' }}>
                  Today's Attendance Summary
                </span>
              </div>

              <Button
                type="text"
                size="small"
                onClick={() => setIsDedicatedPunchModalOpen(true)}
                style={{
                  color: '#6E56CF',
                  fontWeight: 800,
                  fontSize: 12.5,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  backgroundColor: '#F5F3FF',
                  borderRadius: 12,
                  padding: '4px 12px',
                  border: '1px solid #DDD6FE',
                }}
              >
                <span>View Details</span>
                <ArrowRight size={13} />
              </Button>
            </div>

            {/* 6 Metric Cards Row */}
            <Row gutter={[12, 12]}>
              {/* Card 1: Punch In */}
              <Col xs={12} sm={8} md={4}>
                <div
                  style={{
                    backgroundColor: '#F5F3FF',
                    border: '1px solid #DDD6FE',
                    borderRadius: 16,
                    padding: '14px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                  }}
                >
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 10,
                      backgroundColor: '#EDE9FE',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#6E56CF',
                      flexShrink: 0,
                    }}
                  >
                    <LogIn size={18} />
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 850, color: '#1E1B4B' }}>
                      {myAttendance.checkIn !== '--:--' ? myAttendance.checkIn : '09:12 AM'}
                    </div>
                    <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600 }}>
                      Punch In
                    </div>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 3,
                        fontSize: 9.5,
                        color: '#059669',
                        fontWeight: 800,
                        backgroundColor: '#DCFCE7',
                        padding: '1px 6px',
                        borderRadius: 10,
                        marginTop: 3,
                      }}
                    >
                      <CheckCircle2 size={10} />
                      {myAttendance.isPunchedIn ? 'Done' : 'Pending'}
                    </span>
                  </div>
                </div>
              </Col>

              {/* Card 2: Break */}
              <Col xs={12} sm={8} md={4}>
                <div
                  style={{
                    backgroundColor: '#EFF6FF',
                    border: '1px solid #BFDBFE',
                    borderRadius: 16,
                    padding: '14px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                  }}
                >
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 10,
                      backgroundColor: '#DBEAFE',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#2563EB',
                      flexShrink: 0,
                    }}
                  >
                    <Coffee size={18} />
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 850, color: '#1E1B4B' }}>
                      10:30 AM
                    </div>
                    <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600 }}>
                      Break
                    </div>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 3,
                        fontSize: 9.5,
                        color: '#2563EB',
                        fontWeight: 800,
                        backgroundColor: '#DBEAFE',
                        padding: '1px 6px',
                        borderRadius: 10,
                        marginTop: 3,
                      }}
                    >
                      <CheckCircle2 size={10} />
                      15 min
                    </span>
                  </div>
                </div>
              </Col>

              {/* Card 3: Lunch */}
              <Col xs={12} sm={8} md={4}>
                <div
                  style={{
                    backgroundColor: '#FFFBEB',
                    border: '1px solid #FDE68A',
                    borderRadius: 16,
                    padding: '14px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                  }}
                >
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 10,
                      backgroundColor: '#FEF3C7',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#D97706',
                      flexShrink: 0,
                    }}
                  >
                    <Utensils size={18} />
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 850, color: '#1E1B4B' }}>
                      01:00 PM
                    </div>
                    <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600 }}>
                      Lunch
                    </div>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 3,
                        fontSize: 9.5,
                        color: '#B45309',
                        fontWeight: 800,
                        backgroundColor: '#FEF3C7',
                        padding: '1px 6px',
                        borderRadius: 10,
                        marginTop: 3,
                      }}
                    >
                      <CheckCircle2 size={10} />
                      1 hr
                    </span>
                  </div>
                </div>
              </Col>

              {/* Card 4: Punch Out */}
              <Col xs={12} sm={8} md={4}>
                <div
                  style={{
                    backgroundColor: '#F5F3FF',
                    border: '1px solid #DDD6FE',
                    borderRadius: 16,
                    padding: '14px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                  }}
                >
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 10,
                      backgroundColor: '#EDE9FE',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#6E56CF',
                      flexShrink: 0,
                    }}
                  >
                    <LogIn size={18} style={{ transform: 'rotate(180deg)' }} />
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 850, color: '#1E1B4B' }}>
                      {myAttendance.checkOut !== '--:--' ? myAttendance.checkOut : '06:05 PM'}
                    </div>
                    <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600 }}>
                      Punch Out
                    </div>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 3,
                        fontSize: 9.5,
                        color: '#059669',
                        fontWeight: 800,
                        backgroundColor: '#DCFCE7',
                        padding: '1px 6px',
                        borderRadius: 10,
                        marginTop: 3,
                      }}
                    >
                      <CheckCircle2 size={10} />
                      {myAttendance.checkOut !== '--:--' ? 'Done' : 'Scheduled'}
                    </span>
                  </div>
                </div>
              </Col>

              {/* Card 5: Overtime */}
              <Col xs={12} sm={8} md={4}>
                <div
                  style={{
                    backgroundColor: '#ECFDF5',
                    border: '1px solid #A7F3D0',
                    borderRadius: 16,
                    padding: '14px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                  }}
                >
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 10,
                      backgroundColor: '#D1FAE5',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#059669',
                      flexShrink: 0,
                    }}
                  >
                    <Clock size={18} />
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 850, color: '#1E1B4B' }}>
                      {parseFloat(myAttendance.overtime) > 0 ? `${myAttendance.overtime} hrs` : '01:00 hrs'}
                    </div>
                    <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600 }}>
                      Overtime
                    </div>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 3,
                        fontSize: 9.5,
                        color: '#059669',
                        fontWeight: 800,
                        backgroundColor: '#DCFCE7',
                        padding: '1px 6px',
                        borderRadius: 10,
                        marginTop: 3,
                      }}
                    >
                      +1.0 hrs
                    </span>
                  </div>
                </div>
              </Col>

              {/* Card 6: Logout */}
              <Col xs={12} sm={8} md={4}>
                <div
                  style={{
                    backgroundColor: '#FFF1F2',
                    border: '1px solid #FECDD3',
                    borderRadius: 16,
                    padding: '14px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                  }}
                >
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 10,
                      backgroundColor: '#FFE4E6',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#E11D48',
                      flexShrink: 0,
                    }}
                  >
                    <LogOut size={18} />
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 850, color: '#1E1B4B' }}>
                      06:10 PM
                    </div>
                    <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600 }}>
                      Logout
                    </div>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 3,
                        fontSize: 9.5,
                        color: '#E11D48',
                        fontWeight: 800,
                        backgroundColor: '#FFE4E6',
                        padding: '1px 6px',
                        borderRadius: 10,
                        marginTop: 3,
                      }}
                    >
                      <CheckCircle2 size={10} />
                      Done
                    </span>
                  </div>
                </div>
              </Col>
            </Row>
          </div>

          {/* 2. EMPLOYEE OWN ATTENDANCE HISTORY TABLE (SHOWS TODAY'S PUNCH & PREVIOUS DAYS) */}
          <Card
            title={
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <CalendarDays size={18} color="#6E56CF" />
                  <span style={{ fontWeight: 800, fontSize: 15, color: '#0F172A' }}>
                    My Attendance History & Punch Register ({currentEmpName})
                  </span>
                </div>
                <Tag color="purple" style={{ fontWeight: 700 }}>
                  Emp ID: {currentEmpId}
                </Tag>
              </div>
            }
            bordered={false}
            style={{ borderRadius: 14, boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}
          >
            <Table
              dataSource={myAttendanceRecords}
              columns={employeeAttendanceColumns}
              pagination={false}
              scroll={{ x: 850 }}
            />
          </Card>

          {/* 3. LOWER SECTION: MY ASSIGNED TASKS (VIA GMAIL) & MY LEAVE REQUESTS */}
          <Row gutter={[16, 16]}>
            {/* MY LEAVE REQUESTS */}
            <Col xs={24}>
              <Card
                title={
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Calendar size={17} color="#6E56CF" />
                      <span style={{ fontWeight: 800, fontSize: 15, color: '#0F172A' }}>My Leave Requests</span>
                    </div>
                    <Button
                      type="link"
                      icon={<Plus size={13} />}
                      onClick={() => setIsApplyLeaveModal(true)}
                      style={{ fontWeight: 700, color: '#6E56CF', padding: 0 }}
                    >
                      Apply Leave
                    </Button>
                  </div>
                }
                bordered={false}
                style={{ borderRadius: 14, boxShadow: '0 1px 3px rgba(0,0,0,0.03)', height: '100%' }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {myLeaves.map((l) => (
                    <div
                      key={l.id}
                      style={{
                        padding: '12px 14px',
                        borderRadius: 10,
                        border: '1px solid #E2E8F0',
                        backgroundColor: '#F8FAFC',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 6,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontWeight: 700, color: '#0F172A', fontSize: 13 }}>
                          {l.leaveType} ({l.days} Day{l.days > 1 ? 's' : ''})
                        </span>
                        <Tag
                          color={l.status === 'Approved' ? 'green' : l.status === 'Pending' ? 'gold' : 'red'}
                          style={{ fontWeight: 700 }}
                        >
                          {l.status}
                        </Tag>
                      </div>
                      <div style={{ fontSize: 11.5, color: '#64748B' }}>
                        <span>Dates: <strong>{l.startDate}</strong> to <strong>{l.endDate}</strong></span>
                      </div>
                      <div style={{ fontSize: 11.5, color: '#475569', fontStyle: 'italic' }}>
                        "{l.reason}"
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </Col>
          </Row>

                  </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 1: HR MANUAL ATTENDANCE ENTRY                                  */}
      {/* ==================================================================== */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#0F172A', fontWeight: 800 }}>
            <Clock size={16} color="#6E56CF" />
            <span>HR Manual Attendance Entry & Time Logging</span>
          </div>
        }
        open={isHrManualModal}
        onCancel={() => setIsHrManualModal(false)}
        footer={null}
        destroyOnClose
      >
        <Form
          form={hrManualForm}
          layout="vertical"
          style={{ marginTop: 16 }}
          initialValues={{
            empId: 'EMP-001',
            name: 'Janani',
            date: dayjs(),
            checkIn: '09:00 AM',
            checkOut: '06:00 PM',
            lunchBreakMins: 45,
            teaBreakMins: 15,
            grossHours: 8.0,
            status: 'Present',
            overtime: 0,
          }}
          onFinish={handleHrManualSubmit}
        >
          <Row gutter={16}>
            <Col span={10}>
              <Form.Item label="Employee ID" name="empId" rules={[{ required: true }]}>
                <Select
                  options={COMPANY_EMPLOYEES.map((e) => ({
                    value: e.id,
                    label: `${e.id} (${e.name})`,
                  }))}
                  onChange={(val) => {
                    const found = COMPANY_EMPLOYEES.find((e) => e.id === val);
                    if (found) {
                      hrManualForm.setFieldValue('name', found.name);
                    }
                  }}
                />
              </Form.Item>
            </Col>
            <Col span={14}>
              <Form.Item label="Employee Name" name="name" rules={[{ required: true }]}>
                <Input readOnly />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Attendance Date" name="date" rules={[{ required: true }]}>
                <DatePicker style={{ width: '100%' }} format="DD-MM-YYYY" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Attendance Status" name="status" rules={[{ required: true }]}>
                <Select
                  options={[
                    { value: 'Present', label: 'Present' },
                    { value: 'Late', label: 'Late' },
                    { value: 'Half Day', label: 'Half Day' },
                    { value: 'On Leave', label: 'On Leave' },
                    { value: 'Absent', label: 'Absent' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Punch In Time" name="checkIn">
                <Input placeholder="09:00 AM" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Punch Out Time" name="checkOut">
                <Input placeholder="06:00 PM" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item label="Lunch Break (Mins)" name="lunchBreakMins">
                <Input type="number" placeholder="45" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Tea Break (Mins)" name="teaBreakMins">
                <Input type="number" placeholder="15" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Gross Hours" name="grossHours">
                <Input type="number" step="0.1" placeholder="8.0" />
              </Form.Item>
            </Col>
          </Row>

          <div
            style={{
              padding: '10px 14px',
              borderRadius: 8,
              backgroundColor: '#F8FAFC',
              border: '1px dashed #CBD5E1',
              marginBottom: 16,
              fontSize: 12,
              color: '#64748B',
            }}
          >
            💡 <strong>Automatic Timing Calculation:</strong> Total Break (Lunch + Tea) will be automatically deducted from Gross Hours to compute Net Working Hours.
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <Button onClick={() => setIsHrManualModal(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" style={{ backgroundColor: '#6E56CF', borderColor: '#6E56CF', fontWeight: 700 }}>
              Save HR Attendance
            </Button>
          </div>
        </Form>
      </Modal>

      {/* ==================================================================== */}
      {/* MODAL 3: EMPLOYEE APPLY LEAVE REQUEST                                */}
      {/* ==================================================================== */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#0F172A', fontWeight: 800 }}>
            <Calendar size={16} color="#6E56CF" />
            <span>Apply For Leave</span>
          </div>
        }
        open={isApplyLeaveModal}
        onCancel={() => setIsApplyLeaveModal(false)}
        footer={null}
        destroyOnClose
      >
        <Form
          form={leaveForm}
          layout="vertical"
          style={{ marginTop: 16 }}
          initialValues={{
            empName: `${currentEmpName} (${currentEmpEmail})`,
            leaveType: 'Casual Leave',
          }}
          onFinish={handleEmployeeApplyLeave}
        >
          <Form.Item label="Employee" name="empName">
            <Input readOnly disabled />
          </Form.Item>

          <Form.Item label="Leave Type" name="leaveType" rules={[{ required: true }]}>
            <Select
              options={[
                { value: 'Casual Leave', label: 'Casual Leave (CL) - Personal' },
                { value: 'Sick Leave', label: 'Sick Leave (SL) - Medical' },
                { value: 'Earned Leave', label: 'Earned Leave (EL) - Vacation' },
                { value: 'Compensatory Off', label: 'Compensatory Off' },
              ]}
            />
          </Form.Item>

          <Form.Item label="Leave Duration Dates" name="dates" rules={[{ required: true, message: 'Please select dates' }]}>
            <DatePicker.RangePicker style={{ width: '100%' }} format="DD-MM-YYYY" />
          </Form.Item>

          <Form.Item label="Reason for Leave" name="reason" rules={[{ required: true, message: 'Reason required' }]}>
            <Input.TextArea rows={3} placeholder="Please provide reason for taking leave..." />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
            <Button onClick={() => setIsApplyLeaveModal(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" style={{ backgroundColor: '#6E56CF', borderColor: '#6E56CF', fontWeight: 700 }}>
              Submit Leave Request
            </Button>
          </div>
        </Form>
      </Modal>

      {/* ==================================================================== */}
      {/* MODAL 4: BIOMETRIC FINGERPRINT SCANNER & HARDWARE VERIFICATION       */}
      {/* ==================================================================== */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#0F172A', fontWeight: 800 }}>
            <Fingerprint size={18} color="#4F46E5" />
            <span>Biometric Fingerprint Scanner • {biometricActionType === 'IN' ? 'Punch In' : 'Punch Out'}</span>
          </div>
        }
        open={isBiometricModalOpen}
        onCancel={() => {
          if (!biometricScanning) setIsBiometricModalOpen(false);
        }}
        footer={null}
        width={440}
        centered
        destroyOnClose
      >
        <div style={{ textAlign: 'center', padding: '20px 10px 10px' }}>
          {/* Biometric Sensor Visual Display */}
          <div
            onClick={!biometricScanning && !biometricSuccess ? handleStartBiometricScan : undefined}
            style={{
              width: 130,
              height: 130,
              borderRadius: '50%',
              backgroundColor: biometricSuccess ? '#ECFDF5' : biometricScanning ? '#EEF2FF' : '#F8FAFC',
              border: biometricSuccess ? '3px solid #10B981' : biometricScanning ? '3px solid #6366F1' : '3px dashed #CBD5E1',
              margin: '0 auto 18px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: biometricScanning || biometricSuccess ? 'default' : 'pointer',
              boxShadow: biometricScanning ? '0 0 25px rgba(99, 102, 241, 0.45)' : biometricSuccess ? '0 0 25px rgba(16, 185, 129, 0.45)' : 'none',
              transition: 'all 0.3s ease',
              position: 'relative',
            }}
          >
            {biometricSuccess ? (
              <ShieldCheck size={56} color="#10B981" />
            ) : (
              <Fingerprint
                size={58}
                color={biometricScanning ? '#4F46E5' : '#64748B'}
                style={{
                  animation: biometricScanning ? 'pulse 1s infinite alternate' : 'none',
                  transition: 'color 0.2s',
                }}
              />
            )}
          </div>

          <div style={{ fontSize: 16, fontWeight: 800, color: '#0F172A', marginBottom: 4 }}>
            {biometricSuccess ? 'Fingerprint Matched 100%' : biometricScanning ? 'Scanning Fingerprint...' : 'Place Finger on Sensor'}
          </div>

          <div style={{ fontSize: 12.5, color: '#64748B', maxWidth: 300, margin: '0 auto 20px', lineHeight: 1.4 }}>
            {biometricSuccess ? (
              <span style={{ color: '#059669', fontWeight: 700 }}>
                Identity Verified: {currentEmpName} ({currentEmp.id}). Recording {biometricActionType === 'IN' ? 'Punch In' : 'Punch Out'}...
              </span>
            ) : biometricScanning ? (
              'Reading biometric ridges & cross-verifying with employee database...'
            ) : (
              <span>Touch the sensor or click <strong>"Scan Fingerprint"</strong> to verify employee identity.</span>
            )}
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
            <Button
              disabled={biometricScanning}
              onClick={() => setIsBiometricModalOpen(false)}
              style={{ borderRadius: 8, height: 40, padding: '0 20px', fontWeight: 600 }}
            >
              Cancel
            </Button>
            <Button
              type="primary"
              loading={biometricScanning}
              disabled={biometricSuccess}
              onClick={handleStartBiometricScan}
              icon={<Fingerprint size={16} />}
              style={{
                borderRadius: 8,
                height: 40,
                padding: '0 24px',
                fontWeight: 800,
                backgroundColor: '#4F46E5',
                borderColor: '#4F46E5',
                boxShadow: '0 4px 12px rgba(79, 70, 229, 0.35)',
              }}
            >
              {biometricScanning ? 'Scanning...' : 'Scan Fingerprint'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* ==================================================================== */}
      {/* MODAL 5: EMPLOYEE UPDATE TASK PROGRESS & UPLOAD PROOF FILE           */}
      

      {/* ==================================================================== */}
      {/* MODAL 7: DEDICATED FULL ATTENDANCE PUNCH SCREEN                      */}
      {/* ==================================================================== */}
      <Modal
        title={null}
        open={isDedicatedPunchModalOpen}
        onCancel={() => setIsDedicatedPunchModalOpen(false)}
        footer={null}
        width={780}
        destroyOnClose
        styles={{ body: { padding: 0 } }}
      >
        <div style={{ borderRadius: 14, overflow: 'hidden', backgroundColor: '#FFFFFF' }}>
          {/* Header Banner */}
          <div
            style={{
              background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
              padding: '24px 28px',
              color: '#FFFFFF',
              position: 'relative',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 14 }}>
              <div>
                <span style={{ fontSize: 11.5, fontWeight: 700, textTransform: 'uppercase', color: '#94A3B8', letterSpacing: '0.08em' }}>
                  Universal ERP &bull; Smart Shift Punch Portal
                </span>
                <h2 style={{ margin: '4px 0 0', fontSize: 24, fontWeight: 800, color: '#FFFFFF' }}>
                  {currentEmpName}
                </h2>
                <div style={{ fontSize: 13, color: '#CBD5E1', marginTop: 2 }}>
                  Employee ID: <strong style={{ color: '#93C5FD' }}>{currentEmpId}</strong> &bull; Department: <strong>{currentEmp.dept}</strong> &bull; {currentEmp.role}
                </div>
              </div>

              {/* Live Wall Clock */}
              <div
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  borderRadius: 12,
                  padding: '8px 18px',
                  textAlign: 'right',
                }}
              >
                <div style={{ fontSize: 11, color: '#94A3B8', fontWeight: 600 }}>TODAY'S DATE & LIVE TIME</div>
                <div style={{ fontSize: 20, fontWeight: 900, fontFamily: 'monospace', color: '#38BDF8', letterSpacing: '1px' }}>
                  {liveCurrentTimeStr}
                </div>
                <div style={{ fontSize: 11, color: '#CBD5E1' }}>
                  {dayjs().format('dddd, DD MMMM YYYY')}
                </div>
              </div>
            </div>
          </div>

          <div style={{ padding: '24px 28px' }}>
            {/* Shift Timings & Policy Grid */}
            <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
              <Col xs={12} sm={6}>
                <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 10, padding: '12px 14px' }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Assigned Shift</div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: '#0F172A', marginTop: 3 }}>General Day Shift</div>
                  <div style={{ fontSize: 11, color: '#64748B' }}>09:00 AM - 06:30 PM</div>
                </div>
              </Col>
              <Col xs={12} sm={6}>
                <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 10, padding: '12px 14px' }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Actual Punch In</div>
                  <div style={{ fontSize: 16, fontWeight: 800, color: myAttendance.isPunchedIn ? '#059669' : '#94A3B8', marginTop: 3 }}>
                    {myAttendance.checkIn !== '--:--' ? myAttendance.checkIn : 'Not Punched In'}
                  </div>
                  <div style={{ fontSize: 11, color: '#64748B' }}>Server verified</div>
                </div>
              </Col>
              <Col xs={12} sm={6}>
                <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 10, padding: '12px 14px' }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Shift End & Grace</div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: '#DC2626', marginTop: 3 }}>06:30 PM (End)</div>
                  <div style={{ fontSize: 11, color: '#DC2626', fontWeight: 600 }}>07:00 PM Grace Limit</div>
                </div>
              </Col>
              <Col xs={12} sm={6}>
                <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 10, padding: '12px 14px' }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Attendance Status</div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: myAttendance.isPunchedIn ? '#10B981' : '#64748B', marginTop: 3 }}>
                    {myAttendance.isPunchedIn ? 'Present & Working' : myAttendance.status}
                  </div>
                  <div style={{ fontSize: 11, color: '#64748B' }}>Web Verified Session</div>
                </div>
              </Col>
            </Row>

            {/* Giant Live Working Shift Stopwatch Display */}
            <div
              style={{
                backgroundColor: myAttendance.isPunchedIn ? '#F0FDF4' : '#F8FAFC',
                border: myAttendance.isPunchedIn ? '2px solid #86EFAC' : '1px solid #E2E8F0',
                borderRadius: 16,
                padding: '24px 20px',
                textAlign: 'center',
                marginBottom: 24,
                boxShadow: myAttendance.isPunchedIn ? '0 6px 20px rgba(34, 197, 94, 0.12)' : 'none',
              }}
            >
              <div style={{ fontSize: 12, fontWeight: 800, color: myAttendance.isPunchedIn ? '#166534' : '#64748B', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>
                {myAttendance.isPunchedIn ? '● LIVE WORKING SESSION (NET TIME)' : 'SESSION STATUS: OFF DUTY'}
              </div>
              <div
                style={{
                  fontSize: 48,
                  fontWeight: 900,
                  fontFamily: 'monospace',
                  color: myAttendance.isPunchedIn ? '#15803D' : '#64748B',
                  letterSpacing: '3px',
                  lineHeight: 1.1,
                }}
              >
                {myAttendance.isPunchedIn && sessionSeconds > 0
                  ? formatBreakTime(sessionSeconds)
                  : myAttendance.isPunchedIn
                    ? '00:00:01'
                    : '00:00:00'}
              </div>
              <div style={{ fontSize: 12.5, color: '#64748B', marginTop: 8 }}>
                Total Breaks Tracked: <strong style={{ color: '#D97706' }}>{myAttendance.totalBreakMins || 0} mins</strong> &bull; Gross Hours: <strong>{myAttendance.grossHours}</strong> &bull; Net Calculated: <strong>{myAttendance.netHours}</strong>
              </div>
            </div>

            {/* Prominent Action Buttons */}
            <div style={{ display: 'flex', gap: 14, marginBottom: 16 }}>
              {!myAttendance.isPunchedIn ? (
                <button
                  type="button"
                  onClick={() => {
                    handleEmployeePunchIn();
                  }}
                  style={{
                    flex: 1,
                    height: 56,
                    borderRadius: 12,
                    backgroundColor: '#10B981',
                    color: '#FFFFFF',
                    border: 'none',
                    fontWeight: 900,
                    fontSize: 16,
                    letterSpacing: '0.04em',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 10,
                    boxShadow: '0 4px 16px rgba(16, 185, 129, 0.35)',
                    transition: 'all 0.2s',
                  }}
                >
                  <Play size={20} />
                  <span>RECORD PUNCH IN (09:00 AM SHIFT)</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    handleEmployeePunchOut();
                  }}
                  style={{
                    flex: 1,
                    height: 56,
                    borderRadius: 12,
                    backgroundColor: '#EF4444',
                    color: '#FFFFFF',
                    border: 'none',
                    fontWeight: 900,
                    fontSize: 16,
                    letterSpacing: '0.04em',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 10,
                    boxShadow: '0 4px 16px rgba(239, 68, 68, 0.35)',
                    transition: 'all 0.2s',
                  }}
                >
                  <Square size={20} />
                  <span>RECORD PUNCH OUT (06:30 PM SHIFT END)</span>
                </button>
              )}
            </div>

            {/* Break Controls Inside Dedicated Screen */}
            <div style={{ display: 'flex', gap: 12 }}>
              <Button
                disabled={!myAttendance.isPunchedIn || !!myAttendance.isOnBreak}
                onClick={() => handleToggleLunch()}
                style={{
                  flex: 1,
                  height: 42,
                  borderRadius: 8,
                  fontWeight: 700,
                  backgroundColor: myAttendance.isOnLunch ? '#DC2626' : '#FFFBEB',
                  color: myAttendance.isOnLunch ? '#FFFFFF' : '#B45309',
                  borderColor: myAttendance.isOnLunch ? '#B91C1C' : '#FDE68A',
                }}
              >
                <Utensils size={15} style={{ marginRight: 6 }} />
                {myAttendance.isOnLunch ? `End Lunch (${formatBreakTime(breakElapsedSeconds)})` : 'Start Lunch Break (1 Hr)'}
              </Button>

              <Button
                disabled={!myAttendance.isPunchedIn || !!myAttendance.isOnLunch}
                onClick={() => handleToggleTeaBreak()}
                style={{
                  flex: 1,
                  height: 42,
                  borderRadius: 8,
                  fontWeight: 700,
                  backgroundColor: myAttendance.isOnBreak ? '#4F46E5' : '#EEF2FF',
                  color: myAttendance.isOnBreak ? '#FFFFFF' : '#4338CA',
                  borderColor: myAttendance.isOnBreak ? '#4338CA' : '#C7D2FE',
                }}
              >
                <Coffee size={15} style={{ marginRight: 6 }} />
                {myAttendance.isOnBreak ? `End Tea (${formatBreakTime(breakElapsedSeconds)})` : 'Start Tea Break (15m)'}
              </Button>
            </div>
          </div>
        </div>
      </Modal>

      {/* ==================================================================== */}
      {/* MODAL 8: EMPLOYEE MISSING PUNCH OUT REASON SUBMISSION FORM           */}
      {/* ==================================================================== */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#DC2626', fontWeight: 800 }}>
            <AlertTriangle size={20} color="#DC2626" />
            <span>Missing Punch Out Reason Form (Shift Grace Expired)</span>
          </div>
        }
        open={isMissingPunchModalOpen}
        onCancel={() => {
          setIsMissingPunchModalOpen(false);
          setMissingPunchAlertDismissed(true);
        }}
        footer={null}
        destroyOnClose
        width={560}
      >
        <div style={{ paddingTop: 10 }}>
          <div
            style={{
              padding: '12px 16px',
              backgroundColor: '#FEF2F2',
              border: '1.5px solid #FCA5A5',
              borderRadius: 10,
              marginBottom: 16,
              fontSize: 13,
              color: '#991B1B',
              lineHeight: 1.5,
            }}
          >
            <strong>Attention {currentEmpName}:</strong> Your scheduled shift ended at <strong>06:30 PM</strong>, but your Punch Out is still missing as of <strong>07:00 PM</strong> grace expiration.
            <div style={{ marginTop: 4, color: '#7F1D1D', fontSize: 12 }}>
              Please select a valid reason category and provide details so HR can review and regularize your attendance for payroll.
            </div>
          </div>

          <Form
            form={missingPunchForm}
            layout="vertical"
            initialValues={{
              reasonCategory: 'Working Overtime',
            }}
            onFinish={handleSubmitMissingPunchReason}
          >
            <Row gutter={16}>
              <Col span={12}>
                <div style={{ fontSize: 12, color: '#64748B', marginBottom: 12 }}>
                  Employee: <strong style={{ color: '#0F172A' }}>{currentEmpName} ({currentEmpId})</strong>
                </div>
              </Col>
              <Col span={12}>
                <div style={{ fontSize: 12, color: '#64748B', marginBottom: 12, textAlign: 'right' }}>
                  Punch In: <strong style={{ color: '#059669' }}>{myAttendance.checkIn || '09:00 AM'}</strong>
                </div>
              </Col>
            </Row>

            <Form.Item
              label={<span style={{ fontWeight: 700, color: '#0F172A' }}>Reason Category</span>}
              name="reasonCategory"
              rules={[{ required: true, message: 'Please select a reason' }]}
            >
              <Select
                size="large"
                options={[
                  { value: 'Working Overtime', label: 'Working Overtime' },
                  { value: 'Client / Project Work', label: 'Client / Project Work' },
                  { value: 'Forgot to Punch Out', label: 'Forgot to Punch Out' },
                  { value: 'Emergency Work', label: 'Emergency Work' },
                  { value: 'Technical Issue', label: 'Technical Issue' },
                  { value: 'Other', label: 'Other' },
                ]}
              />
            </Form.Item>

            <Form.Item
              label={<span style={{ fontWeight: 700, color: '#0F172A' }}>Detailed Explanation</span>}
              name="explanation"
              rules={[{ required: true, message: 'Please provide detailed explanation for HR' }]}
            >
              <Input.TextArea
                rows={3}
                placeholder="Explain why you could not punch out at 06:30 PM or details of client / overtime work completed..."
                style={{ borderRadius: 8 }}
              />
            </Form.Item>

            <Form.Item
              label={<span style={{ fontWeight: 700, color: '#0F172A' }}>Supporting Document / Attachment Proof</span>}
              name="attachmentName"
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <Input
                  placeholder="E.g., Site Supervisor Signature / Client Ticket #8839"
                  style={{ borderRadius: 8 }}
                  value={missingPunchUploadedFile?.name}
                  onChange={(e) => {
                    if (e.target.value) {
                      setMissingPunchUploadedFile({ name: e.target.value, size: '1.2 MB' });
                    } else {
                      setMissingPunchUploadedFile(null);
                    }
                  }}
                />

                {/* Drag and Drop File Upload Area */}
                <AntUpload.Dragger
                  name="proofFile"
                  multiple={false}
                  showUploadList={false}
                  beforeUpload={(file: any) => {
                    setMissingPunchUploadedFile({
                      name: file.name,
                      size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
                    });
                    missingPunchForm.setFieldsValue({ attachmentName: file.name });
                    message.success(`File "${file.name}" attached successfully!`);
                    return false; // prevent server upload
                  }}
                  style={{
                    backgroundColor: '#F8FAFC',
                    border: '1.5px dashed #C7D2FE',
                    borderRadius: 12,
                    padding: '12px 10px',
                  }}
                >
                  <p className="ant-upload-drag-icon" style={{ marginBottom: 6 }}>
                    <Paperclip size={24} color="#6E56CF" />
                  </p>
                  <p style={{ margin: 0, fontWeight: 700, color: '#334155', fontSize: 13 }}>
                    Click or drag file here to attach proof
                  </p>
                  <p style={{ margin: 0, color: '#64748B', fontSize: 11.5 }}>
                    Supports PDF, PNG, JPG, DOCX (Max 10MB)
                  </p>
                </AntUpload.Dragger>

                {/* Display Selected / Attached File Pill */}
                {missingPunchUploadedFile && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      backgroundColor: '#EEF2FF',
                      border: '1px solid #C7D2FE',
                      padding: '8px 12px',
                      borderRadius: 8,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Paperclip size={15} color="#4F46E5" />
                      <span style={{ fontWeight: 700, color: '#312E81', fontSize: 12.5 }}>
                        {missingPunchUploadedFile.name}
                      </span>
                      <span style={{ color: '#6366F1', fontSize: 11 }}>
                        ({missingPunchUploadedFile.size})
                      </span>
                    </div>
                    <Button
                      size="small"
                      type="text"
                      danger
                      onClick={() => {
                        setMissingPunchUploadedFile(null);
                        missingPunchForm.setFieldsValue({ attachmentName: undefined });
                      }}
                      style={{ fontSize: 12, fontWeight: 700 }}
                    >
                      Remove
                    </Button>
                  </div>
                )}
              </div>
            </Form.Item>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
              <Button onClick={() => {
                setIsMissingPunchModalOpen(false);
                setMissingPunchAlertDismissed(true);
              }}>
                Dismiss Alert
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                style={{ backgroundColor: '#DC2626', borderColor: '#DC2626', fontWeight: 800 }}
              >
                Submit to HR for Review
              </Button>
            </div>
          </Form>
        </div>
      </Modal>

      {/* ==================================================================== */}
      {/* MODAL 9: HR MISSING PUNCH REVIEW & APPROVAL MODAL                    */}
      {/* ==================================================================== */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#0F172A', fontWeight: 800 }}>
            <ShieldCheck size={20} color="#6E56CF" />
            <span>HR Missing Punch Audit & Regularization</span>
          </div>
        }
        open={isHrMissingReviewModalOpen}
        onCancel={() => {
          setIsHrMissingReviewModalOpen(false);
          setSelectedMissingRequest(null);
        }}
        footer={null}
        destroyOnClose
        width={560}
      >
        {selectedMissingRequest && (
          <div style={{ paddingTop: 10 }}>
            <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 10, padding: '14px 16px', marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontWeight: 800, color: '#6E56CF' }}>{selectedMissingRequest.id}</span>
                <Tag color={selectedMissingRequest.status === 'Approved' ? 'green' : selectedMissingRequest.status === 'Rejected' ? 'red' : 'gold'}>
                  {selectedMissingRequest.status}
                </Tag>
              </div>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>
                {selectedMissingRequest.empName} ({selectedMissingRequest.empId}) &bull; {selectedMissingRequest.department}
              </div>
              <div style={{ fontSize: 12, color: '#64748B', marginTop: 4 }}>
                Attendance Date: <strong>{selectedMissingRequest.attendanceDate}</strong> &bull; Punch In: <strong>{selectedMissingRequest.actualPunchIn}</strong> &bull; Scheduled Out: <strong>{selectedMissingRequest.scheduledPunchOut}</strong>
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: '#475569', display: 'block', marginBottom: 4 }}>
                Reason Category & Employee Explanation:
              </label>
              <div style={{ padding: '10px 14px', backgroundColor: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 8, fontSize: 12.5, color: '#92400E' }}>
                <strong>[{selectedMissingRequest.reasonCategory}]</strong> {selectedMissingRequest.explanation}
              </div>
            </div>

            {selectedMissingRequest.status === 'Pending HR Review' ? (
              <div>
                <div style={{ marginBottom: 16 }}>
                  <label style={{ fontSize: 12, fontWeight: 700, color: '#0F172A', display: 'block', marginBottom: 6 }}>
                    Confirm Actual Punch Out Time:
                  </label>
                  <Select
                    style={{ width: '100%', height: 40 }}
                    value={hrReviewPunchOutTime}
                    onChange={setHrReviewPunchOutTime}
                    options={[
                      { value: '06:30 PM', label: '06:30 PM (Scheduled End)' },
                      { value: '07:00 PM', label: '07:00 PM (Grace Limit)' },
                      { value: '07:30 PM', label: '07:30 PM (+1 Hr Overtime)' },
                      { value: '08:00 PM', label: '08:00 PM (+1.5 Hrs Overtime)' },
                      { value: '08:30 PM', label: '08:30 PM (+2 Hrs Overtime)' },
                    ]}
                  />
                </div>

                <div style={{ marginBottom: 20 }}>
                  <label style={{ fontSize: 12, fontWeight: 700, color: '#0F172A', display: 'block', marginBottom: 6 }}>
                    HR Approver Remarks:
                  </label>
                  <Input.TextArea
                    rows={2}
                    value={hrReviewRemarks}
                    onChange={(e) => setHrReviewRemarks(e.target.value)}
                    placeholder="Enter approval note or overtime policy clarification..."
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                  <Button
                    danger
                    onClick={() => handleHrRejectMissingPunch(selectedMissingRequest, hrReviewRemarks)}
                  >
                    Reject Request
                  </Button>
                  <Button
                    type="primary"
                    onClick={() => handleHrApproveMissingPunch(selectedMissingRequest, hrReviewPunchOutTime, hrReviewRemarks)}
                    style={{ backgroundColor: '#10B981', borderColor: '#10B981', fontWeight: 800 }}
                  >
                    Approve & Update Attendance
                  </Button>
                </div>
              </div>
            ) : (
              <div>
                <div style={{ padding: '12px 14px', backgroundColor: '#F8FAFC', borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 12.5 }}>
                  <div><strong>Reviewed By:</strong> {selectedMissingRequest.reviewedBy} on {selectedMissingRequest.reviewedAt}</div>
                  <div style={{ marginTop: 4 }}><strong>HR Remarks:</strong> {selectedMissingRequest.hrRemarks}</div>
                  {selectedMissingRequest.actualPunchOut && (
                    <div style={{ marginTop: 4 }}><strong>Confirmed Punch Out:</strong> {selectedMissingRequest.actualPunchOut}</div>
                  )}
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
                  <Button onClick={() => setIsHrMissingReviewModalOpen(false)}>Close</Button>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};
