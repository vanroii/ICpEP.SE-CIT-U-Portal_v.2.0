import type { Activity, Application, AuditEntry, Comment, Mail, Message, Notification, Post, Profile, Registration, Role, Upload } from './types';

const iso = (d: string) => d;
const ago = (h: number) => new Date(Date.now() - h * 3600_000).toISOString();

export const DEMO_PROFILES: Record<Role, Profile> = {
  non_member: { id: 'u-nm', first_name: 'Juan', last_name: 'Dela Cruz', full_name: 'Juan Dela Cruz', email: 'juan.delacruz@cit.edu', student_number: '00-0000-001', program: 'BS Computer Engineering', year_level: '3rd year', contact: '09XX XXX XXXX', bio: '3rd-year CpE student interested in embedded systems and web development.', role: 'non_member', active: true, created_at: '2024-08-15' },
  member: { id: 'u-m', first_name: 'Juan', last_name: 'Dela Cruz', full_name: 'Juan Dela Cruz', email: 'juan.delacruz@cit.edu', student_number: '00-0000-001', program: 'BS Computer Engineering', year_level: '3rd year', contact: '09XX XXX XXXX', bio: '3rd-year CpE student interested in embedded systems and web development. Part of the Events Committee and always up for a tech talk.', role: 'member', active: true, created_at: '2024-08-15' },
  officer: { id: 'u-o', first_name: 'Officer', last_name: 'Name', full_name: 'Officer Name', email: 'officer.name@cit.edu', student_number: '00-0000-100', program: 'BS Computer Engineering', year_level: '4th year', contact: '09XX XXX XXXX', bio: 'ICpEP.SE President for school year 2025–2026.', role: 'officer', officer_position: 'President', active: true, created_at: '2023-08-10' },
  faculty: { id: 'u-f', first_name: 'Faculty', last_name: 'Name', full_name: 'Faculty Name', email: 'faculty.name@cit.edu', program: 'Computer Engineering Department', contact: '09XX XXX XXXX', bio: 'Faculty adviser of ICpEP.SE CIT-U.', role: 'faculty', officer_position: 'Faculty Adviser', active: true, created_at: '2020-06-01' },
  admin: { id: 'u-a', first_name: 'Admin', last_name: 'Name', full_name: 'Admin Name', email: 'admin@cit.edu', program: 'System Administrator', role: 'admin', active: true, created_at: '2020-06-01' },
};

const A = (id: string, name: string, position: string, role: Role = 'officer') => ({ id, name, position, role });
const officer1 = A('u-o', 'Officer Name', 'ICpEP Officer · President');
const officer2 = A('u-o2', 'Officer Name 2', 'ICpEP Officer · Secretary');
const adviser = A('u-f', 'Faculty Name', 'Faculty Adviser', 'faculty');

