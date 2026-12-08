
import { initializeApp, cert, getApps, getApp } from "firebase-admin/app";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const serviceAccountPath = resolve(
  process.cwd(),
  "firebase-service-account.json",
);

const serviceAccount = JSON.parse(
  readFileSync(serviceAccountPath, "utf8"),
);

const firebaseApp =
  getApps().length > 0
    ? getApp()
    : initializeApp({
        credential: cert(serviceAccount),
      });

export default firebaseApp;
