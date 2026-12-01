// Écrivez votre classe et vos fonctions ici (étapes 3 à 6).

import type {
    Client,
    Operateur,
    Portefeuille,
    PortefeuillePro,
    Resultat,
    Transaction
} from './types.ts';

// Compteur des transactions
let prochainId = 1;

// Calculer les frais de 1 %
export function calculerFrais(montant: number): number {
    return Math.ceil(montant * 0.01);
}

// Classe Compte
export class Compte implements Portefeuille {

    readonly numero: string;
    titulaire: Client;
    operateur: Operateur;
    solde: number = 0;
    historique: Transaction[] = [];

    constructor(
        numero: string,
        titulaire: Client,
        operateur: Operateur
    ) {
        this.numero = numero;
        this.titulaire = titulaire;
        this.operateur = operateur;
    }

    // Faire un dépôt
    deposer(montant: number): Resultat {

        if (montant <= 0) {
            return { ok: false, raison: 'montant invalide' };
        }

        this.solde = this.solde + montant;

        this.historique.push({
            id: prochainId++,
            type: 'depot',
            montant: montant,
            frais: 0,
            date: new Date().toISOString().slice(0, 10)
        });

        return { ok: true, solde: this.solde };
    }

    // Faire un retrait
    retirer(montant: number): Resultat {

        if (montant <= 0) {
            return { ok: false, raison: 'montant invalide' };
        }

        const frais = calculerFrais(montant);
        const total = montant + frais;

        if (total > this.solde) {
            return { ok: false, raison: 'solde insuffisant' };
        }

        this.solde = this.solde - total;

        this.historique.push({
            id: prochainId++,
            type: 'retrait',
            montant: montant,
            frais: frais,
            date: new Date().toISOString().slice(0, 10)
        });

        return { ok: true, solde: this.solde };
    }
}

// ETAPE 4 : TRANSFERT D'ARGENT

export function transferer(
    de: Portefeuille,
    vers: Portefeuille,
    montant: number
): Resultat {

    if (montant <= 0) {
        return { ok: false, raison: 'montant invalide' };
    }

    if (de.numero === vers.numero) {
        return { ok: false, raison: 'même compte' };
    }

    let frais = 0;

    if (de.operateur !== vers.operateur) {
        frais = calculerFrais(montant);
    }

    const total = montant + frais;

    if (total > de.solde) {
        return { ok: false, raison: 'solde insuffisant' };
    }

    // Retirer l'argent de l'envoyeur
    de.solde = de.solde - total;

    // Ajouter l'argent au destinataire
    vers.solde = vers.solde + montant;

    // Enregistrer chez l'envoyeur
    de.historique.push({
        id: prochainId++,
        type: 'transfert',
        montant: montant,
        frais: frais,
        date: new Date().toISOString().slice(0, 10)
    });

    // Enregistrer chez le destinataire
    vers.historique.push({
        id: prochainId++,
        type: 'transfert',
        montant: montant,
        frais: 0,
        date: new Date().toISOString().slice(0, 10)
    });

    return { ok: true, solde: de.solde };
}

// ETAPE 5 : AFFICHAGES

// Afficher les informations du client
export function afficherClient(c: Client): string {

    return c.nom + ' (' + c.telephone + ') - ' +
        (c.email ?? 'pas d\'e-mail');
}

// Afficher le résultat d'une opération
export function afficherResultat(r: Resultat): string {

    if (r.ok) {
        return 'OK, nouveau solde : ' + r.solde + ' F';
    }

    return 'Refusé : ' + r.raison;
}

// Calculer tous les frais payés
export function totalFrais(p: Portefeuille): number {

    let total = 0;

    for (const transaction of p.historique) {
        total = total + transaction.frais;
    }

    return total;
}

// ETAPE 6 : COMPTE PROFESSIONNEL

export class ComptePro extends Compte implements PortefeuillePro {

    entreprise: string;
    plafondJour: number;

    constructor(
        numero: string,
        titulaire: Client,
        operateur: Operateur,
        entreprise: string,
        plafondJour: number
    ) {
        super(numero, titulaire, operateur);

        this.entreprise = entreprise;
        this.plafondJour = plafondJour;
    }

    override retirer(montant: number): Resultat {

        if (montant > this.plafondJour) {
            return {
                ok: false,
                raison: 'plafond dépassé'
            };
        }

        return super.retirer(montant);
    }
}
