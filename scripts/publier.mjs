// Publie les règles Firestore et le contenu payant (modules, corrigés, fiches) dans Firebase.
// Lancé automatiquement par GitHub à chaque modification du dossier firebase/ ou contenu/.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import admin from 'firebase-admin';

const cle = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || '{}');
if (!cle.project_id) { console.error('Secret FIREBASE_SERVICE_ACCOUNT absent ou invalide.'); process.exit(1); }
admin.initializeApp({ credential: admin.credential.cert(cle) });
const db = admin.firestore();

// 1. Règles de sécurité
const regles = readFileSync('firebase/firestore.rules', 'utf8');
await admin.securityRules().releaseFirestoreRulesetFromSource(regles);
console.log('Règles Firestore publiées.');

// 2. Contenu : on n'écrit que ce qui a changé (empreinte stockée dans _publication/etat)
const pub = JSON.parse(readFileSync('contenu/publication.json', 'utf8'));
const docs = [];
for (const [id, v] of Object.entries(pub.contenu)) docs.push(['contenu', id, { j: JSON.stringify(v) }]);
for (const [id, v] of Object.entries(pub.corriges)) docs.push(['corriges', id, { r: v.r, j: JSON.stringify({ c: v.c, qx: v.qx }) }]);
for (const [id, v] of Object.entries(pub.fiches)) docs.push(['fiches', id, { h: v }]);
const etatRef = db.doc('_publication/etat');
const avant = (await etatRef.get()).data()?.h || {};
const apres = {};
let n = 0;
for (const [col, id, d] of docs) {
  const k = col + '/' + id;
  const h = createHash('sha256').update(JSON.stringify(d)).digest('hex').slice(0, 16);
  apres[k] = h;
  if (avant[k] !== h) { await db.collection(col).doc(id).set(d); n++; }
}
for (const k of Object.keys(avant)) if (!apres[k]) { const [col, id] = k.split('/'); await db.collection(col).doc(id).delete(); n++; }
await etatRef.set({ h: apres, maj: new Date().toISOString() });
console.log(`Contenu : ${n} élément(s) mis à jour sur ${docs.length}.`);
