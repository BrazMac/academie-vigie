# Académie Vigie

Dépôt privé du site officiel. Ne le rendez jamais public : il contient le contenu payant.

- `public/index.html` : le site. Cloudflare le met en ligne automatiquement à chaque modification.
- `firebase/firestore.rules` : les règles de sécurité de la base.
- `contenu/publication.json` : modules réservés, corrigés et fiches formateur.
- `scripts/publier.mjs` et `.github/workflows/firebase.yml` : publient automatiquement les règles et le contenu dans Firebase (secret GitHub `FIREBASE_SERVICE_ACCOUNT`).
