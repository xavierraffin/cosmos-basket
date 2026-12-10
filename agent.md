# Instructions pour l'agent

## Git : commits et push fréquents

- Committer souvent : dès qu'une modification cohérente et fonctionnelle est terminée, faire un commit. Ne pas accumuler de gros lots de changements dans un seul commit.
- Pousser régulièrement : après chaque commit (ou au minimum à la fin de chaque tâche), faire un `git push` vers `origin main`.
- Messages de commit courts et explicites, décrivant ce qui a changé.
- Ne jamais committer de secrets (clés API, mots de passe, tokens, fichiers `.env`).
- Ne jamais forcer un push (`--force`) sans demande explicite de l'utilisateur.
