import { useState } from "react";
import type { FormEvent } from "react";

import {
  Mail,
  LockKeyhole,
  UserRound,
  Eye,
  EyeOff,
  ArrowRight,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import { useAuth } from "../hooks/useAuth";
import { getErrorMessage } from "../utils/getErrorMassage";

export default function LoginPage() {
  const { login, register } = useAuth();

  const [isRegister, setIsRegister] = useState(false);

  const [userName, setUserName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function changeMode(registerMode: boolean) {
    setIsRegister(registerMode);
    setError("");
    setPassword("");
    setConfirmPassword("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (isRegister && password !== confirmPassword) {
      setError("A két jelszó nem egyezik.");
      return;
    }

    setLoading(true);

    try {
      if (isRegister) {
        await register({
          userName,
          email,
          password,
          confirmPassword,
        });
      } else {
        await login({
          email,
          password,
          rememberMe,
        });
      }
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen bg-background">

      {/* Bal oldali háttér */}

      <section
        className="relative hidden w-[55%] overflow-hidden
                   bg-cover bg-center lg:flex"
        style={{
          backgroundImage: "url('/images/auth-background.jpg')",
        }}
      >
        <div className="absolute inset-0 bg-black/30" />

        <div className="absolute inset-0 bg-linear-to-t
                        from-black via-transparent to-black/40" />

        <div className="absolute bottom-0 left-0 right-0
                        z-10 p-14">

          <div className="mb-5 h-1 w-20 bg-primary" />

          <h2 className="text-6xl font-black italic uppercase
                         leading-tight">
            Építsd meg.
            <br />
            <span className="text-primary">Éld át.</span>
          </h2>

          <p className="mt-5 max-w-lg text-lg text-gray-300">
            Tervezd meg, kövesd nyomon és valósítsd meg
            álmaid autóprojektjét.
          </p>

          <p className="mt-8 text-sm font-bold uppercase
                        tracking-[0.3em] text-primary">
            A te autód. A te projekted.
          </p>

        </div>
      </section>

      {/* Jobb oldali autentikáció */}

      <section className="flex flex-1 flex-col items-center
                          justify-center px-6 py-12">

        <div className="w-full max-w-[420px]">

          <h1 className="mb-12 text-5xl font-black italic
                         tracking-tight">
            Project<span className="text-primary">CAR</span>
          </h1>

          <h2 className="text-3xl font-bold">
            {isRegister ? "Kezdődjön az építés!" : "Üdv újra!"}
          </h2>

          <p className="mt-2 text-text-secondary">
            {isRegister
              ? "Hozd létre saját ProjectCAR fiókodat."
              : "Jelentkezz be a garázsodba."}
          </p>

          {/* Nézetváltó */}

          <div className="mt-8 flex rounded-xl border
                          border-border bg-surface p-1">

            <button
              type="button"
              disabled={loading}
              onClick={() => changeMode(false)}
              className={`flex-1 rounded-lg py-3 text-sm
                          font-semibold transition-colors ${
                !isRegister
                  ? "bg-primary/15 text-primary"
                  : "text-text-secondary hover:text-white"
              }`}
            >
              Bejelentkezés
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => changeMode(true)}
              className={`flex-1 rounded-lg py-3 text-sm
                          font-semibold transition-colors ${
                isRegister
                  ? "bg-primary/15 text-primary"
                  : "text-text-secondary hover:text-white"
              }`}
            >
              Regisztráció
            </button>

          </div>

          {/* Űrlap */}

          <form
            onSubmit={handleSubmit}
            className="mt-7 space-y-5"
          >

            {isRegister && (
              <div>
                <label
                  htmlFor="userName"
                  className="auth-label"
                >
                  Felhasználónév
                </label>

                <div className="auth-input-wrapper">
                  <UserRound size={19} />

                  <input
                    id="userName"
                    type="text"
                    placeholder="Felhasználóneved"
                    autoComplete="username"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    minLength={3}
                    maxLength={30}
                    required
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="email" className="auth-label">
                E-mail-cím
              </label>

              <div className="auth-input-wrapper">
                <Mail size={19} />

                <input
                  id="email"
                  type="email"
                  placeholder="pelda@email.hu"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="auth-label">
                Jelszó
              </label>

              <div className="auth-input-wrapper">
                <LockKeyhole size={19} />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Jelszavad"
                  autoComplete={
                    isRegister ? "new-password" : "current-password"
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={isRegister ? 8 : undefined}
                  required
                />

                <button
                  type="button"
                  aria-label={
                    showPassword
                      ? "Jelszó elrejtése"
                      : "Jelszó megjelenítése"
                  }
                  onClick={() => setShowPassword(!showPassword)}
                  className="transition-colors hover:text-white"
                >
                  {showPassword
                    ? <EyeOff size={19} />
                    : <Eye size={19} />}
                </button>
              </div>

              {isRegister && (
                <p className="mt-2 text-xs text-text-secondary">
                  Legalább 8 karakter, kisbetű, nagybetű és szám.
                </p>
              )}
            </div>

            {isRegister && (
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="auth-label"
                >
                  Jelszó megerősítése
                </label>

                <div className="auth-input-wrapper">
                  <LockKeyhole size={19} />

                  <input
                    id="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    placeholder="Jelszó újra"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) =>
                      setConfirmPassword(e.target.value)
                    }
                    required
                  />
                </div>
              </div>
            )}

            {!isRegister && (
              <label className="flex cursor-pointer items-center
                                gap-3 text-sm text-text-secondary">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 accent-primary"
                />

                Emlékezz rám
              </label>
            )}

            {error && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-lg
                           border border-danger/30 bg-danger/10
                           p-4 text-sm text-danger"
              >
                <AlertCircle size={19} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center
                         gap-3 rounded-xl bg-primary px-6 py-4
                         font-bold text-white transition-all
                         hover:bg-primary-light
                         disabled:cursor-not-allowed
                         disabled:opacity-50"
            >
              {loading ? (
                <LoaderCircle size={20} className="animate-spin" />
              ) : (
                <>
                  {isRegister ? "Fiók létrehozása" : "Bejelentkezés"}
                  <ArrowRight size={20} />
                </>
              )}
            </button>

          </form>

          <p className="mt-7 text-center text-sm text-text-secondary">

            {isRegister
              ? "Már van fiókod? "
              : "Még nincs fiókod? "}

            <button
              type="button"
              disabled={loading}
              onClick={() => changeMode(!isRegister)}
              className="font-semibold text-primary
                         hover:text-primary-light"
            >
              {isRegister ? "Jelentkezz be!" : "Regisztrálj!"}
            </button>

          </p>

          <div className="mt-12 border-t border-border pt-6
                          text-center text-xs text-text-secondary">
            © 2026 ProjectCAR. Minden jog fenntartva.
          </div>

        </div>

      </section>

    </main>
  );
}