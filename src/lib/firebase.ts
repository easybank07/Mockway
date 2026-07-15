import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged, User } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import firebaseConfig from "../../firebase-applet-config.json";

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// Configure Google OAuth Provider with requested Workspace Scopes
export const googleAuthProvider = new GoogleAuthProvider();

// Standard Scopes
googleAuthProvider.addScope("openid");
googleAuthProvider.addScope("email");
googleAuthProvider.addScope("profile");

// Google Drive Scopes
googleAuthProvider.addScope("https://www.googleapis.com/auth/drive");
googleAuthProvider.addScope("https://www.googleapis.com/auth/drive.file");
googleAuthProvider.addScope("https://www.googleapis.com/auth/drive.readonly");
googleAuthProvider.addScope("https://www.googleapis.com/auth/drive.metadata.readonly");

// Google Sheets Scopes
googleAuthProvider.addScope("https://www.googleapis.com/auth/spreadsheets");
googleAuthProvider.addScope("https://www.googleapis.com/auth/spreadsheets.readonly");

// Gmail Scopes
googleAuthProvider.addScope("https://mail.google.com/");
googleAuthProvider.addScope("https://www.googleapis.com/auth/gmail.send");
googleAuthProvider.addScope("https://www.googleapis.com/auth/gmail.readonly");
googleAuthProvider.addScope("https://www.googleapis.com/auth/gmail.modify");
googleAuthProvider.addScope("https://www.googleapis.com/auth/gmail.compose");

// Memory cache for Google Access Token (NOT saved in localStorage)
let cachedAccessToken: string | null = null;
let isSigningIn = false;

// Initialize auth state listener
export const initAuthListener = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user) => {
    if (user) {
      if (cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else {
        // If we don't have a cached token, we can't do Google APIs, but the user session is active.
        if (onAuthFailure) onAuthFailure();
      }
    } else {
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure();
    }
  });
};

// Sign in with Google Popup
export const googleSignIn = async (): Promise<{ user: User; accessToken: string } | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, googleAuthProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error("Failed to retrieve access token from Google Sign-In credential.");
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error) {
    console.error("Firebase/Google Sign-in failed:", error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

export const getCachedAccessToken = (): string | null => {
  return cachedAccessToken;
};

export const setCachedAccessToken = (token: string | null) => {
  cachedAccessToken = token;
};

export const googleSignOut = async () => {
  await signOut(auth);
  cachedAccessToken = null;
};
