import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import AuthForm from '../components/AuthForm';
import { auth } from '../services/firebase';
import type { RootStackParamList } from '../types';

export default function RegisterScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'Register'>) {
  return (
    <AuthForm
      title="Create account"
      submitLabel="Register"
      switchLabel="Already have an account? Log in"
      onSubmit={(email, password) => createUserWithEmailAndPassword(auth, email, password)}
      onSwitch={() => navigation.goBack()}
    />
  );
}
