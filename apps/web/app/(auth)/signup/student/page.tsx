import { signUpStudentAction } from "../../actions";
import { SignUpForm } from "../SignUpForm";

export default function SignUpStudentPage() {
  return <SignUpForm action={signUpStudentAction} title="Cadastro de Aluno" />;
}
