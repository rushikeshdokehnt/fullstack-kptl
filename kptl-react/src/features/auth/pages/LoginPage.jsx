import { useState } from "react";
import kptlLogo from "../../../assets/logo/KptlLogo.png";
import loginHeroImg from "../../../assets/png/LoginImage.png";
import hntLogo from "../../../assets/png/hntlogo.png";
import { Button } from "../../../components/common/Button/Button";
import { useAuth } from "../../../context/AuthContext";
import { useLogin } from "../hooks/useLogin";
import "./LoginPage.css";

export function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const { mutate, isPending, isError, error } = useLogin();

  const handleSubmit = (e) => {
    e.preventDefault();
    mutate(
      { email, password },
      {
        onSuccess: (res) => {
          const token = res?.data?.token;
          if (token) {
            login({
              token,
              refreshToken: res?.data?.refreshToken,
              firstName: res?.data?.firstName || email,
            });
          }
        },
      }
    );
  };

  return (
    <div className="login-page">
      <div className="login-hero">
        <img
          src={loginHeroImg}
          alt="Transmission Tower Infrastructure"
          className="login-hero__img"
        />
      </div>

      <div className="login-panel">
        <div className="login-card">
          <div className="login-card__brand">
            <img src={kptlLogo} alt="Kalpataru Logo" className="login-card__logo" />
          </div>

          <h1 className="login-card__title">
            Welcome back to Project Execution Intelligence
          </h1>

          {isError && (
            <div className="alert-banner alert-banner--error">
              {error?.message || "Invalid email or password."}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="login-card__fields">
              <div className="form-field">
                <label className="form-label" htmlFor="login-email">
                  Platform ID / Email
                </label>
                <input
                  id="login-email"
                  type="email"
                  className="form-input"
                  placeholder="Enter your platform ID"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="login-password">
                  Password
                </label>
                <div className="login-password-wrap">
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    className="form-input"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="login-password-toggle"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? "🙈" : "👁"}
                  </button>
                </div>
              </div>
            </div>

            <label className="login-remember">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <span>Remember me</span>
            </label>

            <Button type="submit" className="login-card__submit" disabled={isPending}>
              {isPending ? "Signing in..." : "Sign in"}
            </Button>
          </form>

          <div className="login-card__footer-logo">
            <img src={hntLogo} alt="Hare & Turtle AI Solutions" className="login-card__hnt-logo" />
          </div>
        </div>

        <p className="login-footer-text">
          Designed &amp; Developed by Hare &amp; Turtle AI Solutions Pvt. Ltd.
        </p>
      </div>
    </div>
  );
}
