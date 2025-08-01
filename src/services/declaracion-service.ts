// src/services/declaracion-service.ts
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import type { ProcessedData } from '@/app/declaraciones/page';

export async function saveDeclaracion(data: ProcessedData): Promise<string> {
  try {
    const docRef = await addDoc(collection(db, 'declaraciones'), {
      ...data,
      createdAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    console.error("Error adding document: ", error);
    throw new Error('No se pudo guardar la declaración en la base de datos.');
  }
}
