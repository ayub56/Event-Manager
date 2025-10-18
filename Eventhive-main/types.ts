
export interface Event {
  id: string;
  title: string;
  date: string;
  location: string;
  price: number;
  imageUrl: string;
  description: string;
}

export interface Ticket {
  id: string;
  eventId: string;
  eventName: string;
  eventDate: string;
  eventLocation: string;
  purchaseDate: string;
  qrCodeData: string;
  confirmationMessage: string;
}