export const MOCK_POSTS: Post[] = [
  { id: 'p1', type: 'event', title: 'Tech talk series: Intro to Embedded Systems', summary: 'Join us for an afternoon of talks and demos. Open to all CpE students. Registration is open until Mar 11.', body: 'Join us for an afternoon of talks and demos on embedded systems, microcontrollers and real-world CpE projects.\n\nBring your laptop and your questions. Light snacks will be provided.\n\nSchedule & program\n2:00 PM – Welcome and opening remarks\n2:15 PM – Talk: Intro to embedded systems\n3:30 PM – Live demo and hands-on\n4:30 PM – Open forum and photo opportunity', media: [], visibility: 'public', status: 'published', author: officer1, event_date: '2026-03-12', start_time: '2:00 PM', end_time: '5:00 PM', venue: 'CIT-U Auditorium', capacity: 120, registered: 78, registration_open: true, likes: 31, liked: false, comments: 4, created_at: ago(2), published_at: ago(2) },
  { id: 'p2', type: 'announcement', title: 'Announcement headline placeholder', summary: 'Important notice from the faculty adviser about deadlines, schedules and where to find more information for all CpE students.', body: 'Important notice from the faculty adviser about deadlines, schedules and where to find more information for all CpE students.\n\nSecond paragraph with additional details about the announcement, including who it applies to and what action is expected.\n\nThird paragraph with contact details for questions.', media: [], visibility: 'public', status: 'published', author: adviser, registered: 0, registration_open: false, likes: 16, liked: false, comments: 2, created_at: ago(26), published_at: ago(26) },
  { id: 'p3', type: 'news', title: 'News headline placeholder', summary: 'Short summary of the news item with the key details shown in the feed before opening the full post.', body: 'Short summary of the news item with the key details. Full article text continues here with more context, quotes and photos from the organization.', media: ['cover'], visibility: 'public', status: 'published', author: officer2, registered: 0, registration_open: false, likes: 24, liked: true, comments: 12, created_at: '2026-03-08T09:00:00Z', published_at: '2026-03-08T09:00:00Z' },
  { id: 'p4', type: 'event', title: 'Member orientation', summary: 'Orientation for newly approved ICpEP members. Short description placeholder · Posted Mar 03', body: 'Orientation for new members. Bring your school ID. We will go through membership benefits, committees and the year plan.', media: [], visibility: 'members', status: 'published', author: officer1, event_date: '2026-03-20', start_time: '1:00 PM', end_time: '4:00 PM', venue: 'CIT-U Room 301', capacity: 60, registered: 40, registration_open: true, likes: 9, liked: false, comments: 1, created_at: '2026-03-03T08:00:00Z', published_at: '2026-03-03T08:00:00Z' },
  { id: 'p5', type: 'event', title: 'General assembly', summary: 'Annual general assembly for all ICpEP members.', body: 'Annual general assembly: year-end report, election of officers and open forum.', media: [], visibility: 'members', status: 'published', author: officer1, event_date: '2026-03-26', start_time: '3:00 PM', end_time: '6:00 PM', venue: 'CIT-U Gymnasium', capacity: 200, registered: 120, registration_open: true, likes: 5, liked: false, comments: 0, created_at: '2026-03-04T08:00:00Z', published_at: '2026-03-04T08:00:00Z' },
  { id: 'p6', type: 'event', title: 'Workshop: PCB design basics', summary: 'Hands-on PCB design workshop for all CpE students.', body: 'Learn schematic capture and PCB layout with free tools.', media: [], visibility: 'public', status: 'published', author: officer1, event_date: '2026-03-08', start_time: '1:00 PM', end_time: '5:00 PM', venue: 'CIT-U Lab 2', capacity: 40, registered: 36, registration_open: true, likes: 12, liked: false, comments: 3, created_at: '2026-02-20T08:00:00Z', published_at: '2026-02-20T08:00:00Z' },
  { id: 'p7', type: 'event', title: 'Tech talk series: IoT in Practice', summary: 'Second session of the Tech Talk Series.', body: 'Second session of the Tech Talk Series on IoT.', media: [], visibility: 'public', status: 'published', author: officer1, event_date: '2026-04-02', start_time: '2:00 PM', end_time: '4:30 PM', venue: 'CIT-U Auditorium', capacity: 120, registered: 30, registration_open: true, likes: 3, liked: false, comments: 0, created_at: '2026-03-05T08:00:00Z', published_at: '2026-03-05T08:00:00Z' },
  { id: 'p8', type: 'announcement', title: 'Foundation Week schedule', summary: 'The Foundation Week schedule of activities is now available.', body: 'The Foundation Week schedule of activities is now available. Check the events page for details.', media: [], visibility: 'public', status: 'published', author: officer1, registered: 0, registration_open: false, likes: 14, liked: false, comments: 2, created_at: ago(50), published_at: ago(50) },
  { id: 'p9', type: 'news', title: 'Featured news headline placeholder', summary: 'Featured story from the organization with key highlights for the semester.', body: 'Featured story body.', media: ['cover'], visibility: 'public', status: 'published', author: officer2, registered: 0, registration_open: false, likes: 40, liked: false, comments: 6, created_at: '2026-03-08T07:00:00Z', published_at: '2026-03-08T07:00:00Z' },
  { id: 'p10', type: 'post', title: 'Welcome to the new portal', summary: 'The new ICpEP.SE CIT-U portal is live – register, join events and message officers.', body: 'The portal brings events, news and membership together.', media: [], visibility: 'public', status: 'published', author: officer1, registered: 0, registration_open: false, likes: 8, liked: false, comments: 1, created_at: ago(120), published_at: ago(120) },
  { id: 'p12', type: 'event', title: 'Old event 2025', summary: 'Archived event from last year.', body: 'Archived.', media: [], visibility: 'public', status: 'archived', author: officer1, event_date: '2025-12-10', registered: 20, registration_open: false, likes: 0, liked: false, comments: 0, created_at: '2025-12-10T08:00:00Z' },
  { id: 'p11', type: 'news', title: 'Draft: Foundation Week recap', summary: 'Draft summary for the upcoming recap article.', body: 'Draft', media: [], visibility: 'public', status: 'draft', author: officer1, registered: 0, registration_open: false, likes: 0, liked: false, comments: 0, created_at: ago(10) },
];

