import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal, Type } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  LucideAward,
  LucideBadgeCheck,
  LucideBanknote,
  LucideBook,
  LucideBookCopy,
  LucideBookOpen,
  LucideBox,
  LucideBoxes,
  LucideBriefcase,
  LucideCalendar,
  LucideCalendarDays,
  LucideClipboardCheck,
  LucideFileText,
  LucideFolderOpen,
  LucideGauge,
  LucideGlobe,
  LucideGraduationCap,
  LucideHeadset,
  LucideImage,
  LucideImages,
  LucideInfo,
  LucideLandmark,
  LucideLayers,
  LucideMapPin,
  LucideMegaphone,
  LucideMessageSquare,
  LucideNewspaper,
  LucideNotebookPen,
  LucidePenSquare,
  LucideRepeat,
  LucideSettings,
  LucideShieldAlert,
  LucideShieldCheck,
  LucideSlidersHorizontal,
  LucideTicket,
  LucideTrophy,
  LucideUserCheck,
  LucideUserCircle,
  LucideUserPlus,
  LucideUsers,
  LucideWallet,
} from '@lucide/angular';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import type {
  AdminMenuSection,
  AdminNewsStory,
  AdminNotice,
  AdminParentTestimonial,
  AdminSchoolClass,
  AdminSchoolSettings,
  AdminStudent,
  AdminTeacher,
  DashboardStat,
  StatTone,
  StudentStatus,
} from '../models/admin.models';

interface DashboardApiStat {
  label: string;
  value: number | string;
  icon: string;
  tone: StatTone;
}

interface DashboardApiResponse {
  academicYear: string;
  stats: DashboardApiStat[];
  badges: { helpdesk: number; complaints: number };
}

const ICON_MAP: Record<string, Type<unknown>> = {
  'graduation-cap': LucideGraduationCap,
  'user-plus': LucideUserPlus,
  'shield-alert': LucideShieldAlert,
  wallet: LucideWallet,
  users: LucideUsers,
  layers: LucideLayers,
};

@Injectable({ providedIn: 'root' })
export class AdminDataService {
  private readonly http = inject(HttpClient);

