import { db } from "./firebase";
import { 
  collection, 
  doc, 
  getDocs, 
  setDoc, 
  deleteDoc, 
  getDoc
} from "firebase/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { MockTest } from "../types";
import { INITIAL_TESTS } from "../data";

const TESTS_COLLECTION = "tests";

// Initialize Firebase Storage
let storage: any = null;
try {
  const app = db.app;
  storage = getStorage(app);
} catch (error) {
  console.warn("Firebase Storage failed to initialize:", error);
}

/**
 * Fetch all tests from Firestore.
 * If empty, automatically seed with INITIAL_TESTS so the user starts with real data.
 */
export async function getAllTestsFromFirestore(): Promise<MockTest[]> {
  try {
    const querySnapshot = await getDocs(collection(db, TESTS_COLLECTION));
    const tests: MockTest[] = [];
    
    querySnapshot.forEach((docSnap) => {
      tests.push({ id: docSnap.id, ...docSnap.data() } as MockTest);
    });

    if (tests.length === 0) {
      console.log("Firestore tests collection is empty. Seeding INITIAL_TESTS...");
      await seedInitialTests();
      return INITIAL_TESTS;
    }

    // Sort to keep newest or logical order
    return tests;
  } catch (error) {
    console.error("Error reading tests from Firestore:", error);
    // Fallback to localStorage/INITIAL_TESTS if firestore fails
    return [];
  }
}

/**
 * Seed Firestore with INITIAL_TESTS
 */
export async function seedInitialTests(): Promise<void> {
  try {
    for (const test of INITIAL_TESTS) {
      await saveTestToFirestore(test);
    }
    console.log("Seeded INITIAL_TESTS successfully to Firestore.");
  } catch (error) {
    console.error("Failed to seed initial tests:", error);
  }
}

/**
 * Save or update a mock test in Firestore
 */
export async function saveTestToFirestore(test: MockTest): Promise<void> {
  try {
    const cleanTest = JSON.parse(JSON.stringify(test)); // strip undefined fields
    const testRef = doc(db, TESTS_COLLECTION, test.id);
    await setDoc(testRef, cleanTest, { merge: true });
  } catch (error) {
    console.error(`Error saving test ${test.id} to Firestore:`, error);
    throw error;
  }
}

/**
 * Delete a mock test from Firestore
 */
export async function deleteTestFromFirestore(testId: string): Promise<void> {
  try {
    const testRef = doc(db, TESTS_COLLECTION, testId);
    await deleteDoc(testRef);
  } catch (error) {
    console.error(`Error deleting test ${testId} from Firestore:`, error);
    throw error;
  }
}

/**
 * Upload an image to Firebase Storage with a fallback to base64 if Storage fails or is unconfigured.
 */
export async function uploadImageToStorage(file: File): Promise<string> {
  if (!storage) {
    console.warn("Storage not initialized, fallback to base64");
    return convertToBase64(file);
  }

  try {
    const uniqueName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9.]/g, "_")}`;
    const storageRef = ref(storage, `test_images/${uniqueName}`);
    
    const snapshot = await uploadBytes(storageRef, file);
    const downloadUrl = await getDownloadURL(snapshot.ref);
    return downloadUrl;
  } catch (error) {
    console.error("Firebase Storage upload failed. Falling back to Base64:", error);
    return convertToBase64(file);
  }
}

/**
 * Helper to convert file to base64 data URL
 */
function convertToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
}

/**
 * Duplicate a test with a new ID and Title
 */
export async function duplicateTestInFirestore(test: MockTest): Promise<MockTest> {
  const newId = `test-${Date.now()}`;
  const duplicatedTest: MockTest = {
    ...test,
    id: newId,
    title: `${test.title} (Copy)`,
    isDraft: true, // starts as draft
    testCode: test.testCode ? `${test.testCode}-COPY` : undefined
  };
  await saveTestToFirestore(duplicatedTest);
  return duplicatedTest;
}

/**
 * Export test to JSON download
 */
export function exportTestToJson(test: MockTest): string {
  return JSON.stringify(test, null, 2);
}

/**
 * Import test from JSON string
 */
export async function importTestFromJson(jsonStr: string): Promise<MockTest> {
  try {
    const parsed = JSON.parse(jsonStr) as MockTest;
    if (!parsed.id || !parsed.title || !Array.isArray(parsed.questions)) {
      throw new Error("Invalid mock test file structure.");
    }
    // Set a new unique ID to avoid overwriting existing ones unless wanted,
    // or keep it if they are updating. Let's make sure it has a valid ID.
    const importedTest: MockTest = {
      ...parsed,
      id: parsed.id.startsWith("test-") ? parsed.id : `test-${Date.now()}`
    };
    await saveTestToFirestore(importedTest);
    return importedTest;
  } catch (error: any) {
    console.error("Failed to import test:", error);
    throw new Error(`Import error: ${error.message}`);
  }
}
