import { Component, OnInit, OnDestroy, AfterViewChecked, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';
import { MessageService } from '../../core/services/message.service';
import { ActivatedRoute } from '@angular/router';
import { ChatMessage, Conversation, ConversationView } from '../../core/models/message.model';
import { Subscription, combineLatest } from 'rxjs';
import { User } from '../../core/models/user.model';

/**
 * COMPOSANT DE MESSAGERIE (CHAT)
 * Gère les conversations en temps réel entre les utilisateurs.
 * Permet de lister les conversations, d'envoyer des messages texte et des fichiers.
 */
@Component({
  selector:    'app-messages',
  templateUrl: './messages.component.html',
  styleUrls:   ['./messages.component.scss']
})
export class MessagesComponent implements OnInit, OnDestroy, AfterViewChecked {

  @ViewChild('messagesEnd') messagesEnd!: ElementRef; // Référence pour le défilement automatique

  currentUser: User | null = null;
  conversationViews: ConversationView[] = []; // Liste des conversations formatées pour la vue
  selectedConv: ConversationView | null = null; // Conversation actuellement ouverte
  currentMessages: ChatMessage[] = [];         // Messages de la conversation sélectionnée
  newMessage  = '';                            // Texte du message en cours de saisie
  searchQuery = '';                            // Texte de recherche de contact
  
  private subs = new Subscription();           // Gestion des abonnements RxJS
  private shouldScrollBottom = false;          // Flag pour scroller en bas après un message

  constructor(
    private authService:    AuthService,
    private messageService: MessageService,
    private route:          ActivatedRoute,
    private cdr:            ChangeDetectorRef
  ) {}

  /**
   * Initialisation : s'abonne aux messages et traite les paramètres de l'URL
   */
  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    if (!this.currentUser) return;

    // Écoute les changements de messages et de conversations en temps réel
    const dataSub = combineLatest([
      this.messageService.messages$,
      this.messageService.conversations$
    ]).subscribe(([messages, conversations]) => {
      this.buildConversationViews(conversations, messages);
      if (this.selectedConv) {
        this.loadCurrentMessages(messages);
      }
      this.cdr.detectChanges(); // Force la mise à jour de la vue
    });
    this.subs.add(dataSub);

    // Vérifie si on arrive sur la page avec une demande de contact spécifique (ex: bouton "Contacter")
    const routeSub = this.route.queryParams.subscribe(params => {
      const providerId   = params['providerId'];
      const providerName = params['providerName'];
      if (providerId && providerName) {
        this.openOrCreateConversation(String(providerId), providerName);
      }
    });
    this.subs.add(routeSub);
  }

  // Gère le scroll automatique vers le bas de la discussion
  ngAfterViewChecked(): void {
    if (this.shouldScrollBottom) {
      this.scrollToBottom();
      this.shouldScrollBottom = false;
    }
  }

  /**
   * Transforme les modèles de données bruts en objets optimisés pour l'affichage
   */
  buildConversationViews(conversations: Conversation[], messages: ChatMessage[]): void {
    if (!this.currentUser) return;
    const uid = String(this.currentUser.id);

    this.conversationViews = conversations
      .filter(c => (c.participantIds as any[]).some((id: any) => String(id) === uid))
      .map(c => {
        const otherId   = (c.participantIds as any[]).map(id => String(id)).find(id => id !== uid) || '';
        const otherName = (c.participantNames as any)[otherId] || 'Utilisateur';
        const unread    = (c.unreadCount as any)[uid] ?? 0;

        return {
          conversationId:  String(c.id),
          otherUserId:     otherId,
          otherUserName:   otherName,
          lastMessage:     c.lastMessage || 'Aucun message',
          lastMessageTime: new Date(c.lastMessageTime),
          unreadCount:     unread
        } as ConversationView;
      })
      .sort((a, b) => b.lastMessageTime.getTime() - a.lastMessageTime.getTime());
  }

  /**
   * Charge et trie les messages de la conversation active
   */
  loadCurrentMessages(allMessages: ChatMessage[]): void {
    if (!this.selectedConv) return;
    const prevCount = this.currentMessages.length;
    const cId = String(this.selectedConv.conversationId);

    this.currentMessages = allMessages
      .filter(m => String(m.conversationId) === cId)
      .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());

    // Si de nouveaux messages sont arrivés, on prépare le scroll
    if (this.currentMessages.length > prevCount) {
      this.shouldScrollBottom = true;
    }
  }

  /**
   * Sélectionne une conversation et marque les messages comme lus
   */
  selectConversation(conv: ConversationView): void {
    this.selectedConv       = conv;
    this.shouldScrollBottom = true;

    this.messageService.getMessagesByConversation(conv.conversationId)
      .subscribe(msgs => {
        this.currentMessages    = msgs;
        this.shouldScrollBottom = true;
        this.cdr.detectChanges();
      });

    if (this.currentUser?.id) {
      // Marquer la conversation comme lue sur le serveur
      this.messageService.markAsRead(
        String(this.currentUser.id),
        conv.otherUserId
      );
    }
  }

  /**
   * Ouvre une conversation existante ou prépare une nouvelle discussion
   */
  openOrCreateConversation(otherUserId: string, otherName: string): void {
    const existing = this.conversationViews.find(c => c.otherUserId === otherUserId);
    if (existing) {
      this.selectConversation(existing);
    } else {
      // Préparation d'une conversation vide (id temporaire '0')
      this.selectedConv = {
        conversationId:  '0',
        otherUserId,
        otherUserName:   otherName,
        lastMessage:     '',
        lastMessageTime: new Date(),
        unreadCount:     0
      };
      this.currentMessages = [];
    }
  }

  /**
   * Envoie le message saisi
   */
  sendMessage(): void {
    if (!this.newMessage.trim() || !this.selectedConv || !this.currentUser?.id) return;

    const content   = this.newMessage.trim();
    this.newMessage = ''; // Vide le champ immédiatement pour une sensation de fluidité

    this.messageService.sendMessage({
      senderId:     String(this.currentUser.id),
      receiverId:   this.selectedConv.otherUserId,
      senderName:   `${this.currentUser.prenom} ${this.currentUser.nom}`,
      receiverName: this.selectedConv.otherUserName,
      content
    }).subscribe({
      next:  () => { this.shouldScrollBottom = true; },
      error: (err: any) => {
        console.error('Erreur envoi message:', err);
        this.newMessage = content; // Restaure le texte en cas d'erreur
      }
    });
  }

  /**
   * Gère l'envoi de fichiers (images, documents)
   */
  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (!file || !this.selectedConv || !this.currentUser?.id) return;

    const reader = new FileReader();
    reader.onload = (e: any) => {
      this.messageService.sendMessage({
        senderId:     String(this.currentUser!.id),
        receiverId:   this.selectedConv!.otherUserId,
        senderName:   `${this.currentUser!.prenom} ${this.currentUser!.nom}`,
        receiverName: this.selectedConv!.otherUserName,
        content:      `📎 ${file.name}`,
        fileUrl:      e.target.result, // Contenu du fichier en Base64
        fileName:     file.name,
        fileType:     file.type
      }).subscribe();
    };
    reader.readAsDataURL(file);
  }

  /**
   * Filtre la liste des conversations selon la recherche de l'utilisateur
   */
  get filteredConversations(): ConversationView[] {
    if (!this.searchQuery.trim()) return this.conversationViews;
    const q = this.searchQuery.toLowerCase();
    return this.conversationViews.filter(c =>
      c.otherUserName.toLowerCase().includes(q) ||
      c.lastMessage.toLowerCase().includes(q)
    );
  }

  // --- UTILITAIRES ---

  getInitials(name: string): string {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }

  isToday(date: Date): boolean {
    return date.toDateString() === new Date().toDateString();
  }

  formatTime(date: Date): string {
    if (this.isToday(date)) {
      return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    }
    return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
  }

  isSentByMe(msg: ChatMessage): boolean {
    return String(msg.senderId) === String(this.currentUser?.id);
  }

  private scrollToBottom(): void {
    try { this.messagesEnd?.nativeElement?.scrollIntoView({ behavior: 'smooth' }); } catch {}
  }

  trackByMsgId(_: number, msg: ChatMessage): any        { return msg.id; }
  trackByConvId(_: number, conv: ConversationView): string { return conv.conversationId; }

  // Nettoyage des abonnements lors de la destruction du composant
  ngOnDestroy(): void { this.subs.unsubscribe(); }
}