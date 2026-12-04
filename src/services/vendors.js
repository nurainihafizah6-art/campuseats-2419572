import {
  collection,
  doc,
  onSnapshot,
  writeBatch,
  query,
  where,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase.js";
import { sortMenu } from "../features.js";

const list = (snapshot) =>
  snapshot.docs.map((d) => ({
    id: d.id,
    ...d.data(),
  }));

// TODO 2: Only display approved vendors.
export function subscribeToVendors(onData, onError) {
  const q = query(collection(db, "vendors"), where("approved", "==", true));

  return onSnapshot(q, (snapshot) => onData(list(snapshot)), onError);
}

export function subscribeToVendor(vendorId, onData, onError) {
  return onSnapshot(
    doc(db, "vendors", vendorId),
    (snap) => onData(snap.exists() ? { id: snap.id, ...snap.data() } : null),
    onError,
  );
}

// Week 8: Personal feature - Testable menu sorting
export function subscribeToMenu(vendorId, onData, onError, sortBy = "default") {
  const menuRef = collection(db, "vendors", vendorId, "menu");

  return onSnapshot(
    menuRef,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({
        id: d.id,
        vendorId,
        ...d.data(),
      }));

      onData(sortMenu(items, sortBy));
    },
    onError,
  );
}

export function subscribeToMyVendor(uid, onData, onError) {
  const q = query(collection(db, "vendors"), where("ownerUid", "==", uid));

  return onSnapshot(
    q,
    (snapshot) => onData(list(snapshot)[0] ?? null),
    onError,
  );
}

export function subscribeToPendingVendors(onData, onError) {
  const q = query(collection(db, "vendors"), where("approved", "==", false));

  return onSnapshot(q, (snapshot) => onData(list(snapshot)), onError);
}

export function applyAsVendor(user, { name, location, openHours }) {
  return addDoc(collection(db, "vendors"), {
    name,
    location,
    openHours,
    isOpen: false,
    approved: false,
    ownerUid: user.uid,
    createdAt: serverTimestamp(),
  });
}

export async function approveVendor(vendor) {
  const batch = writeBatch(db);

  batch.update(doc(db, "vendors", vendor.id), {
    approved: true,
  });

  batch.update(doc(db, "users", vendor.ownerUid), {
    role: "vendor",
  });

  await batch.commit();
}

export const setVendorOpen = (vendorId, isOpen) =>
  updateDoc(doc(db, "vendors", vendorId), { isOpen });

export async function addMenuItem(vendorId, item) {
  const ref = doc(collection(db, "vendors", vendorId, "menu"));

  await setDoc(ref, {
    ...item,
    photoUrl: item.photoUrl || null,
    available: true,
    popularity: item.popularity ?? 0,
  });
}

export const setItemAvailable = (vendorId, itemId, available) =>
  updateDoc(doc(db, "vendors", vendorId, "menu", itemId), {
    available,
  });

// Week 7: Personal feature - Update menu item popularity
export async function updateItemPopularity(vendorId, itemId, popularity) {
  if (!Number.isInteger(popularity) || popularity < 0) {
    throw new Error("Popularity must be a non-negative whole number.");
  }

  await updateDoc(doc(db, "vendors", vendorId, "menu", itemId), {
    popularity,
  });
}

export const deleteMenuItem = (vendorId, itemId) =>
  deleteDoc(doc(db, "vendors", vendorId, "menu", itemId));

export async function seedDemoData(vendors) {
  const batch = writeBatch(db);

  for (const { menu, id, ...vendor } of vendors) {
    batch.set(doc(db, "vendors", id), {
      ...vendor,
      approved: true,
      ownerUid: null,
    });

    for (const { id: itemId, ...item } of menu) {
      batch.set(doc(db, "vendors", id, "menu", itemId), item);
    }
  }

  await batch.commit();
}
