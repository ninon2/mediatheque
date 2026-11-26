# Médiathèque

```bash
npm install
npm run db:reset      # crée db.json depuis db.seed.json
npm run api           # terminal 1 : API sur :3001 (options : --delay 1500, --jitter 2000, --file db-corrompu.json)
npm run dev           # terminal 2 : http://localhost:5173
npm run typecheck && npm run lint && npm run test:run && npm run build
node scripts/check-db.ts [fichier.json]   # valide les livres avec Zod
```
Comptes : lea@mediatheque.fr / lea, tom@mediatheque.fr / tom, admin@mediatheque.fr / admin.
Réponses aux questions : voir REPONSES.md.
