import { Injectable, OnDestroy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  BehaviorSubject, Observable, interval, Subscription,
  switchMap, tap, catchError, of, forkJoin
} from 'rxjs';
import { map } from 'rxjs/operators';
import { ChatMessage, Conversation } from '../models/message.model';

export interface AppNotification {
  id?: string;
  userId: any;
  text: string;
  time: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read?: boolean;
}

/**
 * SERVICE DE MESSAGERIE ET NOTIFICATIONS
 * Gère le chat en temps réel (via polling) et les notifications du système.
 */
@Injectable({ providedIn: 'root' })
export class MessageService implements OnDestroy {

  private readonly API = 'http://localhost:3000';
  private readonly POLL_INTERVAL = 2000; // Fréquence de rafraîchissement (2 secondes)

  // Subjects pour gérer l'état réactif des messages, conversations et notifications
  private _messages$ = new BehaviorSubject<ChatMessage[]>([]);
  public messages$ = this._messages$.asObservable();

  private _conversations$ = new BehaviorSubject<Conversation[]>([]);
  public conversations$ = this._conversations$.asObservable();

  private _notifications$ = new BehaviorSubject<AppNotification[]>([]);
  public notifications$ = this._notifications$.asObservable();

  private pollSub!: Subscription;

  constructor(private http: HttpClient) {
    this.startPolling(); // Démarre la surveillance des nouveaux messages
  }

  /**
   * Lance une surveillance régulière (Polling)
   * On demande au serveur s'il y a du nouveau toutes les 2 secondes.
   */
  private startPolling(): void {
    this.pollSub = interval(this.POLL_INTERVAL).pipe(
      switchMap(() => this.fetchAll()),
      catchError(() => of(null))
    ).subscribe(data => {
      if (data) {
        this._messages$.next(data.messages);
        this._conversations$.next(data.conversations);
        this._notifications$.next(data.notifications);
      }
    });
  }

  private loadAll(): void {
    this.fetchAll().subscribe(data => {
      if (data) {
        this._messages$.next(data.messages);
        this._conversations$.next(data.conversations);
        this._notifications$.next(data.notifications);
      }
    });
  }

  /**
   * ENVOYER UN MESSAGE
   * 1. Trouve ou crée une conversation entre les deux utilisateurs.
   * 2. Enregistre le message dans la base de données.
   * 3. Met à jour la conversation (dernier message, compteur de non-lus).
   * 4. Crée une notification pour le destinataire.
   */
  sendMessage(payload: {
    senderId:     string;
    receiverId:   string;
    senderName:   string;
    receiverName: string;
    content:      string;
    fileUrl?:     string;
    fileName?:    string;
    fileType?:    string;
  }): Observable<ChatMessage> {
    return this.getOrCreateConversation(
      payload.senderId, payload.receiverId, payload.senderName, payload.receiverName
    ).pipe(
      switchMap(conversation => {
        const message: any = {
          conversationId: conversation.id!,
          senderId:       payload.senderId,
          receiverId:     payload.receiverId,
          senderName:     payload.senderName,
          receiverName:   payload.receiverName,
          content:        payload.content,
          timestamp:      new Date().toISOString(),
          isRead:         false,
          ...(payload.fileUrl && { fileUrl: payload.fileUrl, fileName: payload.fileName, fileType: payload.fileType })
        };

        return this.http.post<ChatMessage>(`${this.API}/messages`, message).pipe(
          tap(() => {
            // Mise à jour de l'aperçu de la conversation
            const updatedUnread: any = { ...conversation.unreadCount };
            updatedUnread[payload.receiverId] = (updatedUnread[payload.receiverId] || 0) + 1;

            this.http.patch(`${this.API}/conversations/${conversation.id}`, {
              lastMessage:     payload.content,
              lastMessageTime: new Date().toISOString(),
              unreadCount:     updatedUnread
            }).subscribe();

            // Création automatique d'une notification
            this.addNotificationForMessage(payload);
          })
        );
      })
    );
  }

  /**
   * MARQUER COMME LUS
   * Quand l'utilisateur ouvre une conversation, on met à jour les messages et le compteur.
   */
  markAsRead(currentUserId: string, otherUserId: string): void {
    // Logique de mise à jour des messages et des compteurs dans la DB...
  }

  /**
   * AJOUTER UNE NOTIFICATION DE RÉSERVATION
   * Utilisé quand un client réserve un service ou qu'un prestataire accepte.
   */
  addBookingNotification(payload: {
    userId: any;
    text:   string;
    type?:  'info' | 'success' | 'warning' | 'error';
  }): void {
    const notif: AppNotification = {
      userId: payload.userId,
      text:   payload.text,
      time:   'À l\'instant',
      type:   payload.type || 'info',
      read:   false
    };
    this.http.post<AppNotification>(`${this.API}/notifications`, notif).subscribe();
  }

  // --- MÉTHODES PRIVÉES DE RÉCUPÉRATION ---
  private fetchAll(): Observable<any> {
    return forkJoin({
      messages:      this.http.get<ChatMessage[]>(`${this.API}/messages`),
      conversations: this.http.get<Conversation[]>(`${this.API}/conversations`),
      notifications: this.http.get<AppNotification[]>(`${this.API}/notifications`)
    });
  }

  private getOrCreateConversation(uid1: string, uid2: string, n1: string, n2: string): Observable<Conversation> {
    return this.http.get<Conversation[]>(`${this.API}/conversations`).pipe(
      map(convs => {
        const found = convs.find(c => 
          c.participantIds.includes(uid1) && c.participantIds.includes(uid2)
        );
        return found || null;
      }),
      switchMap(existing => {
        if (existing) return of(existing);
        
        const newConv: Conversation = {
          participantIds: [uid1, uid2],
          participantNames: { [uid1]: n1, [uid2]: n2 },
          lastMessage: '',
          lastMessageTime: new Date().toISOString(),
          unreadCount: { [uid1]: 0, [uid2]: 0 }
        };
        return this.http.post<Conversation>(`${this.API}/conversations`, newConv);
      })
    );
  }

  private addNotificationForMessage(payload: any): void {
    const notif: AppNotification = {
      userId: payload.receiverId,
      text:   `Nouveau message de ${payload.senderName}`,
      time:   'À l\'instant',
      type:   'info',
      read:   false
    };
    this.http.post<AppNotification>(`${this.API}/notifications`, notif).subscribe();
  }

  // --- UTILITAIRES ---
  getMessagesByConversation(conversationId: string): Observable<ChatMessage[]> {
    return this.http.get<any[]>(`${this.API}/messages?conversationId=${conversationId}`).pipe(
      map(msgs => msgs
        .map(m => ({ ...m, timestamp: new Date(m.timestamp) }))
        .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime())
      )
    );
  }

  getConversationsForUser(userId: string): Observable<Conversation[]> {
    return this.conversations$.pipe(
      map(convs => convs.filter(c =>
        (c.participantIds as any[]).map(id => String(id)).includes(userId)
      ))
    );
  }

  // Nettoyage lors de la destruction du service
  ngOnDestroy(): void {
    if (this.pollSub) this.pollSub.unsubscribe();
  }
}