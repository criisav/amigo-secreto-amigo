
import {
    collection,
    addDoc,
    getDocs,
    deleteDoc,
    doc,
    query,
    orderBy,
    getDoc,
    writeBatch
} from "firebase/firestore";

import { db } from "../firebase/config";

const participantsCollection = collection(db, "participantes");

// Obtener únicamente los nombres de los participantes
export const getParticipantNames = async () => {
    const snapshot = await getDocs(participantsCollection);

    return snapshot.docs.map((document) => ({
        id: document.id,
        name: document.data().name
    }));
};

// Generar PIN aleatorio de 6 dígitos
const generatePIN = () => {
    const values = new Uint32Array(1);
    crypto.getRandomValues(values);

    return String(100000 + (values[0] % 900000));
};

// Obtener participantes y sus PIN
export const getParticipants = async () => {
    const participantsQuery = query(
        participantsCollection,
        orderBy("createdAt", "asc")
    );

    const snapshot = await getDocs(participantsQuery);

    const participants = await Promise.all(
        snapshot.docs.map(async (document) => {
            const pinDoc = await getDoc(
                doc(db, "codigosParticipantes", document.id)
            );

            return {
                id: document.id,
                ...document.data(),
                pin: pinDoc.exists() ? pinDoc.data().pin : null
            };
        })
    );

    return participants;
};

// Agregar participante y generar su PIN
export const addParticipant = async (name) => {
    const batch = writeBatch(db);

    const participantRef = doc(participantsCollection);
    const pin = generatePIN();

    batch.set(participantRef, {
        name: name.trim(),
        createdAt: Date.now()
    });

    batch.set(
        doc(db, "codigosParticipantes", participantRef.id),
        {
            pin,
            createdAt: Date.now()
        }
    );

    await batch.commit();

    return participantRef.id;
};

// Eliminar participante y su PIN
export const deleteParticipant = async (id) => {
    const batch = writeBatch(db);

    batch.delete(doc(db, "participantes", id));
    batch.delete(doc(db, "codigosParticipantes", id));

    await batch.commit();
};


// Consultar el PIN de un participante específico
export const getParticipantPin = async (participantId) => {
  const pinDoc = await getDoc(
    doc(db, "codigosParticipantes", participantId)
  );

  if (!pinDoc.exists()) {
    return null;
  }

  return pinDoc.data().pin;
};