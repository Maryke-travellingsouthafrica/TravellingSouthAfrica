'use client';

import { addDoc, collection, serverTimestamp, Firestore } from 'firebase/firestore';
import { unlinkText, visitorHtml } from '../../../functions/src/email-text';

interface ContactMessageData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export async function addContactMessage(firestore: Firestore, data: ContactMessageData) {
  const messagesCollection = collection(firestore, 'mail');

  const dataWithTimestamp = {
    name: data.name,
    email: data.email,
    subject: data.subject,
    userMessage: data.message,
    createdAt: serverTimestamp(),
    to: ['maryke@travellingsouthafrica.co.za'],
    replyTo: data.email,
    message: {
      subject: `New Contact Message: ${data.subject}`,
      text: unlinkText(`Name: ${data.name}\nEmail: ${data.email}\nSubject: ${data.subject}\n\nMessage:\n${data.message}`),
      // The `mail` rule in firestore.rules allows no tags here except <p> and <strong>.
      html: `
        <p><strong>Name:</strong> ${visitorHtml(data.name)}</p>
        <p><strong>Email:</strong> ${visitorHtml(data.email)}</p>
        <p><strong>Subject:</strong> ${visitorHtml(data.subject)}</p>
        <p><strong>Message:</strong> ${visitorHtml(data.message)}</p>
      `,
    },
  };

  try {
    const docRef = await addDoc(messagesCollection, dataWithTimestamp);
    return { success: true, id: docRef.id };
  } catch (serverError: any) {
    console.error("Firestore addContactMessage error:", serverError);
    return { success: false, error: "Submission failed - please try again." };
  }
}