  readonly menuSections: AdminMenuSection[] = [
    {
      section: 'Overview',
      items: [{ label: 'Dashboard', icon: LucideGauge, route: '/admin/dashboard' }],
    },
    {
      section: 'Records',
      items: [
        { label: 'Students', icon: LucideGraduationCap, route: '/admin/students' },
        { label: 'Classes & Sections', icon: LucideLayers, route: '/admin/classes' },
        { label: 'Assets', icon: LucideBox, route: '/admin/assets' },
        { label: 'Stock / Inventory', icon: LucideBoxes, route: '/admin/inventory' },
        { label: 'Subjects', icon: LucideBook, route: '/admin/subjects' },
        { label: 'Teachers', icon: LucideBriefcase, route: '/admin/teachers' },
        { label: 'Substitutes', icon: LucideRepeat, route: '/admin/substitutes' },
      ],
    },
    {
      section: 'Library',
      items: [
        { label: 'Books Catalog', icon: LucideBookCopy, route: '/admin/library/books' },
        { label: 'Issue / Return', icon: LucideBookOpen, route: '/admin/library/circulation' },
      ],
    },
    {
      section: 'Daily',
      items: [
        { label: 'Timetable', icon: LucideCalendar, route: '/admin/timetable' },
        { label: 'Attendance', icon: LucideUserCheck, route: '/admin/attendance' },
        { label: 'School Notices', icon: LucideMegaphone, route: '/admin/notices' },
        { label: 'PTM', icon: LucideUsers, route: '/admin/ptm' },
        { label: 'Calendar', icon: LucideCalendarDays, route: '/admin/calendar' },
        { label: 'Lesson Planning', icon: LucidePenSquare, route: '/admin/lesson-plans' },
        { label: 'Teaching Logbook', icon: LucideNotebookPen, route: '/admin/teaching-logs' },
      ],
    },
    {
      section: 'Academic',
      items: [
        { label: 'Exams', icon: LucideClipboardCheck, route: '/admin/exams' },
        { label: 'Results / Marks', icon: LucideAward, route: '/admin/results' },
        { label: 'Hall Tickets', icon: LucideTicket, route: '/admin/hall-tickets' },
        { label: 'Discipline', icon: LucideShieldCheck, route: '/admin/discipline' },
        { label: 'Conduct', icon: LucideBadgeCheck, route: '/admin/conduct' },
        { label: 'Activities', icon: LucideTrophy, route: '/admin/activities' },
      ],
    },
    {
      section: 'Finance',
      items: [
        { label: 'Fees Collection', icon: LucideWallet, route: '/admin/fees' },
        { label: 'Fee Structure', icon: LucideSlidersHorizontal, route: '/admin/fee-structure' },
        { label: 'Payroll / Salary', icon: LucideBanknote, route: '/admin/payroll' },
        { label: 'Daily Accounts', icon: LucideLandmark, route: '/admin/accounts' },
      ],
    },
    {
      section: 'Support',
      items: [
        {
          label: 'Helpdesk',
          icon: LucideHeadset,
          route: '/admin/helpdesk',
          badgeKey: 'helpdesk',
        },
        {
          label: 'Complaints',
          icon: LucideMessageSquare,
          route: '/admin/complaints',
          badgeKey: 'complaints',
        },
        { label: 'Documents', icon: LucideFolderOpen, route: '/admin/documents' },
        { label: 'Notice Board', icon: LucideNewspaper, route: '/notices' },
      ],
    },
    {
      section: 'Administration',
      items: [
        { label: 'Users / Staff', icon: LucideUsers, route: '/admin/users' },
        { label: 'School Settings', icon: LucideSettings, route: '/admin/settings' },
        { label: 'Website Content', icon: LucideGlobe, route: '/admin/settings/website' },
        { label: 'Hero Slides', icon: LucideImage, route: '/admin/hero-slides' },
        { label: 'Admissions', icon: LucideMegaphone, route: '/admin/public-admissions' },
        { label: 'Media Library', icon: LucideImages, route: '/admin/media' },
        { label: 'News', icon: LucideNewspaper, route: '/admin/news' },
        { label: 'Gallery', icon: LucideImages, route: '/admin/gallery' },
        { label: 'Parent Testimonials', icon: LucideMessageSquare, route: '/admin/parent-testimonials' },
        { label: 'Pages', icon: LucideFileText, route: '/admin/public-pages' },
      ],
    },
    {
      section: 'Account',
      items: [
        { label: 'My Account', icon: LucideUserCircle, route: '/admin/profile' },
        { label: 'About App', icon: LucideInfo, route: '/admin/about' },
      ],
    },
  ];

  readonly sidebarBadges = signal<{ helpdesk: number; complaints: number }>({
    helpdesk: 0,
    complaints: 0,
  });

  readonly classOptions = signal<string[]>([
    'Nursery',
    'LKG',
    'UKG',
    'Class 1',
    'Class 2',
    'Class 3',
    'Class 4',
    'Class 5',
    'Class 6',
    'Class 7',
    'Class 8',
  ]);

  readonly academicYears = signal<string[]>(['2082-2083', '2081-2082', '2080-2081']);

  private readonly studentsSubject = new BehaviorSubject<AdminStudent[]>([]);
  readonly students = toSignal(this.studentsSubject.asObservable(), { initialValue: [] });

  private readonly classesSubject = new BehaviorSubject<AdminSchoolClass[]>([]);
  readonly classes = toSignal(this.classesSubject.asObservable(), { initialValue: [] });

  private readonly teachersSubject = new BehaviorSubject<AdminTeacher[]>([]);
  readonly teachers = toSignal(this.teachersSubject.asObservable(), { initialValue: [] });

  private readonly parentTestimonialsSubject = new BehaviorSubject<AdminParentTestimonial[]>([]);
  readonly parentTestimonials = toSignal(this.parentTestimonialsSubject.asObservable(), {
    initialValue: [],
  });

  private readonly noticesSubject = new BehaviorSubject<AdminNotice[]>([]);
  readonly notices = toSignal(this.noticesSubject.asObservable(), { initialValue: [] });

  private readonly newsSubject = new BehaviorSubject<AdminNewsStory[]>([]);
  readonly newsStories = toSignal(this.newsSubject.asObservable(), { initialValue: [] });

