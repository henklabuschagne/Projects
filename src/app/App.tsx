import { RouterProvider } from "react-router";
import { router } from "./routes";
import { AuthProvider, useAuth } from "./lib/auth-context";
import { LoginPage } from "./components/login-page";

function AuthGate() {
  const { currentUser } = useAuth();
  if (!currentUser) return <LoginPage />;
  return <RouterProvider router={router} />;
}

export default function App() {
  return (
    <AuthProvider>
      <AuthGate />
    </AuthProvider>
  );
}
