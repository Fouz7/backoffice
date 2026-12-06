import { RupiahPipe } from './rupiah.pipe';

describe('RupiahPipe', () => {
  const pipe = new RupiahPipe();

  it('should format whole numbers with dot thousands and ,00 decimals', () => {
    expect(pipe.transform(10000000)).toBe('Rp 10.000.000,00');
    expect(pipe.transform(500)).toBe('Rp 500,00');
  });

  it('should preserve decimal values with comma separator', () => {
    expect(pipe.transform(12500000.5)).toBe('Rp 12.500.000,50');
    expect(pipe.transform(9876543.25)).toBe('Rp 9.876.543,25');
  });

  it('should handle negative, null, undefined, and invalid values safely', () => {
    expect(pipe.transform(-250000)).toBe('-Rp 250.000,00');
    expect(pipe.transform(null)).toBe('Rp 0,00');
    expect(pipe.transform(undefined)).toBe('Rp 0,00');
    expect(pipe.transform(Number.NaN)).toBe('Rp 0,00');
  });
});
