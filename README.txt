# Brigitt'Créations — boutique avec administration

## Ce qui est inclus
- `index.html` : boutique publique et catalogue dynamique.
- `admin.html` : espace privé (connexion e-mail/mot de passe), ajout/modification/suppression de produits.
- `config.js` : URL et clé publique Supabase à renseigner.
- `supabase-setup.sql` : tables, règles de sécurité et stockage des photos.
- `assets/logo.webp` : logo fourni.

## Mise en service
1. Créer un projet sur https://supabase.com/ (offre gratuite possible).
2. Dans Authentication > Users, créer/inviter l'utilisateur `bri220904@gmail.com` et définir un mot de passe robuste. Ne jamais transmettre ce mot de passe dans un chat.
3. Dans SQL Editor, exécuter le contenu de `supabase-setup.sql`.
4. Dans Project Settings > API, copier le Project URL et la clé `anon`/publishable. Les coller dans `config.js`. Ne jamais utiliser la clé `service_role` dans le site.
5. Ouvrir `index.html` pour vérifier l'apparence. Pour un vrai site public, déployer tout le dossier sur Cloudflare Pages (Direct Upload ou connexion Git).
6. Ouvrir `https://TON-SITE/admin.html` pour se connecter et gérer les articles.

## À savoir
- Le panier prépare une demande par e-mail ; il ne prélève pas d'argent et ne calcule pas les frais de livraison.
- Il faut configurer les paramètres d'authentification/e-mail Supabase pour l'envoi des e-mails de connexion/réinitialisation.
- Les projets Supabase gratuits peuvent être mis en pause après une période d'inactivité et n'incluent pas de sauvegardes automatiques. Pour une activité commerciale régulière, surveiller les limites et prévoir une sauvegarde.
- Le nom de domaine personnalisé est facultatif et généralement payant à l'année.
- Les règles SQL limitent l'administration à l'adresse e-mail indiquée dans le projet.
