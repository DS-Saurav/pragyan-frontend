import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  LucideCheckCircle2,
  LucideMessageSquare,
  LucidePencil,
  LucideTrash2,
  LucideXCircle,
} from '@lucide/angular';
import type { AdminParentTestimonial, AdminStudent } from '../../models/admin.models';
import { AdminDataService } from '../../services/admin-data.service';
import { AdminFlashService } from '../../services/admin-flash.service';

@Component({
  selector: 'app-admin-parent-testimonials',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    LucideMessageSquare,
    LucideCheckCircle2,
    LucideXCircle,
    LucidePencil,
    LucideTrash2,
  ],
  templateUrl: './admin-parent-testimonials.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'closeModals()',
  },
})
export class AdminParentTestimonialsComponent {
  private readonly fb = inject(FormBuilder);
  private readonly data = inject(AdminDataService);
  private readonly flash = inject(AdminFlashService);

  protected readonly statusTab = signal<'all' | 'active' | 'inactive'>('all');
  protected readonly searchQuery = signal('');
  protected readonly modalOpen = signal(false);
  protected readonly editingId = signal<number | null>(null);
  protected readonly selectedImageFile = signal<File | null>(null);
  protected readonly imagePreviewUrl = signal<string>('');
  protected readonly removeExistingImage = signal(false);
  protected readonly formError = signal<string>('');
  protected readonly saving = signal(false);
  protected readonly studentSearch = signal('');
  protected readonly studentDropdownOpen = signal(false);
  protected readonly selectedStudent = signal<{
    id: number;
    name: string;
    classApplied: string;
  } | null>(null);

  protected readonly matchingStudents = computed(() => {
    const q = this.studentSearch().trim().toLowerCase();
    const list = this.data.students();
    if (!q) {
      return list.slice(0, 8);
    }
    return list
      .filter((s) =>
        `${s.firstName} ${s.lastName} ${s.admNumber} ${s.classApplied}`.toLowerCase().includes(q),
      )
      .slice(0, 8);
  });

  protected readonly counts = computed(() => {
    const all = this.data.parentTestimonials();
    return {
      all: all.length,
      active: all.filter((t) => t.isActive).length,
      inactive: all.filter((t) => !t.isActive).length,
    };
  });

  protected readonly filteredTestimonials = computed(() => {
    const tab = this.statusTab();
    const q = this.searchQuery().trim().toLowerCase();

    return this.data.parentTestimonials().filter((item) => {
      if (tab === 'active' && !item.isActive) return false;
      if (tab === 'inactive' && item.isActive) return false;
      if (q) {
        const hay = `${item.parentName} ${item.studentName} ${item.testimonial}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  });

  protected readonly form = this.fb.nonNullable.group({
    parentName: ['', [Validators.required, Validators.maxLength(150)]],
    testimonial: ['', Validators.required],
    isActive: [true],
  });

  constructor() {
    this.data.loadParentTestimonials();
    if (this.data.students().length === 0) {
      this.data.loadStudents();
    }
  }

  protected openAddModal(): void {
    this.editingId.set(null);
    this.selectedImageFile.set(null);
    this.imagePreviewUrl.set('');
    this.removeExistingImage.set(false);
    this.formError.set('');
    this.saving.set(false);
    this.selectedStudent.set(null);
    this.studentSearch.set('');
    this.studentDropdownOpen.set(false);
    this.form.reset({
      parentName: '',
      testimonial: '',
      isActive: true,
    });
    this.modalOpen.set(true);
  }

  protected openEditModal(item: AdminParentTestimonial): void {
    this.editingId.set(item.id);
    this.selectedImageFile.set(null);
    this.imagePreviewUrl.set(item.parentImage || '');
    this.removeExistingImage.set(false);
    this.formError.set('');
    this.saving.set(false);
    this.studentSearch.set('');
    this.studentDropdownOpen.set(false);
    this.selectedStudent.set(
      item.studentId
        ? {
            id: item.studentId,
            name: item.studentName || `Student #${item.studentId}`,
            classApplied: item.studentClass || '',
          }
        : null,
    );
    this.form.patchValue({
      parentName: item.parentName,
      testimonial: item.testimonial,
      isActive: item.isActive,
    });
    this.modalOpen.set(true);
  }

  protected selectStudent(student: AdminStudent): void {
    this.selectedStudent.set({
      id: student.id,
      name: `${student.firstName} ${student.lastName}`.trim(),
      classApplied: student.classApplied || '',
    });
    this.studentSearch.set('');
    this.studentDropdownOpen.set(false);
  }

  protected clearSelectedStudent(): void {
    this.selectedStudent.set(null);
    this.studentSearch.set('');
  }

  protected closeModals(): void {
    this.modalOpen.set(false);
  }

  protected onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    if (!file) return;

    this.formError.set('');

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      this.formError.set('Parent image must be a JPG, PNG, or WEBP file.');
      input.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      this.formError.set('Parent image must be 5 MB or smaller.');
      input.value = '';
      return;
    }

    this.selectedImageFile.set(file);
    this.removeExistingImage.set(false);

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        this.imagePreviewUrl.set(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  protected clearImage(): void {
    this.selectedImageFile.set(null);
    this.imagePreviewUrl.set('');
    this.removeExistingImage.set(true);
  }

  protected save(): void {
    if (this.form.invalid || this.saving()) {
      this.form.markAllAsTouched();
      return;
    }

    this.formError.set('');
    this.saving.set(true);
    const raw = this.form.getRawValue();
    const editId = this.editingId();
    const studentId = this.selectedStudent()?.id ?? null;

    const request$ =
      editId === null
        ? this.data.addParentTestimonial({
            ...raw,
            studentId,
            parentImageFile: this.selectedImageFile(),
          })
        : this.data.updateParentTestimonial(editId, {
            ...raw,
            studentId,
            parentImageFile: this.selectedImageFile(),
            removeParentImage: this.removeExistingImage(),
          });

    request$.subscribe({
      next: () => {
        this.saving.set(false);
        this.modalOpen.set(false);
        this.flash.success(
          editId === null ? 'Parent testimonial added.' : 'Parent testimonial updated.',
        );
      },
      error: (err) => {
        this.saving.set(false);
        const httpErr = err as {
          error?: { message?: string; errors?: Record<string, string[]> };
        };
        const fieldErrors = httpErr?.error?.errors;
        const firstMsg =
          fieldErrors?.['parent_image']?.[0] ||
          (fieldErrors ? Object.values(fieldErrors)[0]?.[0] : null) ||
          httpErr?.error?.message ||
          'Failed to save parent testimonial.';
        this.formError.set(firstMsg);
        this.flash.error(firstMsg);
      },
    });
  }

  protected toggleStatus(item: AdminParentTestimonial): void {
    this.data.toggleParentTestimonial(item.id).subscribe({
      next: (res) => {
        this.flash.success(
          res.testimonial.isActive ? 'Testimonial activated.' : 'Testimonial deactivated.',
        );
      },
      error: () => {
        this.flash.error('Could not update testimonial status.');
      },
    });
  }

  protected remove(item: AdminParentTestimonial): void {
    if (typeof window !== 'undefined' && !window.confirm(`Delete testimonial by ${item.parentName}?`)) {
      return;
    }
    this.data.deleteParentTestimonial(item.id).subscribe({
      next: () => this.flash.success('Parent testimonial deleted.'),
      error: () => this.flash.error('Could not delete testimonial.'),
    });
  }

  protected initials(name: string): string {
    return name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('');
  }
}