export const MOCK_COMMENTS: Comment[] = [
  { id: 'c1', author: 'Student name 1', role: 'Member', body: 'Thanks for sharing this! Looking forward to it.', created_at: ago(5) },
  { id: 'c2', author: 'Officer Name 2', role: 'Officer', body: 'Reminder: please bring your school ID.', created_at: ago(4) },
  { id: 'c3', author: 'Student name 2', role: 'Non-Member', body: 'Is this open to 1st year students as well?', created_at: ago(3) },
  { id: 'c4', author: 'Faculty Name', role: 'Faculty', body: 'Yes – all CpE students are welcome.', created_at: ago(2) },
];

export const MOCK_OFFICERS = [
  { id: 'u-f', full_name: 'Adviser name', officer_position: 'Faculty Adviser', role: 'faculty' },
  { id: 'u-o', full_name: 'Officer name 1', officer_position: 'President', role: 'officer' },
  { id: 'u-o2', full_name: 'Officer name 2', officer_position: 'Vice President', role: 'officer' },
  { id: 'u-o3', full_name: 'Officer name 3', officer_position: 'Secretary', role: 'officer' },
  { id: 'u-o4', full_name: 'Officer name 4', officer_position: 'Treasurer', role: 'officer' },
  { id: 'u-o5', full_name: 'Officer name 5', officer_position: 'Auditor', role: 'officer' },
  { id: 'u-o6', full_name: 'Officer name 6', officer_position: 'Public Relations Officer', role: 'officer' },
  { id: 'u-o7', full_name: 'Officer name 7', officer_position: 'Events Head', role: 'officer' },
];

export const MOCK_NOTIFICATIONS: Notification[] = [
  { id: 'n1', kind: 'like', title: 'Officer name 1 and 12 others liked your post', body: 'Post headline placeholder', link: '/app/posts/p8', read: false, created_at: ago(2) },
  { id: 'n2', kind: 'event', title: 'New event: Tech talk series', body: 'Registration is now open', link: '/app/events/p1', read: false, created_at: ago(2.5) },
  { id: 'n3', kind: 'registration', title: 'Registration confirmed', body: 'You are registered for Member orientation', link: '/app/registrations', read: false, created_at: ago(26) },
  { id: 'n4', kind: 'announcement', title: 'New announcement posted', body: 'Announcement headline placeholder', link: '/app/posts/p2', read: false, created_at: ago(220) },
  { id: 'n5', kind: 'message', title: 'New message from Officer name', body: 'Event reminder', link: '/app/messages', read: false, created_at: ago(221) },
  { id: 'n6', kind: 'membership', title: 'Membership status updated', body: 'Your application was approved: you are now a Member', link: '/app/profile', read: true, created_at: ago(300) },
  { id: 'n7', kind: 'post', title: 'New post: Update headline', body: 'Update headline placeholder', link: '/app/posts/p3', read: true, created_at: ago(900) },
];

export const MOCK_MESSAGES: Message[] = [
  { id: 'm1', from_id: 'u-o', from: 'Officer name', to_id: 'u-m', to: 'Juan Dela Cruz', subject: 'Event reminder', body: 'Please bring your ID for the event on Mar 12. Doors open at 1:30 PM.', read: false, created_at: ago(2) },
  { id: 'm2', from_id: 'u-f', from: 'Faculty name', to_id: 'u-m', to: 'Juan Dela Cruz', subject: 'Schedule', body: 'Please review the attached schedule for the semester.', read: false, created_at: ago(4) },
  { id: 'm3', from_id: 'u-o2', from: 'ICpEP Officer', to_id: 'u-m', to: 'Juan Dela Cruz', subject: 'Registration confirmed', body: 'Your registration is confirmed. See you there!', read: true, created_at: ago(30) },
  { id: 'm4', from_id: 'u-m2', from: 'Member name', to_id: 'u-m', to: 'Juan Dela Cruz', subject: 'Workshop', body: 'Are you joining the workshop?', read: true, created_at: ago(80) },
  { id: 'm5', from_id: 'u-m', from: 'Juan Dela Cruz', to_id: 'u-o', to: 'Officer name', subject: 'Question about the orientation', body: 'Hello! Can non-members attend the orientation?', read: true, created_at: ago(100) },
];

