// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { signInPreview } from '@/lib/preview-login';

const email = 'developer@example.test';
const password = 'test-only-password';
const failure = { error: new Error('Invalid login credentials') };

describe('preview login bootstrap', () => {
  it('uses existing credentials without invoking bootstrap on success', async () => {
    const invoke = vi.fn();
    expect(await signInPreview(email, password, vi.fn().mockResolvedValue({ error: null }), invoke)).toEqual({ error: null });
    expect(invoke).not.toHaveBeenCalled();
  });
  it('never creates or changes an existing account after a wrong password', async () => {
    const invoke = vi.fn().mockResolvedValue({ data: { exists: true }, error: null });
    expect(await signInPreview(email, password, vi.fn().mockResolvedValue(failure), invoke)).toBe(failure);
    expect(invoke.mock.calls).toEqual([[{ email, check_only: true }]]);
  });
  it('creates an absent account once then signs in normally', async () => {
    const signIn = vi.fn().mockResolvedValueOnce(failure).mockResolvedValueOnce({ error: null });
    const invoke = vi.fn().mockResolvedValueOnce({ data: { exists: false }, error: null }).mockResolvedValueOnce({ data: {}, error: null });
    expect(await signInPreview(email, password, signIn, invoke)).toEqual({ error: null });
    expect(invoke.mock.calls).toEqual([[{ email, check_only: true }], [{ email, password }]]);
    expect(signIn).toHaveBeenCalledTimes(2);
  });
  it.each([
    { data: null, error: new Error('Lookup failed') },
    { data: {}, error: null },
    { data: { error: 'Not permitted' }, error: null },
  ])('fails closed if absence is not confirmed: %j', async check => {
    const invoke = vi.fn().mockResolvedValue(check);
    expect(await signInPreview(email, password, vi.fn().mockResolvedValue(failure), invoke)).toBe(failure);
    expect(invoke).toHaveBeenCalledTimes(1);
  });
  it('keeps a concurrent creation conflict as a login error without retry', async () => {
    const signIn = vi.fn().mockResolvedValue(failure);
    const invoke = vi.fn().mockResolvedValueOnce({ data: { exists: false }, error: null }).mockResolvedValueOnce({ data: null, error: new Error('409') });
    expect(await signInPreview(email, password, signIn, invoke)).toBe(failure);
    expect(signIn).toHaveBeenCalledTimes(1);
  });
  it('does not bootstrap on network or other authentication errors', async () => {
    const invoke = vi.fn();
    const networkError = { error: new Error('Network unavailable') };
    expect(await signInPreview(email, password, vi.fn().mockResolvedValue(networkError), invoke)).toBe(networkError);
    expect(invoke).not.toHaveBeenCalled();
  });
});