import React from 'react';
import { useUserStore } from '../store/UserStore';
import DashboardAdmin from '../pages/Admin/Dashboard/DashboardAdmin';
import DashboardSupervisor from '../pages/Supervisor/Dashboard/DashboardSupervisor';
import DashboardEngineer from '../pages/Engineer/Dashboard/DashboardEngineer';

const DashboardLayout = () => {
  const user = useUserStore((state) => state.user);
  const userRole = user?.role;

  // Route based on role
  switch (userRole) {
    case 'Admin':
      return <DashboardAdmin />;
    case 'Supervisor':
      return <DashboardSupervisor />;
    case 'Engineer':
      return <DashboardEngineer />;
    default:
      return <DashboardEngineer />;
  }
};

export default DashboardLayout;