  readonly settings = signal<AdminSchoolSettings>({
    schoolName: 'Pragyan Pathashala',
    tagline: 'Learn. Grow. Succeed.',
    address: 'Latikoili, Birendranagar-9, Surkhet, Karnali Province, Nepal',
    phone: '+977 83-520100',
    email: 'info@pragyanpathashala.edu.np',
    website: 'https://www.pragyanpathashala.edu.np',
    logoUrl: '',
    timeZone: 'Asia/Kathmandu',
    currencySymbol: 'रू',
    academicYear: '2082-2083',
    primaryColor: '#0f2248',
    accentColor: '#16a34a',
  });

  private readonly apiStatsSignal = signal<DashboardStat[] | null>(null);

  readonly dashboardStats = computed<DashboardStat[]>(() => {
    const apiStats = this.apiStatsSignal();
    if (apiStats) return apiStats;
    return [
      {
        label: 'Total students',
        value: this.students().length,
        icon: LucideGraduationCap,
        tone: 'emerald',
      },
      {
        label: 'System users',
        value: this.teachers().length,
        icon: LucideUsers,
        tone: 'indigo',
      },
      {
        label: 'Classes & sections',
        value: this.classes().length,
        icon: LucideLayers,
        tone: 'slate',
      },
    ];
  });

  loadAll(): void {
    this.loadDashboard();
    this.loadStudents();
    this.loadClasses();
    this.loadTeachers();
    this.loadNotices();
    this.loadNews();
    this.loadSettings();
  }

  loadDashboard(): void {
    this.http.get<DashboardApiResponse>('/api/admin/dashboard').subscribe({
      next: (res) => {
        this.sidebarBadges.set(res.badges);
        this.apiStatsSignal.set(
          res.stats.map((s) => ({
            label: s.label,
            value: s.value,
            icon: ICON_MAP[s.icon] ?? LucideLayers,
            tone: s.tone,
          })),
        );
      },
    });
  }

  readonly studentsLoading = signal(false);

  loadStudents(academicYear?: string): void {
    this.studentsLoading.set(true);
    const params = academicYear ? { academic_year: academicYear } : undefined;
    this.http
      .get<{
        students: AdminStudent[];
        classes: string[];
        academicYears: string[];
      }>('/api/admin/students', { params })
      .subscribe({
        next: (res) => {
          this.studentsSubject.next(res.students);
          if (res.classes.length) this.classOptions.set(res.classes);
          if (res.academicYears.length) this.academicYears.set(res.academicYears);
          this.studentsLoading.set(false);
        },
        error: () => {
          this.studentsLoading.set(false);
        },
      });
  }

  loadClasses(): void {
    this.http.get<{ classes: AdminSchoolClass[] }>('/api/admin/classes').subscribe({
      next: (res) => this.classesSubject.next(res.classes),
    });
  }

  loadTeachers(): void {
    this.http.get<{ teachers: AdminTeacher[] }>('/api/admin/teachers').subscribe({
      next: (res) => this.teachersSubject.next(res.teachers),
    });
  }

  loadNotices(): void {
    this.http.get<{ notices: AdminNotice[] }>('/api/admin/notices').subscribe({
      next: (res) => this.noticesSubject.next(res.notices),
    });
  }

  loadNews(): void {
    this.http.get<{ stories: AdminNewsStory[] }>('/api/admin/news').subscribe({
      next: (res) => this.newsSubject.next(res.stories),
    });
  }

  loadSettings(): void {
    this.http.get<{ settings: AdminSchoolSettings }>('/api/admin/settings').subscribe({
      next: (res) => this.settings.set(res.settings),
    });
  }

  getStudent(id: number): Observable<{ student: AdminStudent }> {
    return this.http.get<{ student: AdminStudent }>(`/api/admin/students/${id}`);
  }

  // --- Student Mutations ---
  addStudent(
    payload: Omit<AdminStudent, 'id' | 'admNumber'> & { photoFile?: File | null },
  ): Observable<{ student: AdminStudent }> {
    return this.http
      .post<{ student: AdminStudent }>('/api/admin/students', this.toStudentFormData(payload))
      .pipe(
        tap((res) => {
          this.studentsSubject.next([res.student, ...this.studentsSubject.value]);
          this.loadDashboard();
        }),
      );
  }

  updateStudent(
    id: number,
    payload: Partial<AdminStudent> & { photoFile?: File | null; removePhoto?: boolean },
  ): Observable<{ student: AdminStudent }> {
    return this.http
      .post<{ student: AdminStudent }>(
        `/api/admin/students/${id}`,
        this.toStudentFormData(payload, true),
      )
      .pipe(
        tap((res) => {
          this.studentsSubject.next(
            this.studentsSubject.value.map((s) => (s.id === id ? res.student : s)),
          );
        }),
      );
  }

