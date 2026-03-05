import { db } from "../firebase";
import { collection, addDoc, updateDoc, doc, deleteDoc, getDocs } from "firebase/firestore";

const collectionName = "opportunities"; 

export const addOpportunity = async (data) => {
  try {
    const docRef = await addDoc(collection(db, collectionName), {
      ...data,
      createdAt: new Date()
    });
    return docRef.id;
  } catch (error) {
    console.error("Error adding document: ", error);
    throw error;
  }
};

export const getOpportunities = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, collectionName));
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error("Error fetching documents: ", error);
    throw error;
  }
};
