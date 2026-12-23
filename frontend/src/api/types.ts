export interface SignupRequest {
  full_name: string
  email: string
  password: string
  institution?: string
}

export interface LecturerIdResponse {
  lecturer_id: number
}

export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  access_token: string
  token_type: string
}

export interface Lecturer {
  id: number
  full_name: string
  email: string
  institution: string
}

export interface Course {
  id: number
  course_code: string
  course_name: string
  department: string
  level: string
  student_count: number
}

export interface CreateCourseRequest {
  course_code: string
  course_name: string
  department?: string
  level?: string
}

export interface CreateCourseResponse {
  course_id: number
}

export interface EnrollStudentRequest {
  matric_number: string
}

export interface StatusResponse {
  status: string
}

export interface Student {
  matric_number: string
  full_name: string
  department: string
  level: string
  enrolled_at: string
}

export interface RegisterStudentRequest {
  matric_number: string
  full_name: string
  department?: string
  level?: string
  samples: File[]
}

export interface RegisterStudentResponse {
  status: string
  matric_number: string
  samples_used: number
}

export type RecognitionStatus =
  | 'marked'
  | 'already_marked'
  | 'spoof'
  | 'unknown'
  | 'not_enrolled'

export interface RecognizedFace {
  box: [number, number, number, number]
  status: RecognitionStatus
  matric_number?: string
  score?: number
  label?: string
}

export interface RecognizeResponse {
  faces: RecognizedFace[]
}

export interface AttendanceRecord {
  matric_number: string
  full_name: string
  department: string
  level: string
  course_id: number
  course_code: string
  session_date: string
  recorded_at: string
}