const MAILS: Mail[] = [
  { id: 'ml1', from: 'Faculty Adviser', from_role: 'faculty', to: 'ICpEP President', subject: 'Approval needed: Tech Talk Series budget', preview: 'Please review the attached proposal before Friday and confirm…', body: 'Good morning officers,\n\nPlease review the attached budget proposal for the Tech Talk Series and confirm the venue, speaker honorarium and the number of expected attendees. I need your reply before Friday so it can be endorsed to the Department Chair.\n\nThank you,\nFaculty Adviser', label: 'Approvals', starred: true, read: false, folder: 'inbox', attachments: [{ name: 'Tech-Talk-Budget.pdf', size: 'PDF · 240 KB' }, { name: 'Venue-Request.docx', size: 'DOCX · 82 KB' }], created_at: ago(1) },
  { id: 'ml2', from: 'Department Chair', from_role: 'faculty', to: 'ICpEP President', subject: 'Officer assignment for General Assembly', preview: 'Attaching the proposed committee list for the upcoming…', body: 'Attaching the proposed committee list for the upcoming General Assembly. Please confirm the assignments.', label: 'Org Activities', starred: false, read: false, folder: 'inbox', attachments: [], created_at: ago(2) },
  { id: 'ml3', from: 'Faculty Adviser', from_role: 'faculty', to: 'ICpEP President', subject: 'Reminder: submit semester accomplishment report', preview: 'The report is due at the end of the month. Kindly include…', body: 'The report is due at the end of the month. Kindly include photos and attendance sheets.', label: 'Reports', starred: false, read: false, folder: 'inbox', attachments: [{ name: 'Report-Template.docx', size: 'DOCX · 40 KB' }], created_at: ago(26) },
  { id: 'ml4', from: 'Program Head', from_role: 'faculty', to: 'ICpEP President', subject: 'Request: update the member masterlist', preview: 'Several new members registered this week and need to be…', body: 'Several new members registered this week and need to be verified against the masterlist.', label: 'Approvals', starred: true, read: true, folder: 'inbox', attachments: [], created_at: ago(30) },
  { id: 'ml5', from: 'Faculty Adviser', from_role: 'faculty', to: 'ICpEP President', subject: 'Announcement draft for Foundation Week', preview: 'Here is the draft post for review. Let me know if the…', body: 'Here is the draft post for review.', label: 'Announcements', starred: false, read: true, folder: 'inbox', attachments: [], created_at: ago(72) },
  { id: 'ml6', from: 'Dept. Secretary', from_role: 'faculty', to: 'ICpEP President', subject: 'Re: Venue reservation for the workshop', preview: 'Confirmed. The venue is reserved from 1:00 PM to 5:00 PM…', body: 'Confirmed. The venue is reserved from 1:00 PM to 5:00 PM.', label: 'Org Activities', starred: false, read: true, folder: 'inbox', attachments: [], created_at: ago(96) },
  { id: 'ml7', from: 'ICpEP President', from_role: 'officer', to: 'Faculty Adviser', subject: 'Re: Approval needed: Tech Talk Series budget', preview: 'Received. We will send the revised figures on Thursday.', body: 'Received. We will send the revised figures on Thursday.', label: 'Approvals', starred: false, read: true, folder: 'sent', attachments: [], created_at: ago(20) },
  { id: 'ml8', from: 'ICpEP President', from_role: 'officer', to: 'Faculty Adviser', subject: 'Draft: Budget liquidation form', preview: 'Attaching the official receipts…', body: 'Attaching the official receipts…', label: 'Reports', starred: false, read: true, folder: 'drafts', attachments: [], created_at: ago(40) },
];
const more: Mail[] = [
  ['Faculty Adviser', 'Approval needed: Tech Talk Series budget', 'Please review the attached proposal before Friday', 'Approvals', true], ['Department Chair', 'Officer assignment for General Assembly', 'Attaching the proposed committee list', 'Org Activities', false],
  ['Faculty Adviser', 'Reminder: submit semester accomplishment report', 'The report is due at the end of the month', 'Reports', true], ['Program Head', 'Request: update the member masterlist', 'Several new members registered this week', 'Approvals', false],
  ['Faculty Adviser', 'Announcement draft for Foundation Week', 'Here is the draft post for review.', 'Announcements', false], ['Dept. Secretary', 'Re: Venue reservation for the workshop', 'Confirmed. The venue is reserved from', 'Org Activities', false],
  ['Faculty Adviser', 'Budget liquidation form', 'Please attach the official receipts and submit them to…', 'Reports', true], ['Program Head', 'Meeting minutes – officers’ meeting', 'Minutes are attached for your reference.', 'Reports', true],
].map(([from, subject, preview, label, att], i) => ({ id: 'mx' + i, from: from as string, from_role: 'faculty', to: 'ICpEP President', subject: subject as string, preview: preview as string, body: preview as string, label: label as string, starred: i % 3 === 1, read: true, folder: 'inbox', attachments: att ? [{ name: 'Attachment.pdf', size: 'PDF · 120 KB' }] : [], created_at: ago(100 + i * 24) }));
export const MOCK_MAILS = [...MAILS, ...more];

