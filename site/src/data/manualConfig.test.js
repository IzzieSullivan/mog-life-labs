import { describe, expect, it } from 'vitest';
import { getManualConfig } from './manualConfig';

describe('manual fulfillment config', () => {
  it('defaults to a safe preview mode', () => {
    const config = getManualConfig();
    expect(config.mode).toBe('preview');
    expect(config.checkoutUrl).toBe('');
    expect(config.downloadUrl).toBe('');
    expect(config.isFree).toBe(true);
  });
});
