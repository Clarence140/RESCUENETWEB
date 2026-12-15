import "server-only";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

export const adminCookieName = "rescuenet_admin";
export const adminSessionMs = 4 * 60 * 60 * 1000;

export function getFirebase() {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const secret = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!projectId || !secret) return null;

  const existing = getApps().find((app) => app.name === "rescuenet-server");
  const account = JSON.parse(secret);
  if (account.project_id !== projectId) throw new Error("Firebase project configuration mismatch.");

  const app = existing ?? initializeApp({ credential: cert(account), projectId }, "rescuenet-server");
  return { auth: getAuth(app), db: getFirestore(app) };
}

export async function verifyAdminSession(session: string) {
  const uid = process.env.FIREBASE_ADMIN_UID;
  if (!uid) return null;

  try {
    const firebase = getFirebase();
    if (firebase && (await firebase.auth.verifySessionCookie(session, true)).uid === uid) return firebase.db;
  } catch {
    return null;
  }
  return null;
}
