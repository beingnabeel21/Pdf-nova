import { createBrowserRouter } from "react-router";
import { Root } from "./Root";
import { HomePage } from "./pages/HomePage";
import { ToolPage } from "./pages/ToolPage";
import { PricingPage } from "./pages/PricingPage";
import { DashboardPage } from "./pages/DashboardPage";
import { StudentDashboard } from "./pages/StudentDashboard";
import { TeacherDashboard } from "./pages/TeacherDashboard";
import { BusinessDashboard } from "./pages/BusinessDashboard";
import { BusinessAutomation } from "./pages/BusinessAutomation";
import { LoginPage } from "./pages/LoginPage";
import { SignupPage } from "./pages/SignupPage";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      { index: true, Component: HomePage },
      { path: "login", Component: LoginPage },
      { path: "signup", Component: SignupPage },
      { path: "tool/:toolId", Component: ToolPage },
      { path: "student-tools", Component: StudentDashboard },
      { path: "teacher-tools", Component: TeacherDashboard },
      { path: "business-tools", Component: BusinessDashboard },
      { path: "business-automation", Component: BusinessAutomation },
      { path: "merge-pdf", Component: ToolPage },
      { path: "split-pdf", Component: ToolPage },
      { path: "rotate-pdf", Component: ToolPage },
      { path: "compress-pdf", Component: ToolPage },
      { path: "pdf-watermark", Component: ToolPage },
      { path: "pdf-locker", Component: ToolPage },
      { path: "unlock-pdf", Component: ToolPage },
      { path: "pdf-to-image", Component: ToolPage },
      { path: "pricing", Component: PricingPage },
      { path: "dashboard", Component: DashboardPage },

    ],
  },
]);
