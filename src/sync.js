import { initializeApp } from "firebase/app";
import { getAuth, signInAnonymously } from "firebase/auth";
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, doc, collection, setDoc, deleteDoc, onSnapshot } from "firebase/firestore";
import { firebaseConfig } from "./firebase-config.js";

const clone = (o) => JSON.parse(JSON.stringify(o));
let app, auth, db;

function ensure() {
  if (app) return;
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = initializeFirestore(app, {
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
  });
}

// The family code is never stored or sent as typed: it is hashed into the path of the list.
async function keyFor(code) {
  const c = String(code || "").trim().toLowerCase().replace(/\s+/g, " ");
  if (globalThis.crypto && crypto.subtle) {
    const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("shaadi:" + c));
    return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, "0")).join("").slice(0, 40);
  }
  return c.replace(/[^a-z0-9]/g, "-");
}

// h = { status(text, ok), families(list, fromCache), config(obj|null, fromCache) }
async function connect(code, h) {
  ensure();
  const key = await keyFor(code);
  h.status("Connecting…", false);
  try {
    await auth.authStateReady();
    if (!auth.currentUser) await signInAnonymously(auth);
  } catch (e) {
    h.status("Sign-in failed: " + (e.code || e.message), false);
    throw e;
  }
  const base = "lists/" + key;
  const err = (e) => h.status("Sync error: " + (e.code || e.message), false);
  const u1 = onSnapshot(collection(db, base + "/families"), (s) => {
    h.families(s.docs.map((d) => ({ id: d.id, data: clone(d.data()) })), s.metadata.fromCache);
  }, err);
  const u2 = onSnapshot(doc(db, base + "/config/main"), (s) => {
    h.config(s.exists() ? clone(s.data()) : null, s.metadata.fromCache);
  }, err);
  return {
    setFamily: (f) => setDoc(doc(db, base + "/families/" + f.id), clone(f)),
    delFamily: (id) => deleteDoc(doc(db, base + "/families/" + id)),
    setConfig: (c) => setDoc(doc(db, base + "/config/main"), clone(c)),
    close: () => { u1(); u2(); },
  };
}

window.GTSync = { connect };
