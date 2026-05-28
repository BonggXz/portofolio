import { RouterProvider, createBrowserRouter } from 'react-router-dom';
import PublicLayout from './components/layout/PublicLayout';
import AdminLayout from './components/layout/AdminLayout';
import Portfolio from './app/page';
import AdminLogin from './app/admin/login';
import AdminDashboard from './app/admin/page';
import AdminTechStack from './app/admin/tech-stack';
import AdminProjects from './app/admin/projects';
import AdminAwards from './app/admin/awards';
import AdminBlog from './app/admin/blog';
import AdminComments from './app/admin/comments';
import AdminSettings from './app/admin/settings';
import { Toaster } from '@/components/ui/sonner';

const router = createBrowserRouter([
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      { index: true, element: <Portfolio /> },
    ],
  },
  {
    path: '/admin/login',
    element: <AdminLogin />,
  },
  {
    path: '/admin',
    element: <AdminLayout />,
    children: [
      { index: true, element: <AdminDashboard /> },
      { path: 'tech-stack', element: <AdminTechStack /> },
      { path: 'projects', element: <AdminProjects /> },
      { path: 'awards', element: <AdminAwards /> },
      { path: 'blog', element: <AdminBlog /> },
      { path: 'comments', element: <AdminComments /> },
      { path: 'settings', element: <AdminSettings /> },
    ],
  },
]);

export default function App() {
  return (
    <>
      <RouterProvider router={router} />
      <Toaster />
    </>
  );
}

