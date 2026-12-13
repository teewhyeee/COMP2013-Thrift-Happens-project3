import AuthFormComponent from "./AuthFormComponent";
import useAuthForm from "../hooks/useAuthForm";

export default function LoginPage() {
  const auth = useAuthForm("login");

  return (
    <div>
      <h2>LOGIN</h2>
      <AuthFormComponent {...auth} currentPage="login" nextPage="register" />
    </div>
  );
}
