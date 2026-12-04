import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

export default function ResetPassword() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY' || session) setReady(true);
    });
    supabase.auth.getSession().then(({ data: s }) => { if (s.session) setReady(true); });
    return () => data.subscription.unsubscribe();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) return toast.error('Das Passwort muss mindestens 8 Zeichen haben.');
    if (password !== confirm) return toast.error('Die Passwörter stimmen nicht überein.');
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) return toast.error('Passwort konnte nicht gespeichert werden. Bitte Link erneut anfordern.');
    toast.success('Passwort gespeichert.');
    navigate('/');
  };

  const input = 'mt-1 h-10 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring';

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-md rounded-2xl border bg-card p-8 shadow-lg space-y-5">
        <h1 className="text-2xl font-bold" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Neues Passwort setzen</h1>
        {!ready ? (
          <p className="text-sm text-muted-foreground">Link wird geprüft… Falls nichts passiert, fordere auf der Login-Seite einen neuen Link an.</p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium" htmlFor="pw">Neues Passwort</label>
              <input id="pw" type="password" value={password} onChange={e => setPassword(e.target.value)} className={input} required />
            </div>
            <div>
              <label className="text-sm font-medium" htmlFor="pw2">Passwort bestätigen</label>
              <input id="pw2" type="password" value={confirm} onChange={e => setConfirm(e.target.value)} className={input} required />
            </div>
            <button type="submit" disabled={loading} className="flex h-11 w-full items-center justify-center rounded-xl bg-primary text-sm font-semibold text-primary-foreground disabled:opacity-50">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Passwort speichern'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
