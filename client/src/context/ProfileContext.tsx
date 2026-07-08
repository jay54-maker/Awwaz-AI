import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { fetchProfile, type ProfileData } from '@/services/profile.service';
import { fetchSchemes, type SchemesResponse } from '@/services/schemes.service';
import { useAuth } from '@/hooks/useAuth';

interface ProfileContextType {
  profile: ProfileData | null;
  schemes: SchemesResponse;
  completionScore: number;
  loading: boolean;
  error: string | null;
  refreshData: () => Promise<void>;
}

const ProfileContext = createContext<ProfileContextType | null>(null);

const PROFILE_FIELDS: Array<keyof ProfileData> = [
  'name', 'age', 'gender', 'occupation', 'income', 
  'state', 'district', 'education', 'maritalStatus', 
  'farmer', 'student', 'widow', 'disability', 'landOwner', 'preferredLanguage'
];

export function ProfileProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [schemes, setSchemes] = useState<SchemesResponse>({ 
    eligible: [], needsInfo: [], notEligible: [], 
    readinessScore: 0, profileCompletion: 0, 
    statistics: { eligibleCount: 0, needsInfoCount: 0, documentsRequired: 0 }, 
    saved: [] 
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    
    try {
      setError(null);
      const [profileData, schemesData] = await Promise.all([
        fetchProfile(),
        fetchSchemes(),
      ]);
      setProfile(profileData);
      setSchemes(schemesData);
    } catch (err) {
      console.error('[ProfileContext] Failed to load data:', err);
      setError('Unable to load profile data.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <ProfileContext.Provider value={{ profile, schemes, completionScore: schemes.profileCompletion, loading, error, refreshData: loadData }}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfileContext() {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error('useProfileContext must be used within a ProfileProvider');
  }
  return context;
}
