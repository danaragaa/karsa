import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import { getFirebaseAuth, isCloudConfigured } from '../lib/firebase.ts';

export interface CloudUser {
  uid: string;
  email: string | null;
}

function toCloudUser(user: User | null): CloudUser | null {
  if (!user) return null;
  return { uid: user.uid, email: user.email };
}

function extractErrorCode(err: unknown): string {
  if (err && typeof err === 'object' && 'code' in err && typeof err.code === 'string') {
    return err.code;
  }
  return '';
}

export function translateFirebaseAuthError(err: unknown): string {
  const code = extractErrorCode(err);
  switch (code) {
    case 'auth/invalid-email':
      return 'Format alamat email belum valid.';
    case 'auth/user-disabled':
      return 'Akun ini sedang dinonaktifkan.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Email atau kata sandi salah.';
    case 'auth/email-already-in-use':
      return 'Email ini sudah terdaftar. Silakan pilih Masuk.';
    case 'auth/weak-password':
      return 'Kata sandi terlalu lemah (minimal 6 karakter).';
    case 'auth/too-many-requests':
      return 'Terlalu banyak percobaan gagal. Tunggu sebentar lalu coba lagi.';
    case 'auth/network-request-failed':
      return 'Sedang offline atau koneksi terputus. Coba lagi saat tersambung internet.';
    case 'auth/operation-not-allowed':
      return 'Login Email/Password belum diaktifkan di proyek Firebase ini.';
    case 'auth/missing-password':
      return 'Masukkan kata sandi terlebih dahulu.';
    default:
      if (err instanceof Error && err.message) return err.message;
      return 'Gagal menghubungi layanan akun cloud. Coba lagi sebentar.';
  }
}

export async function signUpWithEmail(email: string, password: string): Promise<CloudUser> {
  const auth = getFirebaseAuth();
  if (!auth) throw new Error('Sinkronisasi cloud belum dikonfigurasi pada build ini.');
  try {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    return { uid: cred.user.uid, email: cred.user.email };
  } catch (err) {
    throw new Error(translateFirebaseAuthError(err));
  }
}

export async function signInWithEmail(email: string, password: string): Promise<CloudUser> {
  const auth = getFirebaseAuth();
  if (!auth) throw new Error('Sinkronisasi cloud belum dikonfigurasi pada build ini.');
  try {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    return { uid: cred.user.uid, email: cred.user.email };
  } catch (err) {
    throw new Error(translateFirebaseAuthError(err));
  }
}

export async function signOutCloud(): Promise<void> {
  const auth = getFirebaseAuth();
  if (!auth) return;
  try {
    await signOut(auth);
  } catch (err) {
    throw new Error(translateFirebaseAuthError(err));
  }
}

export function subscribeAuthState(callback: (user: CloudUser | null) => void): () => void {
  if (!isCloudConfigured()) {
    callback(null);
    return () => {};
  }
  const auth = getFirebaseAuth();
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, (user) => {
    callback(toCloudUser(user));
  });
}
