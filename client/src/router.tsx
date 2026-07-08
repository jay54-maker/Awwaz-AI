import { lazy, Suspense } from 'react';
import type { ReactElement } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Loader } from './components/ui/Loader';

const AppLayout = lazy(() => import('./layouts/AppLayout').then((module) => ({ default: module.AppLayout })));
const AuthLayout = lazy(() => import('./layouts/AuthLayout').then((module) => ({ default: module.AuthLayout })));
const Chat = lazy(() => import('./pages/Chat').then((module) => ({ default: module.Chat })));
const Dashboard = lazy(() => import('./pages/Dashboard').then((module) => ({ default: module.Dashboard })));
const Landing = lazy(() => import('./pages/Landing').then((module) => ({ default: module.Landing })));
const Login = lazy(() => import('./pages/Login').then((module) => ({ default: module.Login })));
const NotFound = lazy(() => import('./pages/NotFound').then((module) => ({ default: module.NotFound })));
const Profile = lazy(() => import('./pages/Profile').then((module) => ({ default: module.Profile })));
const Reports = lazy(() => import('./pages/Reports').then((module) => ({ default: module.Reports })));
const Schemes = lazy(() => import('./pages/Schemes').then((module) => ({ default: module.Schemes })));
const Settings = lazy(() => import('./pages/Settings').then((module) => ({ default: module.Settings })));
const Signup = lazy(() => import('./pages/Signup').then((module) => ({ default: module.Signup })));

function withSuspense(element: ReactElement) {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-screen place-items-center bg-background">
          <Loader className="h-8 w-8" />
        </div>
      }
    >
      {element}
    </Suspense>
  );
}

export const router = createBrowserRouter([
  {
    element: withSuspense(<AuthLayout />),
    children: [
      { path: '/', element: withSuspense(<Landing />) },
      { path: '/login', element: withSuspense(<Login />) },
      { path: '/signup', element: withSuspense(<Signup />) },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: withSuspense(<AppLayout />),
        children: [
          { path: '/dashboard', element: withSuspense(<Dashboard />) },
          { path: '/chat', element: withSuspense(<Chat />) },
          { path: '/schemes', element: withSuspense(<Schemes />) },
          { path: '/saved-schemes', element: withSuspense(<Schemes />) },
          { path: '/profile', element: withSuspense(<Profile />) },
          { path: '/reports', element: withSuspense(<Reports />) },
          { path: '/settings', element: withSuspense(<Settings />) },
        ],
      },
    ],
  },
  { path: '*', element: withSuspense(<NotFound />) },
]);
