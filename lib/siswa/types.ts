
export type StudentClass = {
  id: string;
  name: string;
  grade_level: number;
  academic_year_id: string;
};

export type AcademicYear = {
  id: string;
  name: string;
  is_active: boolean;
  start_date: string;
  end_date: string;
};

export type StudentEnrollment = {
  id: string;
  class_id: string;
  student_number: string | null;
  enrolled_at: string;
  status: string;
  class: StudentClass | null;
};

export type StudentParent = {
  id: string;
  parent_id: string;
  relationship: string | null;
  parent: {
    id: string;
    full_name: string;
    email: string | null;
    phone: string | null;
  } | null;
};

export type Student = {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  avatar_url: string | null;
  is_active: boolean;
  must_change_password: boolean;
  created_at: string;
  updated_at: string;
  enrollments: StudentEnrollment[];
  parents?: StudentParent[];
};

export type StudentPagination = {
  page: number;
  per_page: number;
  total: number;
  total_pages: number;
};

export type StudentStatistics = {
  total: number;
  active: number;
  inactive: number;
  must_change_password: number;
};

export type StudentMetadata = {
  statistics: StudentStatistics;
  active_academic_year: AcademicYear | null;
  academic_years: AcademicYear[];
  classes: StudentClass[];
};

export type StudentListResponse = {
  success: boolean;
  message?: string;
  data: Student[];
  pagination: StudentPagination;
};

export type StudentMetadataResponse = {
  success: boolean;
  message?: string;
  data: StudentMetadata;
};


export type ParentOption = {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
};

export type ParentOptionsResponse = {
  success: boolean;
  message?: string;
  data: ParentOption[];
};

export type CreateStudentPayload = {
  full_name: string;
  email: string;
  phone: string | null;
  password: string | null;
  class_id?: string;
  student_number?: string | null;
  class_status?: "active";
  parents: {
    parent_id: string;
    relationship: string | null;
  }[];
};

export type CreateStudentResponse = {
  success: boolean;
  message?: string;
  data?: Student;
  temporary_password?: string;
  errors?: Record<string, string>;
};

export type StudentDetailResponse = {
  success: boolean;
  message?: string;
  data: Student;
};

export type UpdateStudentPayload = {
  full_name?: string;
  email?: string;
  phone?: string | null;
  class_id?: string;
  student_number?: string | null;
  class_status?: "active";
  parents?: {
    parent_id: string;
    relationship: string | null;
  }[];
};

export type UpdateStudentResponse = {
  success: boolean;
  message?: string;
  data?: Student;
  errors?: Record<string, string>;
};

export type ResetStudentPasswordResponse = {
  success: boolean;
  message?: string;
  data?: Student;
  temporary_password?: string;
  errors?: Record<string, string>;
};

export type UpdateStudentStatusResponse = {
  success: boolean;
  message?: string;
  data?: Student;
  errors?: Record<string, string>;
};