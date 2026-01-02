import { Switch, Route, Router } from "wouter";
import { Provider } from "react-redux";
import { useHashLocation } from "wouter/use-hash-location";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "./components/ui/toaster";
import { TooltipProvider } from "./components/ui/tooltip";

import ProtectedRoute from "./components/auth/ProtectedRoute";
import { AuthProvider } from "./components/auth/AuthContext";

import Dashboard from "./pages/dashboard";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";
import ApprovalPending from "./pages/auth/ApprovalPending";
import VerificationPending from "./pages/auth/VerificationPending";

import NotFound from "./components/not-found";
import { QuotationForm } from "./pages/quotations/components/QuotationForm";

import EditProfilePage from "./pages/dashboard/profile/EditProfilePage";
import ChangePasswordPage from "./pages/dashboard/profile/ChangePasswordPage";

import AdminUsersPage from "./pages/dashboard/users/AdminUsersPage";
import AdminCompaniesPage from "./pages/dashboard/companies/CompaniesPage";
import AdminQuotationsPage from "./pages/quotations/AdminQuotationsPage";
import AdminAccessoriesPage from "./pages/dashboard/accessories/AdminAccessoriesPage";
import AdminCategoriesPage from "./pages/dashboard/categories/AdminCategoriesPage";
import AdminBanksPage from "./pages/dashboard/bank/AdminCompaniesPage";

import { store } from "./pages/quotations/store";

function AppRoutes() {
  return (
    <Switch>
      {/* Protected pages */}
      <Route path="/">
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/quotations/">
        <ProtectedRoute>
          <AdminQuotationsPage />
        </ProtectedRoute>
      </Route>
      <Route path="/quotations/:id/page/:page">
        <ProtectedRoute>
          <QuotationForm />
        </ProtectedRoute>
      </Route>

      <Route path="/profile">
        <ProtectedRoute>
          <EditProfilePage />
        </ProtectedRoute>
      </Route>
      <Route path="/change-password">
        <ProtectedRoute>
          <ChangePasswordPage />
        </ProtectedRoute>
      </Route>

      {/* Admin Routes */}

      <Route path="/admin/users">
        <ProtectedRoute>
          <AdminUsersPage />
        </ProtectedRoute>
      </Route>

      <Route path="/admin/companies">
        <ProtectedRoute>
          <AdminCompaniesPage />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/bank-accounts">
        <ProtectedRoute>
          <AdminBanksPage />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/accessories">
        <ProtectedRoute>
          <AdminAccessoriesPage />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/categories">
        <ProtectedRoute>
          <AdminCategoriesPage />
        </ProtectedRoute>
      </Route>



      {/* Public pages */}
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/forgot-password" component={ForgotPassword} />
      <Route path="/reset-password" component={ResetPassword} />
      <Route path="/approval-pending" component={ApprovalPending} />
      <Route path="/verification-pending" component={VerificationPending} />

      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <AuthProvider>
            <Router hook={useHashLocation}>
              <AppRoutes />
            </Router>
          </AuthProvider>
        </TooltipProvider>
      </QueryClientProvider>
    </Provider>
  );
}
