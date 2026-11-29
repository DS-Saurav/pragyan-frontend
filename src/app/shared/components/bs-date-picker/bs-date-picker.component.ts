import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { LucideCalendar, LucideChevronLeft, LucideChevronRight } from '@lucide/angular';

const BS_MONTHS = [
  'Baisakh',
  'Jestha',
  'Ashadh',
  'Shrawan',
  'Bhadra',
  'Ashwin',
  'Kartik',
  'Mangsir',
  'Poush',
  'Magh',
  'Falgun',
  'Chaitra',
];

// Days per month for Bikram Sambat years 2055–2088.
const BS_YEAR_DAYS: Record<number, number[]> = {
  2055: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2056: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  2057: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2058: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2059: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2060: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  2061: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2062: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2063: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2064: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  2065: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2066: [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 29, 31],
  2067: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2068: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  2069: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2070: [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30],
  2071: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2072: [31, 32, 31, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  2073: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2074: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30],
  2075: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2076: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30],
  2077: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2078: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30],
  2079: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2080: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30],
  2081: [31, 31, 32, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2082: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2083: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2084: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30],
  2085: [31, 31, 32, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2086: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2087: [31, 32, 31, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  2088: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
};

const DEFAULT_MONTH_DAYS = [31, 31, 32, 31, 31, 30, 30, 29, 30, 29, 30, 30];

@Component({
  selector: 'app-bs-date-picker',
  standalone: true,
  imports: [LucideCalendar, LucideChevronLeft, LucideChevronRight],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="relative">
      <div class="relative">
        <input
          type="text"
          [value]="value()"
          (input)="onManualInput($event)"
          (focus)="openPicker()"
          (blur)="blurred.emit()"
          [placeholder]="placeholder()"
          class="h-10 w-full rounded-xl border border-[#cbd5e1] bg-white pr-10 pl-3.5 text-sm text-[#123552] placeholder:text-slate-400 transition focus:border-[#1c629e] focus:outline-none focus:ring-2 focus:ring-[#1c629e]/15"
        />
        <button
          type="button"
          (click)="togglePicker()"
          aria-label="Open B.S. calendar"
          class="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 transition hover:text-[#1c629e]"
        >
          <svg lucideCalendar [size]="16"></svg>
        </button>
      </div>

      @if (open()) {
        <div
          class="absolute left-0 top-full z-50 mt-1.5 w-72 rounded-2xl border border-[#e4eaf2] bg-white p-3.5 shadow-xl"
        >
          <!-- Year & Month Controls -->
          <div class="mb-3 flex items-center justify-between gap-1.5">
            <button
              type="button"
              (click)="prevMonth()"
              aria-label="Previous month"
              class="flex h-8 w-8 items-center justify-center rounded-lg border border-[#e4eaf2] text-slate-600 transition hover:bg-[#eaf4fb] hover:text-[#1c629e]"
            >
              <svg lucideChevronLeft [size]="15"></svg>
            </button>

            <div class="flex flex-1 items-center gap-1.5">
              <select
                [value]="viewMonth()"
                (change)="viewMonth.set(+$any($event.target).value)"
                class="h-8 flex-1 rounded-lg border border-[#cbd5e1] bg-white px-2 text-xs font-semibold text-[#123552] focus:border-[#1c629e] focus:outline-none"
              >
                @for (m of months; track m; let i = $index) {
                  <option [value]="i + 1">{{ m }}</option>
                }
              </select>
              <select
                [value]="viewYear()"
                (change)="viewYear.set(+$any($event.target).value)"
                class="h-8 w-20 rounded-lg border border-[#cbd5e1] bg-white px-2 text-xs font-semibold text-[#123552] focus:border-[#1c629e] focus:outline-none"
              >
                @for (y of years; track y) {
                  <option [value]="y">{{ y }}</option>
                }
              </select>
            </div>

            <button
              type="button"
              (click)="nextMonth()"
              aria-label="Next month"
              class="flex h-8 w-8 items-center justify-center rounded-lg border border-[#e4eaf2] text-slate-600 transition hover:bg-[#eaf4fb] hover:text-[#1c629e]"
            >
              <svg lucideChevronRight [size]="15"></svg>
            </button>
          </div>

          <!-- Days Grid -->
          <div class="grid grid-cols-7 gap-1">
            @for (day of daysInViewMonth(); track day) {
              <button
                type="button"
                (click)="selectDay(day)"
                [class]="
                  'flex h-8 w-full items-center justify-center rounded-lg text-xs font-semibold transition ' +
                  (isSelected(day)
                    ? 'bg-[#1c629e] text-white shadow-xs'
                    : 'text-[#123552] hover:bg-[#eaf4fb] hover:text-[#1c629e]')
                "
              >
                {{ day }}
              </button>
            }
          </div>

          <div class="mt-3 flex items-center justify-between border-t border-[#e4eaf2] pt-2.5 text-[11px]">
            <span class="text-slate-400">Format: YYYY-MM-DD (B.S.)</span>
            <button
              type="button"
              (click)="open.set(false)"
              class="font-semibold text-[#1c629e] hover:underline"
            >
              Done
            </button>
          </div>
        </div>
      }
    </div>
  `,
})
export class BsDatePickerComponent {
  private readonly hostRef = inject(ElementRef<HTMLElement>);

  readonly value = input<string>('');
  readonly placeholder = input<string>('YYYY-MM-DD');
  readonly valueChange = output<string>();
  readonly blurred = output<void>();

  protected readonly months = BS_MONTHS;
  protected readonly years = Array.from({ length: 41 }, (_, i) => 2050 + i);
  protected readonly open = signal(false);
  protected readonly viewYear = signal(2075);
  protected readonly viewMonth = signal(1);

  protected readonly daysInViewMonth = computed(() => {
    const year = this.viewYear();
    const monthIdx = Math.max(0, Math.min(11, this.viewMonth() - 1));
    const daysCount = (BS_YEAR_DAYS[year] ?? DEFAULT_MONTH_DAYS)[monthIdx] ?? 30;
    return Array.from({ length: daysCount }, (_, i) => i + 1);
  });

  constructor() {
    effect(() => {
      const parsed = this.parseBsDate(this.value());
      if (parsed) {
        this.viewYear.set(parsed.year);
        this.viewMonth.set(parsed.month);
      }
    });
  }

  @HostListener('document:click', ['$event'])
  protected onDocumentClick(event: MouseEvent): void {
    if (!this.open()) return;
    if (!this.hostRef.nativeElement.contains(event.target as Node)) {
      this.open.set(false);
    }
  }

  protected openPicker(): void {
    this.open.set(true);
  }

  protected togglePicker(): void {
    this.open.update((prev) => !prev);
  }

  protected onManualInput(event: Event): void {
    const next = (event.target as HTMLInputElement).value;
    this.valueChange.emit(next);
  }

  protected prevMonth(): void {
    if (this.viewMonth() === 1) {
      this.viewMonth.set(12);
      this.viewYear.update((y) => Math.max(2050, y - 1));
    } else {
      this.viewMonth.update((m) => m - 1);
    }
  }

  protected nextMonth(): void {
    if (this.viewMonth() === 12) {
      this.viewMonth.set(1);
      this.viewYear.update((y) => Math.min(2090, y + 1));
    } else {
      this.viewMonth.update((m) => m + 1);
    }
  }

  protected selectDay(day: number): void {
    const mm = String(this.viewMonth()).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    this.valueChange.emit(`${this.viewYear()}-${mm}-${dd}`);
    this.open.set(false);
  }

  protected isSelected(day: number): boolean {
    const parsed = this.parseBsDate(this.value());
    if (!parsed) return false;
    return (
      parsed.year === this.viewYear() &&
      parsed.month === this.viewMonth() &&
      parsed.day === day
    );
  }

  private parseBsDate(raw: string): { year: number; month: number; day: number } | null {
    const match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(raw.trim());
    if (!match) return null;
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    if (year < 2050 || year > 2090 || month < 1 || month > 12 || day < 1 || day > 32) {
      return null;
    }
    return { year, month, day };
  }
}
