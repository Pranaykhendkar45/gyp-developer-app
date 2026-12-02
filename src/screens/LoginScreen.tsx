import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { signInWithEmailAndPassword } from 'firebase/auth';
import AuthForm from '../components/AuthForm';
import { auth } from '../services/firebase';
import type { RootStackParamList } from '../types';

export default function LoginScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'Login'>) {
  return (
    <AuthForm
      title="Log in to find projects"
      submitLabel="Log in"
      switchLabel="New here? Create an account"
      onSubmit={(email, password) => signInWithEmailAndPassword(auth, email, password)}
      onSwitch={() => navigation.navigate('Register')}
    />
  );
}