  updateStudentStatus(id: number, status: StudentStatus): Observable<{ student: AdminStudent }> {
    return this.http
      .patch<{ student: AdminStudent }>(`/api/admin/students/${id}/status`, { status })
      .pipe(
        tap((res) => {
          this.studentsSubject.next(
            this.studentsSubject.value.map((s) => (s.id === id ? res.student : s)),
          );
        }),
      );
  }

  deleteStudent(id: number): Observable<{ deleted: boolean }> {
    return this.http.delete<{ deleted: boolean }>(`/api/admin/students/${id}`).pipe(
      tap(() => {
        this.studentsSubject.next(this.studentsSubject.value.filter((s) => s.id !== id));
        this.loadDashboard();
      }),
    );
  }

  // --- Class Mutations ---
  addClass(payload: Omit<AdminSchoolClass, 'id' | 'strength'>): void {
    this.http
      .post<{ schoolClass: AdminSchoolClass }>('/api/admin/classes', {
        name: payload.name,
        section: payload.section,
      })
      .subscribe({
        next: (res) => {
          this.classesSubject.next([...this.classesSubject.value, res.schoolClass]);
          this.loadDashboard();
        },
      });
  }

  deleteClass(id: number): void {
    this.http.delete(`/api/admin/classes/${id}`).subscribe({
      next: () => {
        this.classesSubject.next(this.classesSubject.value.filter((c) => c.id !== id));
        this.loadDashboard();
      },
    });
  }

  // --- Teacher Mutations ---
  private toTeacherFormData(
    payload: Partial<AdminTeacher> & {
      profileImageFile?: File | null;
      removeProfileImage?: boolean;
    },
    isUpdate = false,
  ): FormData {
    const form = new FormData();
    if (isUpdate) {
      form.append('_method', 'PUT');
    }
    if (payload.slug) form.append('slug', payload.slug);
    if (payload.firstName !== undefined) form.append('first_name', payload.firstName);
    if (payload.middleName) form.append('middle_name', payload.middleName);
    if (payload.lastName !== undefined) form.append('last_name', payload.lastName);
    if (payload.gender) form.append('gender', payload.gender);
    if (payload.phone) form.append('phone', payload.phone);
    if (payload.email) form.append('email', payload.email);
    if (payload.address) form.append('address', payload.address);
    if (payload.qualification) form.append('qualification', payload.qualification);
    if (payload.specialization) form.append('specialization', payload.specialization);
    if (payload.joiningDate) form.append('joining_date', payload.joiningDate);
    if (payload.bio) form.append('bio', payload.bio);
    form.append('is_visible', payload.isVisible === false ? '0' : '1');
    if (payload.status !== undefined) form.append('status', payload.status);

    if (payload.profileImageFile) {
      form.append('profile_image', payload.profileImageFile);
    } else if (payload.removeProfileImage) {
      form.append('remove_profile_image', '1');
    }

    return form;
  }

  addTeacher(
    payload: Omit<AdminTeacher, 'id' | 'fullName'> & { profileImageFile?: File | null },
  ) {
    return this.http
      .post<{ teacher: AdminTeacher }>('/api/admin/teachers', this.toTeacherFormData(payload))
      .pipe(
        tap((res) => {
          this.teachersSubject.next([res.teacher, ...this.teachersSubject.value]);
          this.loadDashboard();
        }),
      );
  }

  updateTeacher(
    id: number,
    payload: Partial<AdminTeacher> & {
      profileImageFile?: File | null;
      removeProfileImage?: boolean;
    },
  ) {
    return this.http
      .post<{ teacher: AdminTeacher }>(
        `/api/admin/teachers/${id}`,
        this.toTeacherFormData(payload, true),
      )
      .pipe(
        tap((res) => {
          this.teachersSubject.next(
            this.teachersSubject.value.map((t) => (t.id === id ? res.teacher : t)),
          );
        }),
      );
  }

  // --- Parent Testimonials ---
  loadParentTestimonials(): void {
    this.http
      .get<{ testimonials: AdminParentTestimonial[] }>('/api/admin/parent-testimonials')
      .subscribe({
        next: (res) => this.parentTestimonialsSubject.next(res.testimonials ?? []),
      });
  }

