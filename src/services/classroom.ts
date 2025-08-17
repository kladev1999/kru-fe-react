import api from './api';

// Types
export interface Classroom {
  id?: string;
  classCode: string;
  classType: string;
  academicYear: string;
}

export interface ClassroomDTO {
  classCode: string;
  classType: string;
  academicYear: string;
}

export interface ClassroomFilters {
  keyword?: string;
  classType?: string;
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

// API Service Functions
export const classroomService = {
  // Create new classroom
  createClassroom: async (data: ClassroomDTO): Promise<Classroom> => {
    const response = await api.post<Classroom>('/classrooms', data);
    return response.data;
  },

  // Get all classrooms with filtering and pagination
  getClassrooms: async (filters: ClassroomFilters = {}): Promise<PageResponse<Classroom>> => {
    const params = new URLSearchParams();
    
    if (filters.keyword) params.append('keyword', filters.keyword);
    if (filters.classType) params.append('classType', filters.classType);
    if (filters.academicYear) params.append('academicYear', filters.academicYear);
    if (filters.page !== undefined) params.append('page', filters.page.toString());
    if (filters.size !== undefined) params.append('size', filters.size.toString());
    if (filters.sort) params.append('sort', filters.sort);
    
    const response = await api.get<PageResponse<Classroom>>(`/classrooms?${params.toString()}`);
    return response.data;
  },

  // Get classroom by ID
  getClassroomById: async (id: string): Promise<Classroom> => {
    const response = await api.get<Classroom>(`/classrooms/${id}`);
    return response.data;
  },
// services/classroomService.ts
  getAllClassrooms: async (): Promise<Classroom[]> => {
    // ถ้า baseURL คือ /api ให้ใช้ path มี / นำหน้าเพื่อความชัวร์
    const res = await api.get<Classroom[]>('/classrooms/getAllClassrooms');
    return res.data;
  },


  // Update classroom
  updateClassroom: async (id: string, data: ClassroomDTO): Promise<Classroom> => {
    const response = await api.put<Classroom>(`/classrooms/${id}`, data);
    return response.data;
  },

  // Delete classroom
  deleteClassroom: async (id: string): Promise<void> => {
    await api.delete(`/classrooms/${id}`);
  },


  // Bulk operations (if implemented in backend)
  bulkCreateClassrooms: async (classrooms: ClassroomDTO[]): Promise<Classroom[]> => {
    const response = await api.post<Classroom[]>('/classrooms/bulk', classrooms);
    return response.data;
  },

  bulkDeleteClassrooms: async (ids: string[]): Promise<void> => {
    await api.delete('/classrooms/bulk', { data: { ids } });
  },

  // Export to Excel
  exportToExcel: async (filters: ClassroomFilters = {}): Promise<Blob> => {
    const params = new URLSearchParams();
    
    if (filters.keyword) params.append('keyword', filters.keyword);
    if (filters.classType) params.append('classType', filters.classType);
    if (filters.academicYear) params.append('academicYear', filters.academicYear);
    
    const response = await api.get(`/classrooms/export?${params.toString()}`, {
      responseType: 'blob',
    });
    return response.data;
  },

  // Get dropdown options (useful for form selects)
  getClassTypes: async (): Promise<string[]> => {
    const response = await api.get<string[]>('/classrooms/class-types');
    return response.data;
  },

  getAcademicYears: async (): Promise<string[]> => {
    const response = await api.get<string[]>('/classrooms/academic-years');
    return response.data;
  },
};

// Helper function to map between frontend and backend field names
export const mapClassroomData = (frontendData: any): ClassroomDTO => {
  return {
    classCode: frontendData.gradeLevel,     // Map gradeLevel to classCode
    classType: frontendData.term,           // Map term to classType
    academicYear: frontendData.academicYear // academicYear stays the same
  };
};

// Helper function to map backend response to frontend format
export const mapClassroomResponse = (backendData: Classroom): any => {
  return {
    id: backendData.id,
    gradeLevel: backendData.classCode,
    term: backendData.classType,
    academicYear: backendData.academicYear
  };
};

// Custom hooks for React Query or SWR (optional)
export const useClassrooms = (filters: ClassroomFilters) => {
  // This is a placeholder for React Query or SWR implementation
  // Example with React Query:
  /*
  return useQuery(
    ['classrooms', filters],
    () => classroomService.getClassrooms(filters),
    {
      keepPreviousData: true,
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  );
  */
};

// Error handling utilities
export const handleApiError = (error: any): string => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.message) {
    return error.message;
  }
  return 'เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ';
};