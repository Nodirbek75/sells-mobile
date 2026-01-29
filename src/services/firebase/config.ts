import firebase from '@react-native-firebase/app';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

// Firebase is auto-initialized via GoogleService-Info.plist (iOS)
// and google-services.json (Android)

export const firebaseAuth = auth;
export const db = firestore;

// Check if Firebase is initialized
export const isFirebaseInitialized = (): boolean => {
  return firebase.apps.length > 0;
};

// Get current user
export const getCurrentUser = () => {
  return auth().currentUser;
};

// Get server timestamp
export const serverTimestamp = () => {
  return firestore.FieldValue.serverTimestamp();
};

export default firebase;
