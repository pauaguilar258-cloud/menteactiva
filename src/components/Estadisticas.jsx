import { useMemo } from 'react';
import { Award, Compass, Crown, Flame, LayoutGrid, Lock, LogOut, Medal, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import {
  NIVELES_POR_JUEGO,
  CATALOGO_PROGRESO,
  calcularResumenUsuario,
  calcularInsigniasUsuario,
  cerrarSesionUsuario
} from '../utils/progreso.jsx';
import FormularioCuenta from './FormularioCuenta';
import MiniaturaJuego from './MiniaturaJuego';

const ICONOS_INSIGNIA = { Compass, Flame, Zap, LayoutGrid, Sparkles, Award, Medal, Crown };

export default function Estadisticas({
  estadoProgreso,
  alCambiarEstado,
  listaJuegos = CATALOGO_PROGRESO,
  alAbrirJuego,
  alAbrirAdmin
}) {
  const resumen = useMemo(() => calcularResumenUsuario(estadoProgreso, listaJuegos), [estadoProgreso, listaJuegos]);
  const insignias = useMemo(() => calcularInsigniasUsuario(resumen), [resumen]);
  const jugados = resumen.detalle.filter((d) => d.partidas > 0 || d.superados > 0);

  const cifras = [
    [resumen.nivelesSuperados, 'niveles superados'],
    [resumen.rachaActual, resumen.rachaActual === 1 ? 'día seguido' : 'días seguidos'],
    [resumen.mejorRacha, 'tu mejor racha'],
    [resumen.retosCompletados.length, 'retos del día hechos']
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 sm:py-8 space-y-8 text-tinta">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">{resumen.sesionIniciada ? resumen.usuario : 'Tu cuenta'}</h2>
          <p className="text-tinta2">
            {resumen.sesionIniciada
              ? 'Tu progreso y tu casa se guardan en la nube'
              : 'Ahora mismo juegas como invitado, solo en este dispositivo'}
          </p>
        </div>
        {resumen.sesionIniciada && (
          <div className="flex flex-wrap gap-2">
            {alAbrirAdmin && (
              <button
                type="button"
                onClick={alAbrirAdmin}
                className="inline-flex items-center gap-2 min-h-11 px-4 rounded-xl border border-linea bg-papel text-sm font-semibold cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" /> Panel de control
              </button>
            )}
            <button
              type="button"
              onClick={() => alCambiarEstado(cerrarSesionUsuario())}
              className="inline-flex items-center gap-2 min-h-11 px-4 rounded-xl border border-linea bg-papel text-sm font-semibold cursor-pointer"
            >
              <LogOut className="w-4 h-4" /> Cerrar sesión
            </button>
          </div>
        )}
      </div>

      {!resumen.sesionIniciada && <FormularioCuenta alEntrar={alCambiarEstado} />}

      <dl className="grid grid-cols-2 md:grid-cols-4 rounded-2xl border border-linea bg-papel overflow-hidden">
        {cifras.map(([valor, etiqueta]) => (
          <div key={etiqueta} className="p-5 flex flex-col-reverse">
            <dt className="text-sm text-tinta2">{etiqueta}</dt>
            <dd className="text-3xl font-bold">{valor}</dd>
          </div>
        ))}
      </dl>

      <section>
        <h3 className="text-lg font-bold mb-3">Insignias</h3>
        <ul className="grid sm:grid-cols-2 gap-3">
          {insignias.map((ins) => {
            const Icono = ins.desbloqueada ? ICONOS_INSIGNIA[ins.icono] || Award : Lock;
            return (
              <li key={ins.id} className="flex items-center gap-4 rounded-2xl border border-linea bg-papel p-4">
                <span
                  className={`w-11 h-11 rounded-full grid place-items-center shrink-0 ${
                    ins.desbloqueada ? 'bg-[#ecca7c] text-[#3d2706]' : 'bg-papel3 text-tinta2'
                  }`}
                >
                  <Icono className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <p className="font-semibold">{ins.titulo}</p>
                  <p className="text-sm text-tinta2">{ins.descripcion}</p>
                  {!ins.desbloqueada && <p className="text-sm text-tinta2">{ins.progresoTexto}</p>}
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section>
        <h3 className="text-lg font-bold mb-3">Juego a juego</h3>
        {jugados.length === 0 ? (
          <p className="text-tinta2">Aquí verás tus juegos en cuanto abras el primero.</p>
        ) : (
          <ul className="grid sm:grid-cols-2 gap-3">
            {jugados.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => alAbrirJuego(item.id)}
                  className="w-full flex items-center gap-4 rounded-2xl border border-linea bg-papel p-3 text-left cursor-pointer hover:border-realce transition-colors"
                >
                  <MiniaturaJuego id={item.id} className="w-24 h-14 rounded-lg bg-papel2 shrink-0" />
                  <span className="min-w-0">
                    <span className="block font-semibold">{item.nombre}</span>
                    <span className="block text-sm text-tinta2">
                      {item.superados} de {NIVELES_POR_JUEGO} niveles · {item.partidas}{' '}
                      {item.partidas === 1 ? 'partida' : 'partidas'}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
