"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [hasSession, setHasSession] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    const supabase = createClient();
    let cancelled = false;

    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!cancelled) {
        setHasSession(!!session);
        setCheckingSession(false);
        if (!session) {
          setAlert({
            type: 'error',
            message: 'Lien invalide ou expiré. Demandez un nouveau lien de réinitialisation.',
          });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAlert(null);

    if (password !== confirm) {
      setAlert({ type: 'error', message: 'Les mots de passe ne correspondent pas.' });
      return;
    }

    if (!passwordPattern.test(password)) {
      setAlert({
        type: 'error',
        message: 'Le mot de passe doit contenir au moins 8 caractères, une majuscule, une minuscule et un chiffre.',
      });
      return;
    }

    setIsLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });
    setIsLoading(false);

    if (error) {
      setAlert({ type: 'error', message: `⚠ ${error.message}` });
      return;
    }

    setAlert({ type: 'success', message: '✓ Mot de passe mis à jour. Redirection…' });
    setTimeout(() => router.push('/login'), 1200);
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
          <h1>Nouveau<br />mot de passe</h1>
          <p>Choisissez un mot de passe robuste pour sécuriser l’accès à votre espace JSAN.</p>
        </div>
      </div>

      <div className="login-form-panel">
        <div className="login-form-container">
          <div className="login-logo">
            <img src="/media/media_library/logo-jsan.png" alt="Logo JSAN" />
          </div>

          <div className="login-header">
            <h2>Réinitialiser le mot de passe</h2>
            <p>Saisissez votre nouveau mot de passe ci-dessous.</p>
          </div>

          <div className="login-card">
            {alert && (
              <div className={`login-alert ${alert.type}`} role="alert" style={{ display: 'flex' }}>
                <span className="alert-icon">{alert.type === 'error' ? '⚠' : '✓'}</span>
                <span className="alert-text">{alert.message}</span>
              </div>
            )}

            {checkingSession ? (
              <p className="register-prompt" style={{ marginTop: 0 }}>Vérification du lien…</p>
            ) : hasSession ? (
              <form onSubmit={handleSubmit} autoComplete="on">
                <div className="form-group">
                  <label htmlFor="new-password">Nouveau mot de passe</label>
                  <div className="input-wrapper">
                    <span className="input-icon">🔒</span>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      id="new-password"
                      name="password"
                      className="form-input"
                      placeholder="••••••••"
                      autoComplete="new-password"
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label="Afficher le mot de passe"
                    >
                      {showPassword ? '🙈' : '👁'}
                    </button>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="confirm-password">Confirmer le mot de passe</label>
                  <div className="input-wrapper">
                    <span className="input-icon">🔒</span>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      id="confirm-password"
                      name="confirm-password"
                      className="form-input"
                      placeholder="••••••••"
                      autoComplete="new-password"
                      required
                      minLength={8}
                      value={confirm}
                      onChange={(e) => setConfirm(e.target.value)}
                    />
                  </div>
                </div>

                <button type="submit" className={`login-btn ${isLoading ? 'loading' : ''}`} disabled={isLoading}>
                  {isLoading ? (
                    <span className="spinner" style={{ display: 'inline-block' }}></span>
                  ) : (
                    <>
                      <span className="btn-text">Enregistrer</span>
                      <span className="btn-arrow">→</span>
                    </>
                  )}
                </button>
              </form>
            ) : (
              <p className="register-prompt" style={{ marginTop: 0 }}>
                <Link href="/forgot-password">Demander un nouveau lien</Link>
              </p>
            )}

            <div className="form-divider"><span>ou</span></div>
            <p className="register-prompt">
              <Link href="/login">Retour à la connexion</Link>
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
