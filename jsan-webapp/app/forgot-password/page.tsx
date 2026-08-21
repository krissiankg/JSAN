"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('error') === 'reset_link_failed') {
      setAlert({
        type: 'error',
        message: 'Le lien de réinitialisation est invalide ou a expiré. Demandez-en un nouveau.',
      });
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setAlert(null);

    const trimmed = email.trim().toLowerCase();
    if (!trimmed) {
      setIsLoading(false);
      setAlert({ type: 'error', message: 'Indiquez votre adresse e-mail.' });
      return;
    }

    const supabase = createClient();
    const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent('/reset-password')}`;
    const { error } = await supabase.auth.resetPasswordForEmail(trimmed, { redirectTo });

    setIsLoading(false);

    if (error) {
      setAlert({ type: 'error', message: `⚠ ${error.message}` });
      return;
    }

    setAlert({
      type: 'success',
      message:
        '✓ Si un compte existe pour cet e-mail, un lien de réinitialisation vient d’être envoyé. Vérifiez aussi vos spams.',
    });
  };

  return (
    <div className="login-wrapper">
      <div className="login-image-panel">
        <img src="/media/media_library/9P6A0331.jpg" alt="Participants JSAN 2025 au Palais des Congrès, Cotonou" />
        <div className="login-image-overlay"></div>
        <div className="deco-circle c1"></div>
        <div className="deco-circle c2"></div>
        <div className="login-image-content">
          <div className="event-badge">
            <span>🔬</span> JSAN 2025 — 1ʳᵉ Édition
          </div>
          <h1>Récupération<br />de compte</h1>
          <p>Recevez un lien sécurisé pour choisir un nouveau mot de passe et retrouver l’accès à votre espace JSAN.</p>
        </div>
      </div>

      <div className="login-form-panel">
        <div className="login-form-container">
          <div className="login-logo">
            <img src="/media/media_library/logo-jsan.png" alt="Logo JSAN" />
          </div>

          <div className="login-header">
            <h2>Mot de passe oublié</h2>
            <p>Indiquez l’e-mail de votre compte. Nous vous enverrons un lien de réinitialisation.</p>
          </div>

          <div className="login-card">
            {alert && (
              <div className={`login-alert ${alert.type}`} role="alert" style={{ display: 'flex' }}>
                <span className="alert-icon">{alert.type === 'error' ? '⚠' : '✓'}</span>
                <span className="alert-text">{alert.message}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} autoComplete="on">
              <div className="form-group">
                <label htmlFor="reset-email">Adresse e-mail</label>
                <div className="input-wrapper">
                  <span className="input-icon">✉</span>
                  <input
                    type="email"
                    id="reset-email"
                    name="email"
                    className="form-input"
                    placeholder="nom@exemple.com"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <button type="submit" className={`login-btn ${isLoading ? 'loading' : ''}`} disabled={isLoading}>
                {isLoading ? (
                  <span className="spinner" style={{ display: 'inline-block' }}></span>
                ) : (
                  <>
                    <span className="btn-text">Envoyer le lien</span>
                    <span className="btn-arrow">→</span>
                  </>
                )}
              </button>
            </form>

            <div className="form-divider"><span>ou</span></div>
            <p className="register-prompt">
              Vous vous souvenez du mot de passe ? <Link href="/login">Retour à la connexion</Link>
            </p>
          </div>

          <Link href="/" className="back-to-site">
            <span>←</span> Retour au site JSAN
          </Link>
        </div>
      </div>
    </div>
  );
}
