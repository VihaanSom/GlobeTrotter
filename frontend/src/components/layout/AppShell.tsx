import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

const AppShell = () => {
  return (
    <div className="min-h-screen bg-base-100 flex flex-col">
      <Navbar />
      <main className="flex-1 w-full">
        <Outlet />
      </main>
    </div>
  );
};

export default AppShell;