  private toTestimonialFormData(
    payload: {
      studentId?: number | null;
      parentName?: string;
      testimonial?: string;
      isActive?: boolean;
      parentImageFile?: File | null;
      removeParentImage?: boolean;
    },
    isUpdate = false,
  ): FormData {
    const form = new FormData();
    if (isUpdate) {
      form.append('_method', 'PUT');
    }
    if (payload.studentId !== undefined) {
      form.append('student_id', payload.studentId ? String(payload.studentId) : '');
    }
    if (payload.parentName !== undefined) form.append('parent_name', payload.parentName);
    if (payload.testimonial !== undefined) form.append('testimonial', payload.testimonial);
    form.append('is_active', payload.isActive === false ? '0' : '1');
    if (payload.parentImageFile) {
      form.append('parent_image', payload.parentImageFile);
    } else if (payload.removeParentImage) {
      form.append('remove_parent_image', '1');
    }
    return form;
  }

  addParentTestimonial(payload: {
    studentId?: number | null;
    parentName: string;
    testimonial: string;
    isActive: boolean;
    parentImageFile?: File | null;
  }) {
    return this.http
      .post<{ testimonial: AdminParentTestimonial }>(
        '/api/admin/parent-testimonials',
        this.toTestimonialFormData(payload),
      )
      .pipe(
        tap((res) => {
          this.parentTestimonialsSubject.next([
            res.testimonial,
            ...this.parentTestimonialsSubject.value,
          ]);
        }),
      );
  }

  updateParentTestimonial(
    id: number,
    payload: {
      studentId?: number | null;
      parentName: string;
      testimonial: string;
      isActive: boolean;
      parentImageFile?: File | null;
      removeParentImage?: boolean;
    },
  ) {
    return this.http
      .post<{ testimonial: AdminParentTestimonial }>(
        `/api/admin/parent-testimonials/${id}`,
        this.toTestimonialFormData(payload, true),
      )
      .pipe(
        tap((res) => {
          this.parentTestimonialsSubject.next(
            this.parentTestimonialsSubject.value.map((t) => (t.id === id ? res.testimonial : t)),
          );
        }),
      );
  }

  toggleParentTestimonial(id: number) {
    return this.http
      .patch<{ testimonial: AdminParentTestimonial }>(
        `/api/admin/parent-testimonials/${id}/toggle`,
        {},
      )
      .pipe(
        tap((res) => {
          this.parentTestimonialsSubject.next(
            this.parentTestimonialsSubject.value.map((t) => (t.id === id ? res.testimonial : t)),
          );
        }),
      );
  }

  deleteParentTestimonial(id: number) {
    return this.http.delete<{ deleted: boolean }>(`/api/admin/parent-testimonials/${id}`).pipe(
      tap(() => {
        this.parentTestimonialsSubject.next(
          this.parentTestimonialsSubject.value.filter((t) => t.id !== id),
        );
      }),
    );
  }

  // --- Notice Mutations ---
  saveNotice(
    id: number | null,
    payload: Pick<
      AdminNotice,
      'title' | 'slug' | 'content' | 'date' | 'audience' | 'priority' | 'isUrgent' | 'scheduledFor'
    >,
  ): AdminNotice {
    const body = {
      title: payload.title,
      slug: payload.slug,
      content: payload.content,
      date: payload.date,
      audience: payload.audience,
      priority: payload.priority,
      is_urgent: payload.isUrgent,
    };

    if (id === null) {
      this.http.post<{ notice: AdminNotice }>('/api/admin/notices', body).subscribe({
        next: (res) => this.noticesSubject.next([res.notice, ...this.noticesSubject.value]),
      });
      return {
        ...payload,
        id: 0,
        publicationState: 'draft',
        revisionNumber: 1,
        workflowState: 'draft',
        publishedAt: null,
        updatedAt: new Date().toISOString(),
      };
    }

    this.http.put<{ notice: AdminNotice }>(`/api/admin/notices/${id}`, body).subscribe({
      next: (res) => {
        this.noticesSubject.next(
          this.noticesSubject.value.map((n) => (n.id === id ? res.notice : n)),
        );
      },
    });
    return this.noticesSubject.value.find((n) => n.id === id)!;
  }

