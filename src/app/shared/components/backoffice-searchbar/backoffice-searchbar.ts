import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  type ElementRef,
  afterRenderEffect,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { Tooltip } from 'primeng/tooltip';

@Component({
  selector: 'backoffice-searchbar',
  imports: [Tooltip],
  templateUrl: './backoffice-searchbar.html',
  styleUrl: './backoffice-searchbar.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BackofficeSearchbar {
  private readonly destroyRef = inject(DestroyRef);
  private readonly marqueeHost = viewChild<ElementRef<HTMLElement>>('marqueeHost');
  private readonly measureText = viewChild<ElementRef<HTMLElement>>('measureText');

  readonly value = model('');
  readonly placeholder = input('');
  readonly searchLabel = input('Search');
  readonly clearLabel = input('Clear');

  readonly searched = output<string>();

  protected readonly shouldMarquee = signal(false);

  constructor() {
    let observer: ResizeObserver | null = null;

    afterRenderEffect(() => {
      this.placeholder();
      this.value();
      const host = this.marqueeHost()?.nativeElement;
      const text = this.measureText()?.nativeElement;

      if (!host || !text) {
        this.shouldMarquee.set(false);
        return;
      }

      const checkOverflow = (): void => {
        this.shouldMarquee.set(text.scrollWidth > host.clientWidth + 2);
      };

      checkOverflow();

      if (!observer && typeof ResizeObserver !== 'undefined') {
        observer = new ResizeObserver(checkOverflow);
        observer.observe(host);
      }
    });

    this.destroyRef.onDestroy(() => {
      observer?.disconnect();
    });
  }

  protected onInput(event: Event): void {
    const nextValue = (event.target as HTMLInputElement).value;
    this.value.set(nextValue);
    this.searched.emit(nextValue);
  }

  protected onClear(): void {
    this.value.set('');
    this.searched.emit('');
  }

  protected onSubmit(): void {
    this.searched.emit(this.value());
  }
}
