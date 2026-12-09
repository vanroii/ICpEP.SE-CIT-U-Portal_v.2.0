export type Role = 'non_member' | 'member' | 'officer' | 'faculty' | 'admin';
export type ContentType = 'event' | 'news' | 'post' | 'announcement';
export type Visibility = 'public' | 'registered' | 'members';
export type ContentStatus = 'draft' | 'scheduled' | 'published' | 'archived';

export interface Profile {
  id: string;
  first_name: string;
  last_name: string;
  full_name: string;
  email: string;
  student_number?: string | null;
  program?: string | null;
  year_level?: string | null;
  contact?: string | null;
  bio?: string | null;
  avatar_url?: string | null;
  banner_url?: string | null;
  role: Role;
  officer_position?: string | null;
  active: boolean;
  must_reset_password?: boolean;
  created_at: string;
}

export interface Author { id: string; name: string; position: string; role: Role }

export interface Post {
  id: string;
  type: ContentType;
  title: string;
  summary: string;
  body: string;
  cover_url?: string | null;
  media: string[];
  visibility: Visibility;
  status: ContentStatus;
  author: Author | null;
  event_date?: string | null;
  start_time?: string | null;
  end_time?: string | null;
  venue?: string | null;
  capacity?: number | null;
  registered: number;
  registration_open: boolean;
  registered_by_me?: boolean;
  likes: number;
  liked: boolean;
  comments: number;
  flagged?: boolean;
  created_at: string;
  published_at?: string | null;
}

export interface Comment { id: string; author: string; role: string; body: string; created_at: string; hidden?: boolean; flagged?: boolean; post_title?: string }
export interface Notification { id: string; kind: 'like' | 'event' | 'registration' | 'announcement' | 'post' | 'message' | 'membership' | 'general'; title: string; body?: string; link?: string; read: boolean; created_at: string }
export interface Message { id: string; from_id: string; from: string; to_id: string; to: string; subject: string; body: string; read: boolean; created_at: string }
export interface Mail { id: string; from: string; from_role: string; to: string; subject: string; preview: string; body: string; label?: string | null; starred: boolean; read: boolean; folder: string; attachments: { name: string; size: string }[]; created_at: string }
export interface Application { id: string; user_id: string; name: string; student_number: string; program: string; year_level: string; status: 'pending' | 'approved' | 'rejected' | 'cancelled'; in_masterlist: boolean; note?: string | null; created_at: string }
export interface Registration { id: string; content_id: string; title: string; event_date?: string | null; start_time?: string | null; venue?: string | null; status: 'registered' | 'attended' | 'absent' | 'cancelled'; user?: string; user_role?: string; student_number?: string; registered_at?: string }
export interface Upload { id: string; kind: 'member' | 'student'; file_name: string; record_count: number; uploaded_by: string; created_at: string }
export interface MasterRecord { student_number: string; full_name: string; program: string; year_level: string }
export interface Activity { id: string; member: string; activity: string; date: string; participation: string }
export interface AuditEntry { id: string; when: string; actor: string; action: string; target: string }
