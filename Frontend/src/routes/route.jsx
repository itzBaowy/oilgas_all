import {
  createBrowserRouter,
  Navigate,
  useLocation,
  useParams,
  Outlet,
} from "react-router-dom";
import SignInPage from "../pages/Auth/SignInPage";
import ForgotPassword from "../pages/Auth/ForgotPassword";
import OTPForm from "../pages/Auth/OTPForm";
import { GGLoginCallback } from "../pages/Auth/GGLoginCallback";
import Unauthorized from "../pages/Auth/Unauthorized";
import { useUserStore } from "../store/UserStore";
import { authCookie } from "@/utils/AuthCookie";
import Layout from "@/layouts/Layout";
import DynamicComponent from "./DynamicComponent";
import { buildMenuByPermissions, menuConfig } from "@/configs/menuConfig";
import Profile from "@/pages/Auth/Profile";
import { FailGGLoginCallback } from "@/pages/Auth/FailGGLoginCallback";
import UserOverview from "@/components/profile/UserOverview";
import Security from "@/components/profile/Security";
import UserLayout from "@/layouts/UserLayout";
import PageNotFound from "@/pages/Error/PageNotFound";
import Test from "@/TestComponent/test";
import Instrument3DViewer from "@/pages/3DModel/Instrument3DViewer";
import DinoGame from "@/pages/TestFeature/TestButton";
import SnakeGame from "@/pages/TestFeature/TestSelection";

// Import Oil Management Components
import OilTransfer from "@/pages/Supervisor/Warehouse/OilTransfer";
import OilReceive from "@/pages/Supervisor/Warehouse/OilReceive";
import OilControl from "@/pages/Supervisor/Warehouse/OilControl";

// Import Simulator Component
import OilPumpSimulator from "@/pages/Simulator/OilPumpSimulator";

export const PrivateRoute = ({ requiredMenuId }) => {
  const user = useUserStore((state) => state.user);
  const { role } = useParams();
  const location = useLocation();
  const isAuthenticated = authCookie.getAccessToken();

  if (!user || !isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (role && role.toLowerCase() !== user.role.toLowerCase()) {
    return <Navigate to="/unauthorized" replace />;
  }

  if (requiredMenuId) {
    const allowedIds = buildMenuByPermissions(user.permissions);
    const hasPermission =
      allowedIds === "ALL" || allowedIds.has(requiredMenuId);
    if (!hasPermission) return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
};

// Guard cho Public Routes (Login, Register...)
export const PublicRoute = ({ children }) => {
  const user = useUserStore((state) => state.user);
  const isAuthenticated = authCookie.getAccessToken();

  if (isAuthenticated && user) {
    return <Navigate to={`/${user.role.toLowerCase()}`} replace />;
  }

  return children;
};

const PermissionRoute = ({ children, menuId }) => {
  const user = useUserStore((state) => state.user);
  const location = useLocation();

  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;

  const allowedIds = buildMenuByPermissions(user.permissions);
  const hasPermission = allowedIds === "ALL" || allowedIds.has(menuId);
  const isEngineerRoute = menuId === "my-tasks";
  const isActionApprovalRoute = menuId === "incident-management.action-approval";
  const isEngineer = String(user.role || "").toLowerCase() === "engineer";
  const isSupervisor = String(user.role || "").toLowerCase() === "supervisor";

  if (
    !hasPermission ||
    (isEngineerRoute && !isEngineer) ||
    (isActionApprovalRoute && !isSupervisor)
  ) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

const getAllRoutes = (menu) => {
  let routes = [];
  menu.forEach((cat) => {
    cat.items.forEach((item) => {
      routes.push(item);
      if (item.subItems) routes.push(...item.subItems);
    });
  });
  return routes;
};

export const router = createBrowserRouter([
  {
    element: (
      <PublicRoute>
        <Outlet />
      </PublicRoute>
    ),
    children: [
      { path: "/", element: <Navigate to="/login" replace /> },
      { path: "login", element: <SignInPage /> },
      { path: "forgot-password", element: <ForgotPassword /> },
      { path: "otp", element: <OTPForm /> },
    ],
  },

  {
    path: "/:role",
    element: <PrivateRoute />,
    children: [
      {
        element: <Layout />,
        children: [
          { index: true, element: <Navigate to="dashboard" replace /> },
        

          //các bạn sẽ cấu hình các route khác menu sidebar ở đây nhen----
          { path: "instrument-3d-viewer", element: <PermissionRoute menuId="3d-simulator"><Instrument3DViewer /></PermissionRoute> },
          
          // Oil Management Routes (không có trong menu sidebar)
          { path: "oil-receive", element: <PermissionRoute menuId="oil-receive"><OilReceive /></PermissionRoute> },
          { path: "oil-transfer", element: <PermissionRoute menuId="oil-transfer"><OilTransfer /></PermissionRoute> },
          { path: "oil-transaction", element: <PermissionRoute menuId="oil-transaction"><OilControl /></PermissionRoute> },
          { path: "simulator", element: <PermissionRoute menuId="simulator"><OilPumpSimulator /></PermissionRoute> },

          //--------------------------------------------------------------
          //Không được sửa code dưới đây nhó
          ...getAllRoutes(menuConfig).map((route) => ({
            path: route.path,
            element: (
              <PermissionRoute menuId={route.id}>
                <DynamicComponent
                  componentName={route.label}
                  loaderId={route.id}
                />
              </PermissionRoute>
            ),
          })),
        ],
      },
      {
        element: <UserLayout />,
        children: [
          {
            path: "profile",
            element: <Profile />,
            children: [
              { index: true, element: <Navigate to="overview" replace /> },
              { path: "overview", element: <UserOverview /> },
              { path: "security", element: <Security /> },
            ],
          },
        ],
      },
    ],
  },
  { path: "unauthorized", element: <Unauthorized /> },
  { path: "login-callback", element: <GGLoginCallback /> },
  { path: "google-fail", element: <FailGGLoginCallback /> },
  { path: "sys/ui-check", element: <DinoGame /> },
  { path: "sys/input-test", element: <SnakeGame /> },
  { path: "*", element: <PageNotFound /> },
  { path: "test", element: <Test /> },
]);

export const AutoRedirect = (role) => {
  return `/${role.toLowerCase()}`;
};
