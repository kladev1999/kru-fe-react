// services/studentService.ts
import api from './api';

export interface StudentAPI {
  id: number;
  fullName: string;
  numberInClass: number;
  classroomAssigned: string;
  role: string;
  gender: string;
  birthDate: string;     // ISO yyyy-MM-dd
  note?: string | null;
  avatarUrl?: string | null;

  // audit (read-only from BE)
  createBy?: number;
  updateBy?: number | null;
  createdAt?: string;
  updatedAt?: string;
  isActive?: number;
}

export interface StudentCreateDTO {
  fullName: string;
  numberInClass: number;
  classroomAssigned: string;
  role: string;
  gender: string;
  birthDate: string;   // yyyy-MM-dd
  note?: string | null;
  avatarUrl?: string | null;
  createBy: number;    // from auth
}

export interface StudentUpdateDTO {
  fullName: string;
  numberInClass: number;
  classroomAssigned: string;
  role: string;
  gender: string;
  birthDate: string;
  note?: string | null;
  avatarUrl?: string | null;
  updateBy: number;    // from auth
  isActive?: number;   // 1|0
}

export interface StudentFilters {
  q?: string;
  numberInClass?: number;
  classroom?: string;
  role?: string;
  gender?: string;
  page?: number;
  size?: number;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

export interface ImportErrorItem {
  row: number;        // 1-based รวม header = row 1
  column: string;     // ชื่อคอลัมน์ภาษาไทย
  message: string;
}

export interface ImportResult {
  totalRows: number;
  success: number;
  failed: number;
  errors: ImportErrorItem[];
}

export const studentService = {
  create: async (dto: StudentCreateDTO): Promise<StudentAPI> => {
    const res = await api.post<StudentAPI>('/students', dto);
    return res.data;
  },

  getPage: async (filters: StudentFilters = {}): Promise<PageResponse<StudentAPI>> => {
    const p = new URLSearchParams();
    if (filters.q) p.append('q', filters.q);
    if (filters.numberInClass !== undefined) p.append('numberInClass', String(filters.numberInClass));
    if (filters.classroom) p.append('classroom', filters.classroom);
    if (filters.role) p.append('role', filters.role);
    if (filters.gender) p.append('gender', filters.gender);
    p.append('page', String(filters.page ?? 0));
    p.append('size', String(filters.size ?? 10));

    const res = await api.get<PageResponse<StudentAPI>>(`/students?${p.toString()}`);
    return res.data;
  },

  getById: async (id: number): Promise<StudentAPI> => {
    const res = await api.get<StudentAPI>(`/students/${id}`);
    return res.data;
  },

  update: async (id: number, dto: StudentUpdateDTO): Promise<StudentAPI> => {
    const res = await api.put<StudentAPI>(`/students/${id}`, dto);
    return res.data;
  },

  remove: async (id: number): Promise<void> => {
    await api.delete(`/students/${id}`);
  },

 downloadTemplate: async (classroomId: string | number, count: number): Promise<Blob> => {
    const res = await api.get('/students/template', {
      params: { classroomId, count },
      responseType: 'blob',
    });
    return res.data;
  },

  importExcel: async (file: File): Promise<ImportResult> => {
    const form = new FormData();
    form.append('file', file);
    const res = await api.post<ImportResult>('/students/import', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },
};
