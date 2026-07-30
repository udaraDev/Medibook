export type Role = 'patient' | 'doctor' | 'admin'

export interface User {
  id: string
  name: string
  email: string
  role: Role
  dob?: string
  phone?: string
}

export interface Doctor {
  id: string
  name: string
  specialty: string
  fee: number
  slots: number
  availableSlots: number
}

export interface Appointment {
  id: string
  doctorName: string
  specialty: string
  date: string
  time: string
  slot: number
  status: 'booked' | 'completed' | 'cancelled'
}

export interface Prescription {
  id: string
  doctorName: string
  dateIssued: string
  diagnosis: string
  medications: string[]
  notes: string
}

export interface Session {
  id: string
  doctorId: string
  doctorName: string
  specialty: string
  date: string
  startTime: string
  endTime: string
  capacity: number
  booked: number
  status: 'open' | 'cancelled'
}

export interface QueuePatient {
  slot: number
  patientName: string
  dob: string
  status: 'booked' | 'completed'
}

export interface StaffMember {
  id: string
  name: string
  email: string
  role: 'doctor' | 'admin'
  specialty?: string
  regNo?: string
  fee?: number
  active: boolean
}

// Mock Demo Data
export const DEMO_DOCTORS: Doctor[] = [
  { id: 'd1', name: 'Dr. Sarah Chen', specialty: 'Cardiology', fee: 150, slots: 12, availableSlots: 5 },
  { id: 'd2', name: 'Dr. James Okafor', specialty: 'General Practice', fee: 80, slots: 15, availableSlots: 9 },
  { id: 'd3', name: 'Dr. Priya Sharma', specialty: 'Neurology', fee: 200, slots: 10, availableSlots: 3 },
  { id: 'd4', name: 'Dr. Marcus Webb', specialty: 'Orthopedics', fee: 175, slots: 8, availableSlots: 6 },
  { id: 'd5', name: 'Dr. Aisha Patel', specialty: 'Dermatology', fee: 120, slots: 12, availableSlots: 8 },
  { id: 'd6', name: 'Dr. Liu Wei', specialty: 'Pediatrics', fee: 95, slots: 16, availableSlots: 11 },
]

export const DEMO_APPOINTMENTS: Appointment[] = [
  { id: 'a1', doctorName: 'Dr. Sarah Chen', specialty: 'Cardiology', date: '2026-08-05', time: '10:00 AM', slot: 3, status: 'booked' },
  { id: 'a2', doctorName: 'Dr. James Okafor', specialty: 'General Practice', date: '2026-07-20', time: '02:00 PM', slot: 7, status: 'completed' },
  { id: 'a3', doctorName: 'Dr. Priya Sharma', specialty: 'Neurology', date: '2026-07-15', time: '11:00 AM', slot: 1, status: 'cancelled' },
  { id: 'a4', doctorName: 'Dr. Marcus Webb', specialty: 'Orthopedics', date: '2026-08-12', time: '09:00 AM', slot: 5, status: 'booked' },
]

export const DEMO_PRESCRIPTIONS: Prescription[] = [
  {
    id: 'p1',
    doctorName: 'Dr. James Okafor',
    dateIssued: '2026-07-20',
    diagnosis: 'Hypertension Stage 1',
    medications: ['Lisinopril 10mg', 'Amlodipine 5mg', 'Aspirin 75mg'],
    notes: 'Monitor blood pressure daily. Reduce sodium intake. Follow up in 4 weeks.',
  },
  {
    id: 'p2',
    doctorName: 'Dr. Priya Sharma',
    dateIssued: '2026-07-15',
    diagnosis: 'Tension Headache',
    medications: ['Ibuprofen 400mg', 'Paracetamol 500mg'],
    notes: 'Rest adequately. Avoid screen time for prolonged periods. Stay hydrated.',
  },
]

export const DEMO_SESSIONS: Session[] = [
  { id: 's1', doctorId: 'd1', doctorName: 'Dr. Sarah Chen', specialty: 'Cardiology', date: '2026-07-30', startTime: '09:00', endTime: '12:00', capacity: 12, booked: 9, status: 'open' },
  { id: 's2', doctorId: 'd1', doctorName: 'Dr. Sarah Chen', specialty: 'Cardiology', date: '2026-08-03', startTime: '14:00', endTime: '17:00', capacity: 10, booked: 4, status: 'open' },
  { id: 's3', doctorId: 'd1', doctorName: 'Dr. Sarah Chen', specialty: 'Cardiology', date: '2026-07-25', startTime: '18:00', endTime: '20:00', capacity: 8, booked: 8, status: 'cancelled' },
]

export const DEMO_QUEUE: QueuePatient[] = [
  { slot: 1, patientName: 'Alice Johnson', dob: '1985-03-14', status: 'completed' },
  { slot: 2, patientName: 'Robert Martinez', dob: '1992-07-08', status: 'completed' },
  { slot: 3, patientName: 'Emma Thompson', dob: '1978-11-22', status: 'booked' },
  { slot: 4, patientName: 'David Kim', dob: '2001-05-30', status: 'booked' },
  { slot: 5, patientName: 'Fatima Al-Hassan', dob: '1968-09-17', status: 'booked' },
]

export const DEMO_STAFF: StaffMember[] = [
  { id: 'st1', name: 'Dr. Sarah Chen', email: 'sarah@medibook.com', role: 'doctor', specialty: 'Cardiology', regNo: 'MD-2041', fee: 150, active: true },
  { id: 'st2', name: 'Dr. James Okafor', email: 'james@medibook.com', role: 'doctor', specialty: 'General Practice', regNo: 'MD-1892', fee: 80, active: true },
  { id: 'st3', name: 'Dr. Priya Sharma', email: 'priya@medibook.com', role: 'doctor', specialty: 'Neurology', regNo: 'MD-2215', fee: 200, active: true },
  { id: 'st4', name: 'Admin User', email: 'admin@medibook.com', role: 'admin', active: true },
  { id: 'st5', name: 'Dr. Marcus Webb', email: 'marcus@medibook.com', role: 'doctor', specialty: 'Orthopedics', regNo: 'MD-1755', fee: 175, active: false },
]

export const ALL_SESSIONS: Session[] = [
  { id: 'as1', doctorId: 'd1', doctorName: 'Dr. Sarah Chen', specialty: 'Cardiology', date: '2026-07-30', startTime: '09:00', endTime: '12:00', capacity: 12, booked: 9, status: 'open' },
  { id: 'as2', doctorId: 'd2', doctorName: 'Dr. James Okafor', specialty: 'General Practice', date: '2026-07-30', startTime: '14:00', endTime: '17:00', capacity: 15, booked: 12, status: 'open' },
  { id: 'as3', doctorId: 'd3', doctorName: 'Dr. Priya Sharma', specialty: 'Neurology', date: '2026-07-31', startTime: '10:00', endTime: '13:00', capacity: 10, booked: 3, status: 'open' },
  { id: 'as4', doctorId: 'd4', doctorName: 'Dr. Marcus Webb', specialty: 'Orthopedics', date: '2026-07-28', startTime: '08:00', endTime: '11:00', capacity: 8, booked: 8, status: 'cancelled' },
  { id: 'as5', doctorId: 'd5', doctorName: 'Dr. Aisha Patel', specialty: 'Dermatology', date: '2026-08-01', startTime: '13:00', endTime: '16:00', capacity: 12, booked: 6, status: 'open' },
]
