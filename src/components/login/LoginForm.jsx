import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Password } from 'primereact/password';

const SECONDARY_TEXT_COLOR = 'var(--text-secondary)';

function LoginHeader() {
  return (
    <div className="login-header-premium">
      <h1>Iniciar sesión</h1>
      <p>Accede a tu cuenta</p>
    </div>
  );
}

function LoginError({ message }) {
  return (
    <div className="login-error-premium">
      <i className="pi pi-exclamation-circle" style={{ fontSize: '1.15rem' }} />
      <span>{message}</span>
    </div>
  );
}

function EmailField({ email, onEmailChange }) {
  return (
    <div className="login-input-field">
      <span className="p-input-icon-left w-full">
        <i className="pi pi-envelope" style={{ color: SECONDARY_TEXT_COLOR }} />
        <InputText
          id="email"
          type="email"
          value={email}
          onChange={(event) => onEmailChange(event.target.value)}
          autoComplete="email"
          placeholder="Correo"
          className="w-full"
        />
      </span>
    </div>
  );
}

function PasswordField({ password, onPasswordChange }) {
  return (
    <div className="login-input-field p-fluid" style={{ position: 'relative' }}>
      <i className="pi pi-lock" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', zIndex: 10, color: SECONDARY_TEXT_COLOR }} />
      <Password
        id="password"
        value={password}
        onChange={(event) => onPasswordChange(event.target.value)}
        feedback={false}
        toggleMask
        placeholder="Contraseña"
        autoComplete="current-password"
      />
    </div>
  );
}

export default function LoginForm({ email, password, error, loading, onEmailChange, onPasswordChange, onSubmit }) {
  return (
    <div className="flex flex-column w-full">
      <LoginHeader />
      <form onSubmit={onSubmit} className="login-form-premium">
        <EmailField email={email} onEmailChange={onEmailChange} />
        <PasswordField password={password} onPasswordChange={onPasswordChange} />
        {error && <LoginError message={error} />}
        <Button type="submit" label="Entrar" loading={loading} className="w-full login-btn-premium" />
      </form>
    </div>
  );
}
