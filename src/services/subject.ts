// services/subject.ts
import api from './api';

// Types
export interface Subject {
  id?: string;
  subjectCode: string;
  subjectName: string;
  subjectType?: string;
  academicYear?: string;
  description?: string;
}

export interface SubjectDTO {
  subjectCode: string;
  subjectName: string;
  subjectType?: string;
  academicYear?: string;
  description?: string;
}

export interface SubjectFilters {
  keyword?: string;
  subjectType?: string;
  academicYear?: string;
  page?: number;
  size?: number;
  sort?: string;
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

// API Service Functions (same style as classroomService)
export const subjectService = {
  // Create new subject
  createSubject: async (data: SubjectDTO): Promise<Subject> => {
    const response = await api.post<Subject>('/subjects', data);
    return response.data;
  },

  // Get all subjects with filtering and pagination
  getSubjects: async (filters: SubjectFilters = {}): Promise<PageResponse<Subject>> => {
    const params = new URLSearchParams();

    if (filters.keyword) params.append('keyword', filters.keyword);
    if (filters.subjectType) params.append('subjectType', filters.subjectType);
    if (filters.academicYear) params.append('academicYear', filters.academicYear);
    if (filters.page !== undefined) params.append('page', filters.page.toString());
    if (filters.size !== undefined) params.append('size', filters.size.toString());
    if (filters.sort) params.append('sort', filters.sort);

    const response = await api.get<PageResponse<Subject>>(`/subjects?${params.toString()}`);
    return response.data;
  },

  // Get subject by ID
  getSubjectById: async (id: string): Promise<Subject> => {
    const response = await api.get<Subject>(`/subjects/${id}`);
    return response.data;
  },

  // Update subject
  updateSubject: async (id: string, data: SubjectDTO): Promise<Subject> => {
    const response = await api.put<Subject>(`/subjects/${id}`, data);
    return response.data;
  },

  // Delete subject
  deleteSubject: async (id: string): Promise<void> => {
    await api.delete(`/subjects/${id}`);
  },

  // Bulk operations (optional)
  bulkCreateSubjects: async (subjects: SubjectDTO[]): Promise<Subject[]> => {
    const response = await api.post<Subject[]>('/subjects/bulk', subjects);
    return response.data;
  },

  bulkDeleteSubjects: async (ids: string[]): Promise<void> => {
    await api.delete('/subjects/bulk', { data: { ids } });
  },

  // Export to Excel (optional)
  exportToExcel: async (filters: SubjectFilters = {}): Promise<Blob> => {
    const params = new URLSearchParams();
    if (filters.keyword) params.append('keyword', filters.keyword);
    if (filters.subjectType) params.append('subjectType', filters.subjectType);
    if (filters.academicYear) params.append('academicYear', filters.academicYear);

    const response = await api.get(`/subjects/export?${params.toString()}`, {
      responseType: 'blob',
    });
    return response.data;
  },

  // Dropdown options
  getSubjectTypes: async (): Promise<string[]> => {
    const response = await api.get<string[]>('/subjects/subject-types');
    return response.data;
  },

  getAcademicYears: async (): Promise<string[]> => {
    const response = await api.get<string[]>('/subjects/academic-years');
    return response.data;
  },

  getAllSubjects: async (): Promise<Subject[]> => {
    const response = await api.get<Subject[]>('/subjects/getAllSubjects');
    return response.data;
  },
};

// Helper map between frontend form and backend DTO
export const mapSubjectData = (frontendData: any): SubjectDTO => {
  return {
    subjectCode: frontendData.subjectCode,
    subjectName: frontendData.subjectName,
    subjectType: frontendData.subjectType,
    academicYear: frontendData.academicYear,
    description: frontendData.description,
  };
};

// Helper map backend response to frontend format (if you need to normalize)
export const mapSubjectResponse = (backendData: Subject): any => {
  return {
    id: backendData.id,
    subjectCode: backendData.subjectCode,
    subjectName: backendData.subjectName,
    subjectType: backendData.subjectType,
    academicYear: backendData.academicYear,
    description: backendData.description,
  };
};

// Error handling utilities (reuse your existing one if available)
export const handleApiError = (error: any): string => {
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.message) return error.message;
  return 'เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ';
};
