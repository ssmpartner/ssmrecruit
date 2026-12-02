type LoginResult = { error: Error | null };
type InvokeResult = { data: { exists?: boolean; error?: string } | null; error: Error | null };

/** Invalid credentials do not tell us whether an account exists. Check first;
 * bootstrap only after an explicit negative response, never reset passwords. */
export async function signInPreview(
  email: string,
  password: string,
  signIn: () => Promise<LoginResult>,
  invoke: (body: { email: string; password?: string; check_only?: boolean }) => Promise<InvokeResult>,
): Promise<LoginResult> {
  const first = await signIn();
  if (!first.error) return first;
  const raw = first.error.message.toLowerCase();
  if (!['invalid', 'credentials', 'zugangsdaten'].some(part => raw.includes(part))) return first;
  try {
    const check = await invoke({ email, check_only: true });
    if (check.error || check.data?.error || check.data?.exists !== false) return first;
    const created = await invoke({ email, password });
    if (created.error || created.data?.error) return first;
    return await signIn();
  } catch {
    return first;
  }
}