  transitionNotice(
    id: number,
    action: 'submit' | 'approve' | 'publish' | 'withdraw' | 'archive' | 'restore',
  ): void {
    this.http
      .patch<{ notice: AdminNotice }>(`/api/admin/notices/${id}/transition`, { action })
      .subscribe({
        next: (res) => {
          this.noticesSubject.next(
            this.noticesSubject.value.map((n) => (n.id === id ? res.notice : n)),
          );
        },
      });
  }

  // --- News Mutations ---
  saveNews(
    id: number | null,
    payload: Pick<AdminNewsStory, 'title' | 'slug' | 'category' | 'summary' | 'bodyMarkdown'>,
  ): AdminNewsStory {
    const body = {
      title: payload.title,
      slug: payload.slug,
      category: payload.category,
      summary: payload.summary,
      body_markdown: payload.bodyMarkdown,
    };

    if (id === null) {
      this.http.post<{ story: AdminNewsStory }>('/api/admin/news', body).subscribe({
        next: (res) => this.newsSubject.next([res.story, ...this.newsSubject.value]),
      });
      return {
        ...payload,
        id: 0,
        publicationState: 'draft',
        revisionNumber: 1,
        workflowState: 'draft',
        isFeatured: false,
        publishedAt: null,
        updatedAt: new Date().toISOString(),
      };
    }

    this.http.put<{ story: AdminNewsStory }>(`/api/admin/news/${id}`, body).subscribe({
      next: (res) => {
        this.newsSubject.next(
          this.newsSubject.value.map((s) => (s.id === id ? res.story : s)),
        );
      },
    });
    return this.newsSubject.value.find((s) => s.id === id)!;
  }

  transitionNews(
    id: number,
    action: 'submit' | 'approve' | 'publish' | 'withdraw' | 'archive' | 'restore',
  ): void {
    this.http
      .patch<{ story: AdminNewsStory }>(`/api/admin/news/${id}/transition`, { action })
      .subscribe({
        next: (res) => {
          this.newsSubject.next(
            this.newsSubject.value.map((s) => (s.id === id ? res.story : s)),
          );
        },
      });
  }

  setFeaturedNews(id: number | null): void {
    const req$ =
      id !== null
        ? this.http.patch(`/api/admin/news/${id}/feature`, {})
        : this.http.delete('/api/admin/news/feature');

    req$.subscribe({
      next: () => {
        this.newsSubject.next(
          this.newsSubject.value.map((s) => ({
            ...s,
            isFeatured: id !== null && s.id === id,
          })),
        );
      },
    });
  }

  // --- Settings ---
  updateSettings(next: AdminSchoolSettings): void {
    this.http.put<{ settings: AdminSchoolSettings }>('/api/admin/settings', next).subscribe({
      next: (res) => this.settings.set(res.settings),
    });
  }

  private toStudentFormData(
    p: Partial<AdminStudent> & { photoFile?: File | null; removePhoto?: boolean },
    isUpdate = false,
  ): FormData {
    const form = new FormData();
    if (isUpdate) {
      form.append('_method', 'PUT');
    }
    if (p.firstName !== undefined) form.append('first_name', p.firstName);
    if (p.lastName !== undefined) form.append('last_name', p.lastName);
    if (p.gender !== undefined) form.append('gender', p.gender);
    if (p.dob) form.append('dob', p.dob);
    if (p.dobBs) form.append('dob_bs', p.dobBs);
    if (p.languagesSpoken) form.append('languages_spoken', p.languagesSpoken);
    if (p.address) form.append('address', p.address);
    if (p.classApplied !== undefined) form.append('class_applied', p.classApplied);
    form.append('roll_no', String(p.rollNo ?? 1));
    if (p.academicYear) form.append('academic_year', p.academicYear);
    form.append('status', p.status ?? 'active');
    if (p.house) form.append('house', p.house);
    if (p.eal) form.append('eal', p.eal);
    if (p.admissionDate) form.append('admission_date', p.admissionDate);
    if (p.previousSchool) form.append('previous_school', p.previousSchool);
    if (p.bloodGroup) form.append('blood_group', p.bloodGroup);
    if (p.emergencyContact) form.append('emergency_contact', p.emergencyContact);
    if (p.hobbies) form.append('hobbies', p.hobbies);
    form.append('has_allergies', p.hasAllergies ? '1' : '0');

    if (p.photoFile) {
      form.append('photo', p.photoFile);
    } else if (p.removePhoto) {
      form.append('remove_photo', '1');
    }

    return form;
  }
}
