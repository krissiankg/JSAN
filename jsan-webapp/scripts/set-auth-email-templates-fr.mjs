/**
 * Pousse d'un coup les templates d'e-mails Auth Supabase en français.
 *
 * Prérequis :
 * 1. Créer un Personal Access Token :
 *    https://supabase.com/dashboard/account/tokens
 * 2. Lancer (PowerShell) :
 *    $env:SUPABASE_ACCESS_TOKEN="sbp_..."
 *    npm run auth:emails-fr
 *
 * Optionnel :
 *    $env:SUPABASE_PROJECT_REF="ton-project-ref"
 *    (sinon lu depuis NEXT_PUBLIC_SUPABASE_URL dans .env.local)
 */
import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

function loadEnvFile() {
  try {
    const envContent = readFileSync(resolve(__dirname, '../.env.local'), 'utf8');
    return Object.fromEntries(
      envContent
        .split('\n')
        .filter((line) => line && !line.startsWith('#'))
        .map((line) => {
          const idx = line.indexOf('=');
          if (idx === -1) return null;
          return [line.slice(0, idx).trim(), line.slice(idx + 1).trim()];
        })
        .filter(Boolean)
    );
  } catch {
    return {};
  }
}

function projectRefFromUrl(url) {
  const match = String(url || '').match(/^https:\/\/([a-z0-9-]+)\.supabase\.co/i);
  return match?.[1] ?? '';
}

const fileEnv = loadEnvFile();
const accessToken = (process.env.SUPABASE_ACCESS_TOKEN || '').trim();
const projectRef =
  (process.env.SUPABASE_PROJECT_REF || '').trim() ||
  projectRefFromUrl(process.env.NEXT_PUBLIC_SUPABASE_URL || fileEnv.NEXT_PUBLIC_SUPABASE_URL);

if (!accessToken) {
  console.error('❌ SUPABASE_ACCESS_TOKEN manquant.');
  console.error('   Crée un token : https://supabase.com/dashboard/account/tokens');
  console.error('   Puis : $env:SUPABASE_ACCESS_TOKEN="sbp_..." ; npm run auth:emails-fr');
  process.exit(1);
}

if (!projectRef) {
  console.error('❌ Project ref introuvable. Définis SUPABASE_PROJECT_REF.');
  process.exit(1);
}

const templates = {
  mailer_subjects_confirmation: 'Confirmez votre compte JSAN',
  mailer_subjects_recovery: 'Réinitialisation de votre mot de passe JSAN',
  mailer_subjects_magic_link: 'Votre lien de connexion JSAN',
  mailer_subjects_email_change: 'Confirmez votre nouvelle adresse e-mail JSAN',
  mailer_subjects_invite: 'Invitation à rejoindre JSAN',

  mailer_templates_confirmation_content: `<h2>Bienvenue sur JSAN</h2>
<p>Bonjour,</p>
<p>Merci de votre inscription. Cliquez sur le lien ci-dessous pour confirmer votre adresse e-mail :</p>
<p><a href="{{ .ConfirmationURL }}">Confirmer mon compte</a></p>
<p>L’équipe JSAN</p>`,

  mailer_templates_recovery_content: `<h2>Réinitialisation du mot de passe</h2>
<p>Bonjour,</p>
<p>Vous avez demandé à réinitialiser le mot de passe de votre compte JSAN.</p>
<p><a href="{{ .ConfirmationURL }}">Choisir un nouveau mot de passe</a></p>
<p>Si vous n’êtes pas à l’origine de cette demande, ignorez cet e-mail.</p>
<p>L’équipe JSAN</p>`,

  mailer_templates_magic_link_content: `<h2>Connexion à JSAN</h2>
<p>Bonjour,</p>
<p>Cliquez sur le lien ci-dessous pour vous connecter :</p>
<p><a href="{{ .ConfirmationURL }}">Me connecter</a></p>
<p>Si vous n’avez pas demandé ce lien, ignorez cet e-mail.</p>
<p>L’équipe JSAN</p>`,

  mailer_templates_email_change_content: `<h2>Changement d’adresse e-mail</h2>
<p>Bonjour,</p>
<p>Confirmez votre nouvelle adresse en cliquant ici :</p>
<p><a href="{{ .ConfirmationURL }}">Confirmer mon e-mail</a></p>
<p>L’équipe JSAN</p>`,

  mailer_templates_invite_content: `<h2>Invitation JSAN</h2>
<p>Bonjour,</p>
<p>Vous êtes invité(e) à rejoindre la plateforme JSAN. Cliquez sur le lien ci-dessous pour accepter :</p>
<p><a href="{{ .ConfirmationURL }}">Accepter l’invitation</a></p>
<p>L’équipe JSAN</p>`,
};

async function main() {
  const url = `https://api.supabase.com/v1/projects/${projectRef}/config/auth`;
  const res = await fetch(url, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(templates),
  });

  const text = await res.text();
  if (!res.ok) {
    console.error(`❌ Échec HTTP ${res.status}`);
    console.error(text);
    process.exit(1);
  }

  console.log(`✅ Templates Auth mis à jour en français pour le projet ${projectRef}.`);
  console.log('   Vérifie : Authentication → Email Templates, puis teste « Mot de passe oublié ».');
}

main().catch((err) => {
  console.error('❌', err instanceof Error ? err.message : err);
  process.exit(1);
});
