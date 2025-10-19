import { Redirect } from 'expo-router';

export default function Index() {
  // Redirecionar para a tela de autenticação
  return <Redirect href="/auth" />;
}
