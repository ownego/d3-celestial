import { describe, it, expect } from 'vitest';
import * as mod from '../../src/index';
describe('public api', () => {
  it('exports createStarMap', () => { expect(typeof mod.createStarMap).toBe('function'); });
});
