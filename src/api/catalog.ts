import { apiFetch } from './client.ts'

export interface Faculty {
  id: number
  name: string
}

export interface Subject {
  id: number
  name: string
  facultyName: string
}

export interface Tag {
  id: number
  name: string
}

export const getFaculties = (init?: RequestInit) => apiFetch<Faculty[]>('/faculties', init)

export const getFacultySubjects = (facultyId: number) => apiFetch<Subject[]>(`/faculties/${facultyId}/subjects`)

export const getSubjects = (init?: RequestInit) => apiFetch<Subject[]>('/subjects', init)

export const getTags = (init?: RequestInit) => apiFetch<Tag[]>('/tags', init)
