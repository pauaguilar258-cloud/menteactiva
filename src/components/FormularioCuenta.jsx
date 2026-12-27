import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { iniciarSesionConPassword, registrarUsuarioConPassword } from '../utils/progreso.jsx';

const MODOS = {
  crear: {
    pestana: 'Crear cuenta',
    boton: 'Crear cuenta',
    texto: 'Lo que has jugado en este dispositivo se guardará en tu cuenta nueva.',
    enviar: registrarUsuarioConPassword
  },
  entrar: {
    pestana: 'Ya tengo cuenta',
    boton: 'Entrar',
    texto: 'Recupera tus niveles, tu racha y tu casa en cualquier dispositivo.',
    enviar: iniciarSesionConPassword
  }
};

const CAMPO = 'w-full h-12 px-4 rounded-xl border border-linea bg-papel2 text-base text-tinta';

export default function FormularioCuenta({ alEntrar }) {
  const [modo, setModo] = useState('crear');
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [verPassword, setVerPassword] = useState(false);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const actual = MODOS[modo];

  const enviar = async (e) => {
    e.preventDefault();
    setError('');
    setEnviando(true);
    try {
      const respuesta = await actual.enviar(usuario, password);
      if (respuesta.ok) alEntrar(respuesta.estado);
      else setError(respuesta.error);
    } catch {
      setError('Algo ha fallado al guardar en este navegador. Si usas una pestaña privada, prueba en una normal.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form onSubmit={enviar} className="rounded-3xl border border-linea bg-papel p-5 sm:p-7 max-w-lg w-full mx-auto space-y-5">
      <div className="grid grid-cols-2 p-1 rounded-xl bg-papel3">
        {Object.entries(MODOS).map(([id, m]) => (
          <button
            key={id}
            type="button"
            aria-pressed={modo === id}
            onClick={() => {
              setModo(id);
              setError('');
            }}
            className={`min-h-11 rounded-lg text-sm cursor-pointer transition-colors ${
              modo === id ? 'bg-papel text-tinta font-bold' : 'text-tinta2 font-semibold'
            }`}
          >
            {m.pestana}
          </button>
        ))}
      </div>

      <p className="text-tinta2">{actual.texto}</p>

      <label className="block space-y-1.5">
        <span className="text-sm font-semibold text-tinta">Usuario</span>
        <input
          type="text"
          name="username"
          value={usuario}
          onChange={(e) => setUsuario(e.target.value)}
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          maxLength={30}
          required
          className={CAMPO}
        />
      </label>

      <label className="block space-y-1.5">
        <span className="text-sm font-semibold text-tinta">Contraseña</span>
        <span className="relative block">
          <input
            type={verPassword ? 'text' : 'password'}
            name="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={modo === 'crear' ? 'new-password' : 'current-password'}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            required
            className={`${CAMPO} pr-13`}
          />
          <button
            type="button"
            onClick={() => setVerPassword((v) => !v)}
            aria-label={verPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            className="absolute right-0 top-0 w-12 h-12 grid place-items-center text-tinta2 cursor-pointer"
          >
            {verPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        </span>
        {modo === 'crear' && (
          <span className="block text-sm text-tinta2">Cuatro caracteres como mínimo. Usa una que no tengas en otros sitios.</span>
        )}
      </label>

      {error && (
        <p role="alert" className="rounded-xl bg-[#F5E0DC] text-[#6E231B] px-4 py-3 text-sm font-semibold">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={enviando}
        className="w-full min-h-12 rounded-xl bg-acento hover:bg-acento-oscuro disabled:opacity-60 text-[#F7F0E2] font-semibold cursor-pointer transition-colors"
      >
        {enviando ? 'Un momento…' : actual.boton}
      </button>
    </form>
  );
}
