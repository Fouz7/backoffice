import { Pipe, type PipeTransform } from '@angular/core';

@Pipe({
  name: 'rupiah',
})
export class RupiahPipe implements PipeTransform {
  transform(value: number | string | null | undefined): string {
    const numeric = typeof value === 'string' ? Number(value) : value;
    if (numeric === null || numeric === undefined || !Number.isFinite(numeric)) {
      return 'Rp 0,00';
    }

    const isNegative = numeric < 0;
    const fixed = Math.abs(numeric).toFixed(2);
    const [integerPart, decimalPart] = fixed.split('.');
    const grouped = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

    return `${isNegative ? '-' : ''}Rp ${grouped},${decimalPart}`;
  }
}
