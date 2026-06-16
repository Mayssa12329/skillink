import { NgModule, LOCALE_ID } from '@angular/core';
import { registerLocaleData, CommonModule, DatePipe, DecimalPipe } from '@angular/common';
// @ts-ignore
import localeFr from '@angular/common/locales/fr';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { NgChartsModule } from 'ng2-charts';
import { SharedModule } from './shared/shared.module';
import { HomeComponent } from './pages/home/home.component';
import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';
import { ExplorerComponent } from './pages/explorer/explorer.component';
import { ServiceDetailComponent } from './pages/service-detail/service-detail.component';
import { MesServicesComponent } from './pages/mes-services/mes-services.component';
import { ServiceFormComponent } from './pages/service-form/service-form.component';
import { ReservationsComponent } from './pages/reservations/reservations.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { ProfilComponent } from './pages/profil/profil.component';
import { MessagesComponent } from './pages/messages/messages.component';
import { ProviderBookingsComponent } from './pages/provider-bookings/provider-bookings.component';
import { MesAvisComponent } from './pages/mes-avis/mes-avis.component';
import { AuthInterceptor } from './core/interceptors/auth.interceptor';
import { ReviewCardComponent } from './features/reviews/components/review-card/review-card.component';
import { SubmitReviewComponent } from './features/submit-review/submit-review.component';
import { StarRatingComponent } from './features/reviews/components/star-rating/star-rating.component';

registerLocaleData(localeFr);

/**
 * MODULE PRINCIPAL (APP MODULE)
 * C'est le point d'entrée de l'application Angular.
 * Il déclare tous les composants globaux, importe les modules nécessaires
 * et configure les services comme l'intercepteur HTTP ou la langue par défaut.
 */
@NgModule({
  declarations: [
    AppComponent,
    HomeComponent,
    LoginComponent,
    RegisterComponent,
    ExplorerComponent,
    ServiceDetailComponent,
    MesServicesComponent,
    ServiceFormComponent,
    ReservationsComponent,
    DashboardComponent,
    ProfilComponent,
    MessagesComponent,
    ProviderBookingsComponent,
    MesAvisComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    ReactiveFormsModule,
    FormsModule,
    CommonModule,
    RouterModule,
    NgChartsModule,
    SharedModule,           // Import des composants partagés (Navbar, Footer, etc.)
    ReviewCardComponent,    // Import des composants de fonctionnalités (Reviews)
    SubmitReviewComponent,
    StarRatingComponent
  ],
  providers: [
    // Configuration de l'intercepteur pour ajouter le token JWT à chaque requête HTTP
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
    // Configuration de la langue de l'application en Français
    { provide: LOCALE_ID, useValue: 'fr-FR' },
    DatePipe,
    DecimalPipe
  ],
  bootstrap: [AppComponent] // Composant à charger au démarrage
})
export class AppModule { }