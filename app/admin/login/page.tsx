import { authProvider } from "@/lib/config";
import FirebaseLogin from "./FirebaseLogin";
import PasswordLogin from "./PasswordLogin";

// Read the setting on each request, not once at build time.
export const dynamic = "force-dynamic";

export default function LoginPage() {
  return authProvider() === "firebase" ? <FirebaseLogin /> : <PasswordLogin />;
}
