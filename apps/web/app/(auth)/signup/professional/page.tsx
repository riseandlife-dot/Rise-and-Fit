import { signUpProfessionalAction } from "../../actions";
import { SignUpForm } from "../SignUpForm";

export default function SignUpProfessionalPage() {
  return <SignUpForm action={signUpProfessionalAction} title="Cadastro de Personal Trainer" />;
}
