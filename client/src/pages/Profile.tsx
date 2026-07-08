import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Save, UserRound } from 'lucide-react';
import { PageTransition } from '@/components/PageTransition';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { fetchProfile, saveProfile, type ProfileData } from '@/services/profile.service';
import { useToast } from '@/context/ToastContext';

const fieldLabels = [
  { key: 'name', label: 'Full name' },
  { key: 'age', label: 'Age' },
  { key: 'gender', label: 'Gender' },
  { key: 'occupation', label: 'Occupation' },
  { key: 'income', label: 'Annual income' },
  { key: 'state', label: 'State' },
  { key: 'district', label: 'District' },
  { key: 'education', label: 'Education' },
  { key: 'maritalStatus', label: 'Marital status' },
  { key: 'preferredLanguage', label: 'Preferred language' },
] as const;

export function Profile() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [profile, setProfile] = useState<ProfileData>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadProfile() {
      try {
        const data = await fetchProfile();
        setProfile(data);
      } catch {
        showToast({ type: 'error', title: 'Profile load failed', description: 'Please try again.' });
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [showToast]);

  async function handleSave() {
    try {
      setSaving(true);
      const data = await saveProfile(profile);
      setProfile(data ?? profile);
      showToast({ type: 'success', title: 'Profile updated', description: 'Your details are now saved.' });
    } catch {
      showToast({ type: 'error', title: 'Profile save failed', description: 'Please try again.' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <PageTransition>
      <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="glass max-w-4xl rounded-[24px] p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-orange-200">Profile</p>
            <h1 className="mt-2 text-3xl font-semibold text-white">Citizen Profile</h1>
            <p className="mt-2 text-sm text-muted-foreground">Keep your profile fresh so AWAAZ can suggest better schemes.</p>
          </div>
          <div className="flex items-center gap-3 rounded-[20px] border border-orange-300/20 bg-orange-400/10 px-4 py-3 text-sm text-orange-100">
            <UserRound className="h-4 w-4" />
            {user?.name ?? 'Citizen'}
          </div>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {fieldLabels.map((field) => (
            <Input
              key={field.key}
              label={field.label}
              value={String(profile[field.key as keyof ProfileData] ?? '')}
              onChange={(event) => setProfile((current) => ({ ...current, [field.key]: event.target.value }))}
              placeholder={field.label}
            />
          ))}
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">Profile data is synced with your AWAAZ workspace and chat signals.</p>
          <Button onClick={handleSave} disabled={saving}>
            <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Profile'}
          </Button>
        </div>
      </motion.section>
    </PageTransition>
  );
}
