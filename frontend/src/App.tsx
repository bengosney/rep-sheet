import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/auth/AuthContext";
import { Layout } from "@/components/Layout";
import { LoginPage } from "@/auth/pages/LoginPage";
import { RegisterPage } from "@/auth/pages/RegisterPage";
import { WorkoutListPage } from "@/workouts/pages/WorkoutListPage";
import { WorkoutDetailPage } from "@/workouts/pages/WorkoutDetailPage";
import { NewWorkoutPage } from "@/workouts/pages/NewWorkoutPage";
import type { ReactNode } from "react";

function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <p>Loading...</p>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route
              path="/"
              element={
                <RequireAuth>
                  <WorkoutListPage />
                </RequireAuth>
              }
            />
            <Route
              path="/workouts/new"
              element={
                <RequireAuth>
                  <NewWorkoutPage />
                </RequireAuth>
              }
            />
            <Route
              path="/workouts/:id"
              element={
                <RequireAuth>
                  <WorkoutDetailPage />
                </RequireAuth>
              }
            />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