export const MOCK_APPLICATIONS: Application[] = [
  { id: 'a1', user_id: 'u-s1', name: 'Student name 1', student_number: '00-0000-011', program: 'BSCpE', year_level: '3rd year', status: 'pending', in_masterlist: true, created_at: '2026-03-10T09:00:00Z' },
  { id: 'a2', user_id: 'u-s2', name: 'Student name 2', student_number: '00-0000-012', program: 'BSCpE', year_level: '2nd year', status: 'pending', in_masterlist: true, created_at: '2026-03-09T09:00:00Z' },
  { id: 'a3', user_id: 'u-s3', name: 'Student name 3', student_number: '00-0000-013', program: 'BSCpE', year_level: '4th year', status: 'pending', in_masterlist: false, created_at: '2026-03-09T08:00:00Z' },
  { id: 'a4', user_id: 'u-s4', name: 'Student name 4', student_number: '00-0000-014', program: 'BSCpE', year_level: '1st year', status: 'approved', in_masterlist: true, created_at: '2026-03-05T09:00:00Z' },
  { id: 'a5', user_id: 'u-s5', name: 'Student name 5', student_number: '00-0000-015', program: 'BSCpE', year_level: '3rd year', status: 'rejected', in_masterlist: false, created_at: '2026-03-02T09:00:00Z' },
];
export const MOCK_RECORDS = [...Array.from({ length: 10 }, (_, i) => ({ student_number: `00-0000-${String(i + 1).padStart(3, '0')}`, full_name: `Member name ${i + 1}`, program: 'BSCpE', year_level: String([3, 2, 4, 1][i % 4]) })), ...['3rd year', '2nd year', '4th year', '1st year'].map((y, i) => ({ student_number: `00-0000-${11 + i}`.replace(/-(\d)$/, '-0$1').replace('00-0000-1', '00-0000-01'), full_name: `Student name ${i + 1}`, program: 'BSCpE', year_level: y }))];

export const MOCK_REGISTRATIONS: Registration[] = [
  { id: 'r1', content_id: 'p1', title: 'Tech talk series: Intro to Embedded Systems', event_date: '2026-03-12', start_time: '2:00 PM', venue: 'CIT-U Auditorium', status: 'registered' },
  { id: 'r2', content_id: 'p4', title: 'Member orientation', event_date: '2026-03-20', start_time: '1:00 PM', venue: 'CIT-U Room 301', status: 'registered' },
  { id: 'r3', content_id: 'p6', title: 'Workshop: PCB design basics', event_date: '2026-03-08', start_time: '1:00 PM', venue: 'CIT-U Lab 2', status: 'attended' },
  { id: 'r4', content_id: 'p0', title: 'Foundation Week kickoff', event_date: '2026-02-10', start_time: '9:00 AM', venue: 'CIT-U Quadrangle', status: 'cancelled' },
];

export const MOCK_EVENT_REGS: Registration[] = [
  { id: 'er1', content_id: 'p1', title: 'Tech talk series', status: 'attended', user: 'Member name 1', user_role: 'Member', student_number: '00-0000-001', registered_at: '2026-03-02T09:00:00Z' },
  { id: 'er2', content_id: 'p1', title: 'Tech talk series', status: 'attended', user: 'Student name 2', user_role: 'Non-Member', student_number: '00-0000-021', registered_at: '2026-03-03T09:00:00Z' },
  { id: 'er3', content_id: 'p1', title: 'Tech talk series', status: 'registered', user: 'Member name 3', user_role: 'Member', student_number: '00-0000-003', registered_at: '2026-03-03T10:00:00Z' },
  { id: 'er4', content_id: 'p1', title: 'Tech talk series', status: 'registered', user: 'Member name 4', user_role: 'Member', student_number: '00-0000-004', registered_at: '2026-03-05T09:00:00Z' },
];

