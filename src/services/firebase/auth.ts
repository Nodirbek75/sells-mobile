import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import { db } from './config';
import { User, DEFAULT_OWNER_PERMISSIONS, DEFAULT_CASHIER_PERMISSIONS } from '../../types';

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

// ==================== CASHIER MANAGEMENT ====================

// Firebase Web API Key for REST API calls
const FIREBASE_API_KEY = 'AIzaSyArC28j6ph0AV8JrtxfAx97PzVlV6OgI7o';

export interface CashierData {
  email: string;
  password: string;
  name: string;
  storeId: string;
}

export interface CashierResult {
  success: boolean;
  cashier?: User;
  error?: string;
}

// Create cashier using Firebase REST API (doesn't sign out current user)
export const createCashier = async (data: CashierData): Promise<CashierResult> => {
  try {
    // Create user via Firebase REST API
    const response = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${FIREBASE_API_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: data.email,
          password: data.password,
          returnSecureToken: false,
        }),
      }
    );

    const result = await response.json();

    if (result.error) {
      return {
        success: false,
        error: result.error.message || 'Failed to create cashier',
      };
    }

    const cashierUser: User = {
      id: result.localId,
      email: data.email,
      name: data.name,
      role: 'cashier',
      storeId: data.storeId,
      permissions: DEFAULT_CASHIER_PERMISSIONS,
      createdAt: new Date(),
    };

    // Save cashier to Firestore
    await db().collection('users').doc(cashierUser.id).set({
      email: cashierUser.email,
      name: cashierUser.name,
      role: cashierUser.role,
      storeId: cashierUser.storeId,
      permissions: cashierUser.permissions,
      createdAt: cashierUser.createdAt,
      updatedAt: new Date(),
    });

    return { success: true, cashier: cashierUser };
  } catch (error: any) {
    console.error('Create cashier error:', error);
    return {
      success: false,
      error: error.message || 'Failed to create cashier',
    };
  }
};

// Get all cashiers for a store
export const getStoreCashiers = async (storeId: string): Promise<User[]> => {
  try {
    const snapshot = await db()
      .collection('users')
      .where('storeId', '==', storeId)
      .where('role', '==', 'cashier')
      .get();

    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        email: data.email || '',
        name: data.name || '',
        role: data.role || 'cashier',
        storeId: data.storeId || '',
        permissions: data.permissions || DEFAULT_CASHIER_PERMISSIONS,
        createdAt: data.createdAt?.toDate() || new Date(),
      } as User;
    });
  } catch (error) {
    console.error('Get cashiers error:', error);
    return [];
  }
};

// Delete/deactivate a cashier
export const deleteCashier = async (cashierId: string): Promise<{ success: boolean; error?: string }> => {
  try {
    // We can't delete Firebase Auth user from client SDK
    // So we just remove the Firestore document (user can't login to any store)
    await db().collection('users').doc(cashierId).delete();
    return { success: true };
  } catch (error: any) {
    console.error('Delete cashier error:', error);
    return {
      success: false,
      error: error.message || 'Failed to delete cashier',
    };
  }
};
