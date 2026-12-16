import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

const EDITORIAL_SWATCHES = [
  { bg: '#2A231E', fg: '#F4D5C6', border: 'rgba(232, 84, 42, 0.35)' },
  { bg: '#1D2824', fg: '#BFE8D4', border: 'rgba(73, 179, 133, 0.35)' },
  { bg: '#27231A', fg: '#F3DFB4', border: 'rgba(220, 160, 58, 0.35)' },
  { bg: '#222228', fg: '#DCDCE8', border: 'rgba(244, 241, 234, 0.22)' },
  { bg: '#291F20', fg: '#F5C7C4', border: 'rgba(224, 79, 68, 0.35)' },
] as const;

@Component({
  selector: 'dm-avatar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (hasRealImage()) {
      <img
        [src]="src()"
        [alt]="name() || 'User avatar'"
        [style.width.px]="size()"
        [style.height.px]="size()"
        [class]="shapeClass()"
        class="shrink-0 object-cover"
      />
    } @else {
      <span
        role="img"
        [attr.aria-label]="name() || 'User avatar'"
        [style.width.px]="size()"
        [style.height.px]="size()"
        [style.fontSize.px]="fontSize()"
        [style.background]="swatch().bg"
        [style.color]="swatch().fg"
        [style.borderColor]="swatch().border"
        [class]="shapeClass()"
        class="inline-flex shrink-0 items-center justify-center border font-mono font-semibold tracking-tight select-none"
      >
        {{ initials() }}
      </span>
    }
  `,
})
export class AvatarComponent {
  readonly src = input<string | null | undefined>(null);
  readonly name = input<string | null | undefined>('');
  readonly size = input<number>(32);
  readonly rounded = input<'full' | 'xl' | 'lg'>('full');

  readonly hasRealImage = computed(() => {
    const val = (this.src() || '').trim();
    return val.length > 0 && !val.endsWith('/images/user.png');
  });

  readonly initials = computed(() => {
    const raw = (this.name() || '').trim();
    if (!raw) return 'CV';
    const parts = raw.split(/\s+/).filter(Boolean);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  });

  readonly swatch = computed(() => {
    const key = (this.name() || 'Convene').trim();
    let hash = 0;
    for (let i = 0; i < key.length; i++) {
      hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
    }
    return EDITORIAL_SWATCHES[hash % EDITORIAL_SWATCHES.length];
  });

  readonly fontSize = computed(() => Math.max(10, Math.round(this.size() * 0.36)));

  readonly shapeClass = computed(() => {
    const r = this.rounded();
    if (r === 'xl') return 'rounded-2xl';
    if (r === 'lg') return 'rounded-lg';
    return 'rounded-full';
  });
}
