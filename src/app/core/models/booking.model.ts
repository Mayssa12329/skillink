export interface Booking {
  id: number;
  clientId: number;
  serviceId: number;
  date: Date;
  time: string;
  nbPersonnes: number;
  total: number;
  status: 'En attente' | 'Confirmé' | 'Terminé' | 'Annulé';
  hasReviewed: boolean;
  service?: {
    id: number;
    titre: string;
    image: string;
    categorie: string;
    prix: number;
    ville?: string;
    prestataireId?: number;
  };
}