export const MOCK_UPLOADS: Upload[] = [
  { id: 'up1', kind: 'member', file_name: 'members_2026.xlsx', record_count: 132, uploaded_by: 'Officer name', created_at: '2026-03-10T10:00:00Z' },
  { id: 'up2', kind: 'member', file_name: 'members_2025.xlsx', record_count: 118, uploaded_by: 'Officer name', created_at: '2025-06-10T10:00:00Z' },
  { id: 'up4', kind: 'member', file_name: 'members_2024.xlsx', record_count: 96, uploaded_by: 'Officer name', created_at: '2024-06-10T10:00:00Z' },
  { id: 'up3', kind: 'student', file_name: 'cpe_students_2026.xlsx', record_count: 428, uploaded_by: 'Faculty name', created_at: '2026-03-10T10:00:00Z' },
  { id: 'up5', kind: 'student', file_name: 'cpe_students_2025.xlsx', record_count: 401, uploaded_by: 'Faculty name', created_at: '2025-06-10T10:00:00Z' },
];

export const MOCK_ACTIVITIES: Activity[] = [
  { id: 'ac1', member: 'Member name 1', activity: 'Tech talk series', date: '2026-04-02', participation: 'Attended' },
  { id: 'ac2', member: 'Member name 2', activity: 'Tech talk series', date: '2026-04-02', participation: 'Registered' },
  { id: 'ac3', member: 'Member name 3', activity: 'General assembly', date: '2026-03-20', participation: 'Absent' },
  { id: 'ac4', member: 'Member name 4', activity: 'Workshop facilitator', date: '2026-02-10', participation: 'Volunteer' },
];

const mkU = (id: string, first: string, last: string, email: string, sn: string | null, role: Role, active: boolean, created: string, year: string | null): Profile & { status: string } => ({
  id, first_name: first, last_name: last, full_name: `${first} ${last}`, email, student_number: sn, program: 'BS Computer Engineering', year_level: year, role, active, status: active ? 'Active' : 'Deactivated', created_at: created, contact: '+63 9XX XXX XXXX',
} as Profile & { status: string });
export const MOCK_USERS: (Profile & { status: string })[] = [
  { ...DEMO_PROFILES.admin, status: 'Active' },
  mkU('u-s1', 'Student', 'Name 1', 's1@cit.edu', '00-0000-011', 'member', true, '2025-06-10', '3rd year'),
  mkU('u-s2', 'Student', 'Name 2', 's2@cit.edu', '00-0000-012', 'non_member', true, '2025-08-12', '2nd year'),
  { ...DEMO_PROFILES.officer, full_name: 'Officer name 1', first_name: 'Officer', last_name: 'name 1', email: 'o1@cit.edu', created_at: '2024-06-10', year_level: '4th year', status: 'Active' },
  { ...DEMO_PROFILES.faculty, full_name: 'Faculty name', first_name: 'Faculty', last_name: 'name', email: 'f1@cit.edu', created_at: '2024-01-15', status: 'Active' },
  mkU('u-s9', 'Student', 'Name 9', 's9@cit.edu', '00-0000-019', 'non_member', false, '2025-03-09', '1st year'),
  mkU('u-s3', 'Student', 'Name 3', 's3@cit.edu', '00-0000-013', 'member', true, '2025-02-11', '4th year'),
  mkU('u-s4', 'Student', 'Name 4', 's4@cit.edu', '00-0000-014', 'member', true, '2025-05-03', '1st year'),
  mkU('u-s5', 'Student', 'Name 5', 's5@cit.edu', '00-0000-015', 'non_member', true, '2025-07-21', '3rd year'),
  mkU('u-s6', 'Student', 'Name 6', 's6@cit.edu', '00-0000-016', 'member', true, '2025-09-05', '2nd year'),
  mkU('u-s7', 'Student', 'Name 7', 's7@cit.edu', '00-0000-017', 'non_member', true, '2025-10-02', '4th year'),
  mkU('u-s8', 'Student', 'Name 8', 's8@cit.edu', '00-0000-018', 'member', true, '2025-11-14', '3rd year'),
];

