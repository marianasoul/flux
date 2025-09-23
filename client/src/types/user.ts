export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  currentSemester: number;
  course: string;
  university: string;
  avatar?: string;
  bio?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Semester {
  id: string;
  number: number;
  name: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  subjects: SemesterSubject[];
  averageGrade?: number;
  totalCredits: number;
  completedCredits: number;
}

export interface SemesterSubject {
  id: string;
  subjectId: string;
  subjectName: string;
  professorName: string;
  credits: number;
  grade?: number;
  status: 'enrolled' | 'completed' | 'failed' | 'dropped';
  schedule?: {
    dayOfWeek: number;
    startTime: string;
    endTime: string;
  }[];
}

export interface UserProfile {
  user: User;
  currentSemester: Semester;
  academicHistory: {
    totalSemesters: number;
    overallGPA: number;
    totalCredits: number;
    completedCredits: number;
  };
}