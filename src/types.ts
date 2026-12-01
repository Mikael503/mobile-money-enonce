
export type Operateur = 'MTN' | 'Moov' | 'Celtiis';

export type TypeOperation = 'depot' | 'retrait' | 'transfert';

export interface Client {
    readonly id: number;
    nom: string;
    telephone: string;
    email?: string;
}


export interface Transaction {
    readonly id: number;
    type: TypeOperation;
    montant: number;
    frais: number;
    date: string;
}

export type Resultat =
    | { ok: true; solde: number }
    | { ok: false; raison: string };


export interface Portefeuille {
    readonly numero: string;
    titulaire: Client;
    operateur: Operateur;
    solde: number;
    historique: Transaction[];

    deposer(montant: number): Resultat;
    retirer(montant: number): Resultat;
}

export interface PortefeuillePro extends Portefeuille {
    entreprise: string;
    plafondJour: number;
}


export function transferer(
    de: Portefeuille,
    vers: Portefeuille,
    montant: number
): Resultat {

    
    if (montant <= 0) {
        return {
            ok: false,
            raison: 'montant invalide'
        };
    }

    
    if (de.numero === vers.numero) {
        return {
            ok: false,
            raison: 'même compte'
        };
    }

    
    let frais = 0;

    if (de.operateur !== vers.operateur) {
        frais = Math.ceil(montant * 0.01);
    }

  
    const total = montant + frais;

   
    if (total > de.solde) {
        return {
            ok: false,
            raison: 'solde insuffisant'
        };
    }

   
    de.solde = de.solde - total;

    
    vers.solde = vers.solde + montant;

    
    de.historique.push({
        id: Date.now(),
        type: 'transfert',
        montant: montant,
        frais: frais,
        date: new Date().toISOString().slice(0, 10)
    });

    
    vers.historique.push({
        id: Date.now() + 1,
        type: 'transfert',
        montant: montant,
        frais: 0,
        date: new Date().toISOString().slice(0, 10)
    });

    return {
        ok: true,
        solde: de.solde
    };
}
