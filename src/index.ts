import type { Client } from './types.ts';
import { Compte, ComptePro, afficherClient, afficherResultat, totalFrais, transferer } from './portefeuille.ts';

const adjo: Client = { id: 1, nom: 'Adjo Mensah', telephone: '0197000001', email: 'adjo@mail.bj' };
const koffi: Client = { id: 2, nom: 'Koffi Dossou', telephone: '0196000002' };

console.log('--- Les clients ---');
console.log(afficherClient(adjo));
console.log(afficherClient(koffi));

const cAdjo = new Compte('MTN-001', adjo, 'MTN');
const cKoffi = new Compte('MOOV-002', koffi, 'Moov');
const cBoutique = new ComptePro('MTN-900', adjo, 'MTN', 'Boutique Mama Adjo', 50000);

console.log('\n--- Dépôts ---');
console.log(afficherResultat(cAdjo.deposer(20000)));
console.log(afficherResultat(cAdjo.deposer(-500)));
console.log(afficherResultat(cBoutique.deposer(100000)));

console.log('\n--- Retraits ---');
console.log(afficherResultat(cAdjo.retirer(5000)));
console.log(afficherResultat(cAdjo.retirer(50000)));
console.log(afficherResultat(cBoutique.retirer(60000)));
console.log(afficherResultat(cBoutique.retirer(30000)));

console.log('\n--- Transferts ---');
console.log(afficherResultat(transferer(cAdjo, cKoffi, 3000)));
console.log(afficherResultat(transferer(cBoutique, cAdjo, 10000)));

console.log('\n--- Bilan ---');
for (const c of [cAdjo, cKoffi, cBoutique]) {
  console.log(`${c.numero} : solde ${c.solde} F, ${c.historique.length} opération(s), frais payés ${totalFrais(c)} F`);
}

// Question bonus sur readonly : décommentez la ligne ci-dessous, puis lancez npm run check.
// cAdjo.numero = 'MTN-999'; // erreur : Cannot assign to 'numero' because it is a read-only property.
