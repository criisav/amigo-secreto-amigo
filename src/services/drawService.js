import {
  collection,
  doc,
  getDocs,
  getDoc,
  writeBatch
} from "firebase/firestore";

import { db } from "../firebase/config";

// Mezclar una lista aleatoriamente
const shuffle = (array) => {
  const result = [...array];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
};

// Generar las asignaciones

export const createDraw = async (participants) => {
  if (participants.length < 2) {
    throw new Error("Se necesitan al menos 2 participantes.");
  }

  // Consultar las asignaciones anteriores
  const assignmentsRef = collection(db, "asignaciones");
  const existing = await getDocs(assignmentsRef);

  const recipients = shuffle(participants);
  const assignments = new Map();

  // Buscar una combinación sin autoasignaciones
  const assign = (index, available) => {
    if (index === participants.length) {
      return true;
    }

    const giver = participants[index];

    const options = shuffle(
      available.filter(person => person.id !== giver.id)
    );

    for (const recipient of options) {
      assignments.set(giver.id, recipient);

      const remaining = available.filter(
        person => person.id !== recipient.id
      );

      if (assign(index + 1, remaining)) {
        return true;
      }

      assignments.delete(giver.id);
    }

    return false;
  };

  if (!assign(0, recipients)) {
    throw new Error("No fue posible generar el sorteo.");
  }

  // Preparar las nuevas asignaciones
  const batch = writeBatch(db);
  const currentIds = new Set(participants.map(person => person.id));

  // Eliminar asignaciones de participantes que ya no existen
  existing.docs.forEach(document => {
    if (!currentIds.has(document.id)) {
      batch.delete(document.ref);
    }
  });

  // Guardar o reemplazar todas las asignaciones
  assignments.forEach((recipient, giverId) => {
    batch.set(doc(db, "asignaciones", giverId), {
      recipientId: recipient.id,
      recipientName: recipient.name,
      createdAt: Date.now()
    });
  });

  await batch.commit();

  return true;
};


// Consultar el destinatario de un participante
export const getAssignment = async (participantId) => {
  const assignmentDoc = await getDoc(
    doc(db, "asignaciones", participantId)
  );

  if (!assignmentDoc.exists()) {
    return null;
  }

  return assignmentDoc.data();
};