export const MOCK_AUDIT: AuditEntry[] = [
  { id: 'l1', when: 'Mar 10 · 10:24', actor: 'Admin name', action: 'Changed role', target: 'Student name 3 → Officer' },
  { id: 'l2', when: 'Mar 10 · 09:58', actor: 'Officer Name', action: 'Approved membership', target: 'Student name 1' },
  { id: 'l3', when: 'Mar 09 · 16:40', actor: 'Faculty Name', action: 'Assigned officer', target: 'Officer name 4 → Treasurer' },
  { id: 'l4', when: 'Mar 09 · 14:02', actor: 'Officer Name', action: 'Published event', target: 'Tech talk series' },
  { id: 'l5', when: 'Mar 08 · 11:15', actor: 'Admin name', action: 'Deactivated account', target: 'Student name 8' },
  { id: 'l6', when: 'Mar 08 · 09:00', actor: 'Admin name', action: 'Updated settings', target: 'Landing Page' },
  { id: 'l7', when: 'Mar 07 · 15:21', actor: 'Officer Name', action: 'Uploaded masterlist', target: 'icpep-members-2025-2026.csv' },
  { id: 'l8', when: 'Mar 07 · 10:03', actor: 'Admin name', action: 'Created user', target: 'Student name 9' },
];

export const FEATURES = [
  'View public pages', 'Register for events', 'View Home feed posts & comment', 'View other users’ profiles', 'Member-only content', 'Apply for membership',
  'Create / publish content', 'Upload member masterlist · approve members', 'Manage member activities', 'Upload student masterlist · assign officers',
  'View organization activities', 'Officer–Faculty mail', 'View analytics', 'Manage users, roles, profiles, settings',
];
const ALLR: Role[] = ['non_member', 'member', 'officer', 'faculty', 'admin'];
export const DEFAULT_PERMS: Record<string, Role[]> = {
  'View public pages': ALLR,
  'Register for events': ['non_member', 'member', 'officer', 'faculty'],
  'View Home feed posts & comment': ['non_member', 'member', 'officer', 'faculty'],
  'View other users’ profiles': ['non_member', 'member', 'officer', 'faculty'],
  'Member-only content': ['member', 'officer', 'faculty'],
  'Apply for membership': ['non_member'],
  'Create / publish content': ['officer', 'faculty'],
  'Upload member masterlist · approve members': ['officer'],
  'Manage member activities': ['officer'],
  'Upload student masterlist · assign officers': ['faculty'],
  'View organization activities': ['faculty'],
  'Officer–Faculty mail': ['officer', 'faculty'],
  'View analytics': ['officer', 'faculty', 'admin'],
  'Manage users, roles, profiles, settings': ['admin'],
};

export const MOCK_SETTINGS = {
  organization: { name: 'ICpEP.SE CIT-U', email: 'organization@email.placeholder', phone: '+63 9XX XXX XXXX', office: 'CIT-U, N. Bacalso Ave., Cebu City', hours: 'Mon – Fri, 9:00 AM – 5:00 PM', facebook: 'https://www.facebook.com/cituicpep', tiktok: 'https://www.tiktok.com/@icpep.se.citu', school_year: '2025–2026' },
  landing: { headline: 'Official portal of the CIT-U Computer Engineering organization', subtitle: 'Events, news, announcements and membership services in one place. Browse public updates without an account, or register to join.', show_stats: true, announcement: 'Announcement headline placeholder – system updates and important notices appear here' },
  access: { open_registration: true, require_email_verification: true, member_only_events: true, allow_mail: true, maintenance: false, default_role: 'non_member', session_timeout: '60' },
  notifications: { likes: true, events: true, messages: true, membership: true },
  email: { sender_name: 'ICpEP.SE CIT-U', reply_to: 'icpep.se@cit.edu' },
};
export const MOCK_STUDENT_RECORDS = [1, 2, 3, 4].map((n) => ({ student_number: `00-0000-10${n}`, full_name: `Student name ${n}`, program: 'BSCpE', year_level: String(n) }));
export type Settings = typeof MOCK_SETTINGS;

export const MOCK_OFFICER_ASSIGNMENTS = MOCK_OFFICERS.filter((o) => o.role === 'officer').map((o) => ({ id: o.id, name: o.full_name, position: o.officer_position, school_year: '2025–2026' }));
void iso;
