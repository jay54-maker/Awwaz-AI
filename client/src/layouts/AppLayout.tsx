import { Outlet } from 'react-router-dom';
import { MobileNav } from '@/components/MobileNav';
import { Sidebar } from '@/components/Sidebar';
import { ProfileProvider } from '@/context/ProfileContext';

export function AppLayout() {
  return (
    <ProfileProvider>
      <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-background">
        <Sidebar />
        <main className="flex flex-1 flex-col overflow-hidden lg:pl-72">
          <div className="container flex h-full flex-1 flex-col overflow-y-auto pb-28 pt-6 lg:py-8">
            <Outlet />
          </div>
        </main>
        <MobileNav />
      </div>
    </ProfileProvider>
  );
}

