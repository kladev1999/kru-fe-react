import api from './api';
export type LessonPayload = {
  dayOfWeek: string;
  date: string | null;        // 'YYYY-MM-DD' หรือ null เมื่อ recurring
  startTime: string;          // 'HH:mm'
  endTime: string;            // 'HH:mm'
  subjectId: string;
  classroomId: string;
  lessonType: "Normal" | "Special" | "Activity";
  isRecurring: boolean;
  notes?: string;
  academicYear: string;
  term: string;
};

export type LessonResponse = {
  id: string;
  dayOfWeek: string;
  date: string | null;
  startTime: string;
  endTime: string;
  subjectId: string;
  subjectName?: string | null;
  classroomId: string;
  classroomName?: string | null;
  lessonType: "Normal" | "Special" | "Activity";
  isRecurring: boolean;
  notes?: string;
  academicYear: string;
  term: string;
};

export const scheduleService = {
  async getMySubjects(year: string, term: string) {
    const { data } = await api.get<{ subjectId: string }[]>(`schedule/subjects/my`, { params: { year, term } });
    return data; // แนะนำ map เป็น {id, name, code, icon} ถ้า Controller เติมมาให้
  },

  async getMyClassrooms(year: string, term: string) {
    const { data } = await api.get<{ classroomId: string }[]>(`schedule/classrooms/my`, { params: { year, term } });
    return data;
  },

  async getWeeklyLessons(year: string, term: string, startDate: string, endDate: string) {
    const { data } = await api.get<LessonResponse[]>(`schedule/lessons`, { params: { year, term, startDate, endDate } });
    return data;
  },

  async createLesson(payload: LessonPayload) {
    const { data } = await api.post<LessonResponse>(`schedule/lessons`, payload);
    return data;
  },

  async updateLesson(id: string, payload: LessonPayload) {
    const { data } = await api.put<LessonResponse>(`schedule/lessons/${id}`, payload);
    return data;
  },

  async deleteLesson(id: string) {
    await api.delete(`schedule/lessons/${id}`);
  },
};
