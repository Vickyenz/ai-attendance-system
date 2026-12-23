import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from './client'
import type {
  AttendanceRecord,
  Course,
  CreateCourseRequest,
  CreateCourseResponse,
  EnrollStudentRequest,
  Lecturer,
  LecturerIdResponse,
  LoginRequest,
  LoginResponse,
  RecognizeResponse,
  RegisterStudentRequest,
  RegisterStudentResponse,
  SignupRequest,
  StatusResponse,
  Student,
} from './types'

export const courseKeys = {
  all: ['courses'] as const,
  detail: (courseId: number) => ['courses', courseId] as const,
  roster: (courseId: number) => ['courses', courseId, 'students'] as const,
  attendance: (courseId: number, sessionDate?: string) =>
    ['attendance', courseId, sessionDate] as const,
}

export function login(credentials: LoginRequest) {
  return apiFetch<LoginResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
    isLogin: true,
  })
}

export function signup(details: SignupRequest) {
  return apiFetch<LecturerIdResponse>('/auth/signup', {
    method: 'POST',
    body: JSON.stringify(details),
  })
}

export function getCurrentLecturer() {
  return apiFetch<Lecturer>('/auth/me')
}

export function registerStudent(details: RegisterStudentRequest) {
  const form = new FormData()
  form.set('matric_number', details.matric_number)
  form.set('full_name', details.full_name)
  if (details.department) form.set('department', details.department)
  if (details.level) form.set('level', details.level)
  details.samples.forEach((sample) => form.append('samples', sample))
  return apiFetch<RegisterStudentResponse>('/students/register', {
    method: 'POST',
    body: form,
  })
}

export function recognizeFrame(courseId: number, frame: Blob) {
  const form = new FormData()
  form.set('frame_file', frame, 'frame.jpg')
  return apiFetch<RecognizeResponse>(`/attendance/${courseId}/recognize`, {
    method: 'POST',
    body: form,
  })
}

export async function exportAttendance(courseId?: number, sessionDate?: string) {
  const params = new URLSearchParams()
  if (courseId !== undefined) params.set('course_id', String(courseId))
  if (sessionDate) params.set('session_date', sessionDate)
  const suffix = params.size > 0 ? `?${params.toString()}` : ''
  const response = await apiFetch<Response>(`/reports/export${suffix}`, {
    responseType: 'blob',
  })
  return response
}

export function useCurrentLecturer() {
  return useQuery({
    queryKey: ['auth', 'me'],
    queryFn: getCurrentLecturer,
  })
}

export function useCourses() {
  return useQuery({
    queryKey: courseKeys.all,
    queryFn: () => apiFetch<Course[]>('/courses'),
  })
}

export function useCreateCourse() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (details: CreateCourseRequest) =>
      apiFetch<CreateCourseResponse>('/courses', {
        method: 'POST',
        body: JSON.stringify(details),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: courseKeys.all }),
  })
}

export function useRoster(courseId: number) {
  return useQuery({
    queryKey: courseKeys.roster(courseId),
    queryFn: () => apiFetch<Student[]>(`/courses/${courseId}/students`),
  })
}

export function useEnroll(courseId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (details: EnrollStudentRequest) =>
      apiFetch<StatusResponse>(`/courses/${courseId}/enroll`, {
        method: 'POST',
        body: JSON.stringify(details),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: courseKeys.roster(courseId) })
      queryClient.invalidateQueries({ queryKey: courseKeys.all })
    },
  })
}

export function useUnenroll(courseId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (matricNumber: string) =>
      apiFetch<StatusResponse>(
        `/courses/${courseId}/students/${encodeURIComponent(matricNumber)}`,
        { method: 'DELETE' },
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: courseKeys.roster(courseId) })
      queryClient.invalidateQueries({ queryKey: courseKeys.all })
    },
  })
}

export function useAttendance(courseId: number, sessionDate?: string) {
  const suffix = sessionDate ? `?session_date=${encodeURIComponent(sessionDate)}` : ''
  return useQuery({
    queryKey: courseKeys.attendance(courseId, sessionDate),
    queryFn: () =>
      apiFetch<AttendanceRecord[]>(`/attendance/${courseId}${suffix}`),
  })
}
