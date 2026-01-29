import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import { db } from './config';
import { User, DEFAULT_OWNER_PERMISSIONS } from '../../types';

export interface AuthResult {
  success: boolean;
  user?: User;
  error?: string;
}

// Sign up with email and password
export const signUp = async (
  email: string,
  password: string,
  name: string
): Promise<AuthResult> => {
  try {
    const userCredential = await auth().createUserWithEmailAndPassword(email, password);
    const firebaseUser = userCredential.user;

    // Update display name
    await firebaseUser.updateProfile({ displayName: name });

    const user: User = {
      id: firebaseUser.uid,
      email: firebaseUser.email || email,
      name: name,
      role: 'owner',
      storeId: '', // Will be set after store setup
      permissions: DEFAULT_OWNER_PERMISSIONS,
      createdAt: new Date(),
    };

    return { success: true, user };
  } catch (error: any) {
    console.error('Sign up error:', error);
    return {
      success: false,
      error: error.message || 'Failed to sign up',
    };
  }
};

// Sign in with email and password
export const signIn = async (
  email: string,
  password: string
): Promise<AuthResult> => {
  try {
    const userCredential = await auth().signInWithEmailAndPassword(email, password);
    const firebaseUser = userCredential.user;

    // Fetch user data from Firestore
    const userDoc = await db()
      .collection('users')
      .doc(firebaseUser.uid)
      .get();

    const userData = userDoc.data();
    if (userData) {
      const user: User = {
        id: firebaseUser.uid,
        email: firebaseUser.email || email,
        name: userData?.name || firebaseUser.displayName || '',
        role: userData?.role || 'owner',
        storeId: userData?.storeId || '',
        permissions: userData?.permissions || DEFAULT_OWNER_PERMISSIONS,
        createdAt: userData?.createdAt?.toDate() || new Date(),
      };
      return { success: true, user };
    }

    // If no user doc, create basic user object
    const user: User = {
      id: firebaseUser.uid,
      email: firebaseUser.email || email,
      name: firebaseUser.displayName || '',
      role: 'owner',
      storeId: '',
      permissions: DEFAULT_OWNER_PERMISSIONS,
      createdAt: new Date(),
    };

    return { success: true, user };
  } catch (error: any) {
    console.error('Sign in error:', error);
    return {
      success: false,
      error: error.message || 'Failed to sign in',
    };
  }
};

// Sign out
export const signOut = async (): Promise<{ success: boolean; error?: string }> => {
  try {
    await auth().signOut();
    return { success: true };
  } catch (error: any) {
    console.error('Sign out error:', error);
    return {
      success: false,
      error: error.message || 'Failed to sign out',
    };
  }
};

// Save user to Firestore
export const saveUserToFirestore = async (user: User): Promise<void> => {
  await db().collection('users').doc(user.id).set({
    email: user.email,
    name: user.name,
    role: user.role,
    storeId: user.storeId,
    permissions: user.permissions,
    createdAt: user.createdAt,
    updatedAt: new Date(),
  });
};

// Listen to auth state changes
export const onAuthStateChanged = (
  callback: (user: FirebaseAuthTypes.User | null) => void
) => {
  return auth().onAuthStateChanged(callback);
};

// Get current Firebase user
export const getCurrentFirebaseUser = (): FirebaseAuthTypes.User | null => {
  return auth().currentUser;
};
