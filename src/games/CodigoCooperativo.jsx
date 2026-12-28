import { useState, useEffect, useCallback } from 'react';
import {
  ArrowLeft, Users, Wifi, Smartphone, Eye, EyeOff, CheckCircle2,
  RotateCcw, Trophy, HelpCircle, ShieldCheck, Copy, Check, RefreshCw, Swords
} from 'lucide-react';
import { supabase } from '../utils/supabaseClient';

function validarCodigo4(texto) {
  const limpio = (texto || '').trim();
  if (!/^[1-9]{4}$/.test(limpio)) {
    return null;
  }
  return limpio.split('').map(Number);
}

function normalizarDigits(valor) {
  if (Array.isArray(valor)) {
    return valor.map(Number).filter((n) => n >= 1 && n <= 9);
  }
  if (typeof valor === 'string' && /^[1-9]{4}$/.test(valor)) {
    return valor.split('').map(Number);
  }
  return [];
}

function evaluarIntento(intentoDigits, secretoDigits) {
  return intentoDigits.map((cifra, idx) => ({
    cifra,
    enPosicion: cifra === secretoDigits[idx],
    enSecreto: secretoDigits.includes(cifra)
  }));
}

function generarCodigoSala() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let codigo = '';
  for (let i = 0; i < 6; i += 1) {
    codigo += chars[Math.floor(Math.random() * chars.length)];
  }
  return codigo;
}

export default function CodigoCooperativo({
  alVolver,
  onCompletarNivel,
  onRegistrarPartida
}) {
  // 'offline' | 'online'
  const [modalidad, setModalidad] = useState('offline');

  // --- ESTADO MODO OFFLINE ---
  const [nombreJ1, setNombreJ1] = useState('Jugador 1');
  const [nombreJ2, setNombreJ2] = useState('Jugador 2');
  const [secretoJ1Input, setSecretoJ1Input] = useState('');
  const [secretoJ2Input, setSecretoJ2Input] = useState('');
  const [ocultarSecretos, setOcultarSecretos] = useState(true);
  const [errorSetup, setErrorSetup] = useState('');

  const [fase, setFase] = useState('configurar'); // 'configurar' | 'jugando' | 'completado'
  const [turnoPreguntaDe, setTurnoPreguntaDe] = useState(1);
  const [intentoInput, setIntentoInput] = useState('');
  const [errorIntento, setErrorIntento] = useState('');

  const [secretoJ1, setSecretoJ1] = useState([]);
  const [secretoJ2, setSecretoJ2] = useState([]);
  const [ganadorNumero, setGanadorNumero] = useState(null); // 1 | 2 | null
  const [victoriasOffline, setVictoriasOffline] = useState({ j1: 0, j2: 0 });
  const [historial, setHistorial] = useState([]);

  // --- ESTADO MODO ONLINE ---
  const [codigoSalaInput, setCodigoSalaInput] = useState('');
  const [salaActiva, setSalaActiva] = useState('');
  const [rolOnline, setRolOnline] = useState(1); // 1 o 2
  const [miNombreOnline, setMiNombreOnline] = useState('Jugador 1');
  const [miSecretoOnlineInput, setMiSecretoOnlineInput] = useState('');
  const [salaData, setSalaData] = useState(null);
  const [errorOnline, setErrorOnline] = useState('');
  const [cargandoOnline, setCargandoOnline] = useState(false);
  const [copiadoSala, setCopiadoSala] = useState(false);

  const [mostrarAyuda, setMostrarAyuda] = useState(false);
  const [progresoNotificado, setProgresoNotificado] = useState(false);

  const notificarPartida = () => {
    if (typeof onRegistrarPartida === 'function') {
      onRegistrarPartida();
    } else {
      window.dispatchEvent(
        new CustomEvent('menteactiva:partida-jugada', {
          detail: { idJuego: 'codigo-cooperativo' }
        })
      );
    }
  };

  const notificarVictoria = () => {
    if (progresoNotificado) return;
    setProgresoNotificado(true);
    if (typeof onCompletarNivel === 'function') {
      onCompletarNivel();
    } else {
      window.dispatchEvent(
        new CustomEvent('menteactiva:nivel-completado', {
          detail: { idJuego: 'codigo-cooperativo' }
        })
      );
    }
  };

  // --- LÓGICA OFFLINE ---
  const iniciarPartidaOffline = (e) => {
    e.preventDefault();
    const digits1 = validarCodigo4(secretoJ1Input);
    const digits2 = validarCodigo4(secretoJ2Input);

    if (!digits1 || !digits2) {
      setErrorSetup('Ambos números secretos deben tener exactamente 4 dígitos del 1 al 9 (sin ceros).');
      return;
    }

    setErrorSetup('');
    setSecretoJ1(digits1);
    setSecretoJ2(digits2);
    setGanadorNumero(null);
    setHistorial([]);
    setIntentoInput('');
    setErrorIntento('');
    setTurnoPreguntaDe(1);
    setOcultarSecretos(true);
    setProgresoNotificado(false);
    setFase('jugando');
    notificarPartida();
  };

  const enviarIntentoOffline = (e) => {
    e.preventDefault();
    if (fase !== 'jugando') return;

    const digitsIntento = validarCodigo4(intentoInput);
    if (!digitsIntento) {
      setErrorIntento('Escribe 4 dígitos del 1 al 9.');
      return;
    }

    setErrorIntento('');
    const objetivoSecreto = turnoPreguntaDe === 1 ? secretoJ2 : secretoJ1;
    const quienPregunta =
      turnoPreguntaDe === 1 ? (nombreJ1.trim() || 'Jugador 1') : (nombreJ2.trim() || 'Jugador 2');
    const duenoSecreto =
      turnoPreguntaDe === 1 ? (nombreJ2.trim() || 'Jugador 2') : (nombreJ1.trim() || 'Jugador 1');

    const evaluacion = evaluarIntento(digitsIntento, objetivoSecreto);
    const aciertosExactos = evaluacion.filter((c) => c.enPosicion).length;
    const aciertoTotal = aciertosExactos === 4;

    const nuevoRegistro = {
      id: `${Date.now()}-${historial.length + 1}`,
      numeroIntento: historial.length + 1,
      quienPregunta,
      quienPreguntaNum: turnoPreguntaDe,
      duenoSecreto,
      evaluacion,
      aciertosExactos,
      aciertoTotal
    };

    setHistorial([nuevoRegistro, ...historial]);
    setIntentoInput('');

    if (aciertoTotal) {
      setGanadorNumero(turnoPreguntaDe);
      setVictoriasOffline((prev) => ({
        j1: prev.j1 + (turnoPreguntaDe === 1 ? 1 : 0),
        j2: prev.j2 + (turnoPreguntaDe === 2 ? 1 : 0)
      }));
      setFase('completado');
      setOcultarSecretos(false);
      notificarVictoria();
      return;
    }

    setTurnoPreguntaDe(turnoPreguntaDe === 1 ? 2 : 1);
  };

  const reiniciarOffline = () => {
    setFase('configurar');
    setSecretoJ1Input('');
    setSecretoJ2Input('');
    setSecretoJ1([]);
    setSecretoJ2([]);
    setGanadorNumero(null);
    setHistorial([]);
    setIntentoInput('');
    setErrorIntento('');
    setErrorSetup('');
    setProgresoNotificado(false);
  };

  // --- LÓGICA ONLINE (SUPABASE) ---
  const cargarSala = useCallback(async (codigo) => {
    if (!codigo) return;
    const { data, error } = await supabase
      .from('salas_cooperativas')
      .select('*')
      .eq('codigo_sala', codigo)
      .maybeSingle();

    if (error) {
      setErrorOnline(error.message || 'No se pudo consultar la sala.');
      return;
    }
    if (data) {
      setSalaData(data);
      if (data.fase === 'completado' || data.resuelto_j1 || data.resuelto_j2) {
        notificarVictoria();
      }
    }
  }, []);

  useEffect(() => {
    if (modalidad !== 'online' || !salaActiva) return;

    cargarSala(salaActiva);

    const canal = supabase
      .channel(`sala_${salaActiva}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'salas_cooperativas',
          filter: `codigo_sala=eq.${salaActiva}`
        },
        (payload) => {
          if (payload.new) {
            setSalaData(payload.new);
            if (
              payload.new.fase === 'completado' ||
              payload.new.resuelto_j1 ||
              payload.new.resuelto_j2
            ) {
              notificarVictoria();
            }
          }
        }
      )
      .subscribe();

    const intervalo = setInterval(() => {
      void cargarSala(salaActiva);
    }, 3000);

    return () => {
      clearInterval(intervalo);
      void supabase.removeChannel(canal);
    };
  }, [modalidad, salaActiva, cargarSala]);

  const crearSalaOnline = async (e) => {
    e.preventDefault();
    setErrorOnline('');
    const digits = validarCodigo4(miSecretoOnlineInput);
    if (!digits) {
      setErrorOnline('Elige tu número secreto de 4 dígitos del 1 al 9 antes de crear la sala.');
      return;
    }

    setCargandoOnline(true);
    try {
      const codigo = generarCodigoSala();
      const nombreLimpio = miNombreOnline.trim() || 'Jugador 1';
      const { data, error } = await supabase
        .from('salas_cooperativas')
        .insert({
          codigo_sala: codigo,
          nombre_j1: nombreLimpio,
          nombre_j2: 'Jugador 2',
          secreto_j1: digits.join(''),
          secreto_j2: null,
          turno_pregunta_de: 1,
          resuelto_j1: false,
          resuelto_j2: false,
          fase: 'configurar',
          historial: []
        })
        .select('*')
        .single();

      if (error) {
        setErrorOnline(error.message || 'No se pudo crear la sala online.');
        return;
      }

      setRolOnline(1);
      setSalaActiva(codigo);
      setCodigoSalaInput(codigo);
      setSalaData(data);
      setProgresoNotificado(false);
      notificarPartida();
    } finally {
      setCargandoOnline(false);
    }
  };

  const unirseASalaOnline = async (e) => {
    e.preventDefault();
    setErrorOnline('');
    const codigo = codigoSalaInput.trim().toUpperCase();
    if (!codigo) {
      setErrorOnline('Introduce el código de sala que te ha compartido tu compañero.');
      return;
    }

    setCargandoOnline(true);
    try {
      const { data, error } = await supabase
        .from('salas_cooperativas')
        .select('*')
        .eq('codigo_sala', codigo)
        .maybeSingle();

      if (error || !data) {
        setErrorOnline('No existe ninguna sala con ese código.');
        return;
      }

      const nombreLimpio = miNombreOnline.trim() || 'Jugador 2';
      let salaActualizada = data;

      if (!data.secreto_j2) {
        const digits = validarCodigo4(miSecretoOnlineInput);
        if (!digits) {
          setErrorOnline('Introduce tu número secreto de 4 dígitos del 1 al 9 para entrar.');
          return;
        }
        const { data: guardada, error: errUpdate } = await supabase
          .from('salas_cooperativas')
          .update({
            nombre_j2: nombreLimpio,
            secreto_j2: digits.join(''),
            fase: 'jugando'
          })
          .eq('codigo_sala', codigo)
          .select('*')
          .single();

        if (errUpdate) {
          setErrorOnline(errUpdate.message || 'No se pudo registrar tu código en la sala.');
          return;
        }
        salaActualizada = guardada;
      }

      setRolOnline(2);
      setSalaActiva(codigo);
      setSalaData(salaActualizada);
      setProgresoNotificado(false);
      notificarPartida();
    } finally {
      setCargandoOnline(false);
    }
  };

  const registrarSecretoEnSala = async (e) => {
    e.preventDefault();
    if (!salaData) return;
    const digits = validarCodigo4(miSecretoOnlineInput);
    if (!digits) {
      setErrorOnline('Escribe 4 dígitos del 1 al 9.');
      return;
    }
    setErrorOnline('');
    setCargandoOnline(true);
    try {
      const { data, error } = await supabase
        .from('salas_cooperativas')
        .update({
          // En la revancha los dos eligen número nuevo, también quien creó la sala
          ...(rolOnline === 1
            ? { secreto_j1: digits.join('') }
            : { nombre_j2: miNombreOnline.trim() || salaData.nombre_j2 || 'Jugador 2', secreto_j2: digits.join('') }),
          fase: 'jugando'
        })
        .eq('codigo_sala', salaData.codigo_sala)
        .select('*')
        .single();

      if (error) {
        setErrorOnline(error.message || 'Error al guardar tu código.');
        return;
      }
      setSalaData(data);
    } finally {
      setCargandoOnline(false);
    }
  };

  const enviarIntentoOnline = async (e) => {
    e.preventDefault();
    if (!salaData || salaData.fase !== 'jugando') return;
    if (salaData.turno_pregunta_de !== rolOnline) {
      setErrorOnline('Todavía no es tu turno de preguntar.');
      return;
    }

    const digitsIntento = validarCodigo4(intentoInput);
    if (!digitsIntento) {
      setErrorOnline('Escribe 4 dígitos del 1 al 9.');
      return;
    }

    const secretoObjetivo = normalizarDigits(
      rolOnline === 1 ? salaData.secreto_j2 : salaData.secreto_j1
    );
    if (secretoObjetivo.length !== 4) {
      setErrorOnline('El otro jugador aún no ha fijado su código.');
      return;
    }

    setErrorOnline('');
    setCargandoOnline(true);

    try {
      const quienPregunta =
        rolOnline === 1 ? (salaData.nombre_j1 || 'Jugador 1') : (salaData.nombre_j2 || 'Jugador 2');
      const duenoSecreto =
        rolOnline === 1 ? (salaData.nombre_j2 || 'Jugador 2') : (salaData.nombre_j1 || 'Jugador 1');

      const evaluacion = evaluarIntento(digitsIntento, secretoObjetivo);
      const aciertosExactos = evaluacion.filter((c) => c.enPosicion).length;
      const aciertoTotal = aciertosExactos === 4;

      const histActual = Array.isArray(salaData.historial) ? salaData.historial : [];
      const nuevoRegistro = {
        id: `${Date.now()}-${histActual.length + 1}`,
        numeroIntento: histActual.length + 1,
        quienPregunta,
        quienPreguntaNum: rolOnline,
        duenoSecreto,
        evaluacion,
        aciertosExactos,
        aciertoTotal
      };

      const ganadorJ1 = aciertoTotal && rolOnline === 1;
      const ganadorJ2 = aciertoTotal && rolOnline === 2;
      const siguienteTurno = rolOnline === 1 ? 2 : 1;

      const { data, error } = await supabase
        .from('salas_cooperativas')
        .update({
          historial: [nuevoRegistro, ...histActual],
          resuelto_j1: ganadorJ1,
          resuelto_j2: ganadorJ2,
          turno_pregunta_de: siguienteTurno,
          fase: aciertoTotal ? 'completado' : 'jugando'
        })
        .eq('codigo_sala', salaData.codigo_sala)
        .select('*')
        .single();

      if (error) {
        setErrorOnline(error.message || 'No se pudo enviar el intento.');
        return;
      }

      setSalaData(data);
      setIntentoInput('');
      if (aciertoTotal) {
        notificarVictoria();
      }
    } finally {
      setCargandoOnline(false);
    }
  };

  const reiniciarSalaOnline = async (empiezaRol = 1) => {
    if (!salaData) return;
    setCargandoOnline(true);
    try {
      const { data, error } = await supabase
        .from('salas_cooperativas')
        .update({
          secreto_j1: null,
          secreto_j2: null,
          turno_pregunta_de: empiezaRol === 2 ? 2 : 1,
          resuelto_j1: false,
          resuelto_j2: false,
          fase: 'configurar',
          historial: []
        })
        .eq('codigo_sala', salaData.codigo_sala)
        .select('*')
        .single();

      if (!error && data) {
        setSalaData(data);
        setMiSecretoOnlineInput('');
        setIntentoInput('');
        setErrorOnline('');
        setProgresoNotificado(false);
        notificarPartida();
      }
    } finally {
      setCargandoOnline(false);
    }
  };

  const copiarCodigoSala = async () => {
    if (!salaActiva) return;
    try {
      await navigator.clipboard.writeText(salaActiva);
      setCopiadoSala(true);
      setTimeout(() => setCopiadoSala(false), 1800);
    } catch {
      setCopiadoSala(false);
    }
  };

  const labelJ1 = nombreJ1.trim() || 'Jugador 1';
  const labelJ2 = nombreJ2.trim() || 'Jugador 2';
  const preguntadorActual = turnoPreguntaDe === 1 ? labelJ1 : labelJ2;
  const objetivoActual = turnoPreguntaDe === 1 ? labelJ2 : labelJ1;
  const nombreGanadorOffline = ganadorNumero === 1 ? labelJ1 : labelJ2;

  const onlineListoJ1 = Boolean(salaData?.secreto_j1 && /^[1-9]{4}$/.test(salaData.secreto_j1));
  const onlineListoJ2 = Boolean(salaData?.secreto_j2 && /^[1-9]{4}$/.test(salaData.secreto_j2));
  const onlineEnJuego = Boolean(salaData && onlineListoJ1 && onlineListoJ2);

  const ganadorOnlineNum = useMemoGanadorOnline(salaData);
  const onlineCompletado = Boolean(
    salaData && (salaData.fase === 'completado' || ganadorOnlineNum === 1 || ganadorOnlineNum === 2)
  );
  const nombreGanadorOnline =
    ganadorOnlineNum === 1
      ? (salaData?.nombre_j1 || 'Jugador 1')
      : (salaData?.nombre_j2 || 'Jugador 2');

  const historialOnline = Array.isArray(salaData?.historial) ? salaData.historial : [];
  const marcadorOnline = calcularVictoriasHistorial(historialOnline);
  const esMiTurnoOnline = Boolean(
    salaData && onlineEnJuego && !onlineCompletado && salaData.turno_pregunta_de === rolOnline
  );

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 text-tinta">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={alVolver}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-11 rounded-xl bg-papel border border-linea hover:bg-papel2 min-h-11 text-sm font-semibold text-tinta cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Volver
          </button>
          <div>
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-realce" />
              <h2 className="text-xl sm:text-2xl font-bold text-tinta">
                Código Cooperativo (2 Jugadores)
              </h2>
            </div>
            <p className="text-xs text-tinta2">
              4 dígitos del 1 al 9 · Gana quien adivine antes los 4 dígitos del otro en verde
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMostrarAyuda((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-11 rounded-xl bg-papel border border-linea hover:bg-papel2 min-h-11 text-sm font-semibold text-tinta cursor-pointer transition-colors"
          >
            <HelpCircle className="w-4 h-4 text-realce" />
            <span>Cómo se juega</span>
          </button>

          {modalidad === 'offline' && fase !== 'configurar' && (
            <button
              type="button"
              onClick={reiniciarOffline}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-11 rounded-xl bg-papel2 hover:bg-papel3 border border-linea min-h-11 text-sm font-semibold text-tinta cursor-pointer transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Nueva ronda</span>
            </button>
          )}
        </div>
      </div>

      {/* Selector Offline / Online */}
      <div className="inline-flex p-1 rounded-2xl bg-papel border border-linea mb-6 shadow-2xs">
        <button
          type="button"
          onClick={() => {
            setModalidad('offline');
            setErrorOnline('');
          }}
          className={`inline-flex items-center gap-1.5 px-4 py-2 min-h-11 rounded-xl min-h-11 text-sm font-semibold transition-colors cursor-pointer ${
            modalidad === 'offline'
              ? 'bg-acento text-[#F7F0E2]'
              : 'text-tinta2 hover:text-tinta'
          }`}
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span>Modo Offline (mismo dispositivo)</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setModalidad('online');
            setErrorSetup('');
          }}
          className={`inline-flex items-center gap-1.5 px-4 py-2 min-h-11 rounded-xl min-h-11 text-sm font-semibold transition-colors cursor-pointer ${
            modalidad === 'online'
              ? 'bg-acento text-[#F7F0E2]'
              : 'text-tinta2 hover:text-tinta'
          }`}
        >
          <Wifi className="w-3.5 h-3.5" />
          <span>Modo Online (sala compartida)</span>
        </button>
      </div>

      {mostrarAyuda && (
        <div className="bg-[#F2E3C4] border border-[#D4B379] rounded-3xl p-4 mb-6 text-xs sm:text-sm text-[#2C1D14] space-y-1.5">
          <p className="font-bold">Cómo se juega:</p>
          <p>1. Cada jugador elige un número secreto de <strong>4 cifras del 1 al 9</strong> (sin ceros).</p>
          <p>2. Por turnos, cada jugador intenta adivinar el código del otro.</p>
          <p>3. Cada dígito que coincida <strong>en la posición exacta</strong> se marca en <strong>verde</strong>.</p>
          <p>4. <strong>Gana el primero que consiga los 4 dígitos en verde</strong> (el código entero del rival).</p>
        </div>
      )}

      {modalidad === 'offline' && (
        <>
          {(victoriasOffline.j1 > 0 || victoriasOffline.j2 > 0) && (
            <div className="bg-papel border border-linea rounded-2xl px-4 py-2.5 mb-5 flex items-center justify-between text-xs font-bold text-tinta">
              <span className="inline-flex items-center gap-1.5">
                <Swords className="w-4 h-4 text-realce" />
                Marcador de sesión:
              </span>
              <span>
                {labelJ1}: <strong>{victoriasOffline.j1}</strong> · {labelJ2}: <strong>{victoriasOffline.j2}</strong>
              </span>
            </div>
          )}

          {fase === 'configurar' && (
            <form onSubmit={iniciarPartidaOffline} className="bg-papel border border-linea rounded-3xl p-5 sm:p-6 space-y-5 shadow-2xs">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-bold text-tinta">
                  Preparar códigos secretos (Offline)
                </h3>
                <button
                  type="button"
                  onClick={() => setOcultarSecretos((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-11 rounded-xl bg-papel2 hover:bg-papel3 border border-linea min-h-11 text-sm font-semibold text-tinta cursor-pointer"
                >
                  {ocultarSecretos ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{ocultarSecretos ? 'Mostrar cifras' : 'Ocultar cifras'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-papel2 border border-linea space-y-3">
                  <label className="block text-xs font-bold text-tinta2">
                    Nombre Jugador 1
                  </label>
                  <input
                    type="text"
                    value={nombreJ1}
                    onChange={(e) => setNombreJ1(e.target.value)}
                    maxLength={20}
                    className="w-full px-3 py-2 rounded-xl bg-papel border border-linea text-sm font-bold text-tinta focus:outline-none focus:border-acento"
                  />

                  <label className="block text-xs font-bold text-tinta2">
                    Número secreto de {labelJ1} (1-9)
                  </label>
                  <input
                    type={ocultarSecretos ? 'password' : 'text'}
                    inputMode="numeric"
                    maxLength={4}
                    value={secretoJ1Input}
                    onChange={(e) => setSecretoJ1Input(e.target.value.replace(/[^1-9]/g, '').slice(0, 4))}
                    placeholder="Ej. 4829"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-papel border border-linea text-lg font-bold tracking-[0.35em] text-center text-tinta focus:outline-none focus:border-acento"
                  />
                </div>

                <div className="p-4 rounded-2xl bg-papel2 border border-linea space-y-3">
                  <label className="block text-xs font-bold text-tinta2">
                    Nombre Jugador 2
                  </label>
                  <input
                    type="text"
                    value={nombreJ2}
                    onChange={(e) => setNombreJ2(e.target.value)}
                    maxLength={20}
                    className="w-full px-3 py-2 rounded-xl bg-papel border border-linea text-sm font-bold text-tinta focus:outline-none focus:border-acento"
                  />

                  <label className="block text-xs font-bold text-tinta2">
                    Número secreto de {labelJ2} (1-9)
                  </label>
                  <input
                    type={ocultarSecretos ? 'password' : 'text'}
                    inputMode="numeric"
                    maxLength={4}
                    value={secretoJ2Input}
                    onChange={(e) => setSecretoJ2Input(e.target.value.replace(/[^1-9]/g, '').slice(0, 4))}
                    placeholder="Ej. 7153"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-papel border border-linea text-lg font-bold tracking-[0.35em] text-center text-tinta focus:outline-none focus:border-acento"
                  />
                </div>
              </div>

              {errorSetup && (
                <p className="text-xs font-bold text-rose-700">{errorSetup}</p>
              )}

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-acento hover:bg-acento text-[#F7F0E2] text-sm font-bold transition-colors cursor-pointer"
              >
                Empezar partida offline
              </button>
            </form>
          )}

          {fase !== 'configurar' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-papel border border-linea rounded-3xl p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-tinta2">Código de {labelJ1}</p>
                    <p className="text-lg font-bold tracking-[0.25em] text-tinta mt-0.5">
                      {ocultarSecretos ? '••••' : secretoJ1.join(' ')}
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      ganadorNumero === 2
                        ? 'bg-[#DCE6D5] text-[#355427]'
                        : 'bg-papel2 text-tinta2'
                    }`}
                  >
                    {ganadorNumero === 2 ? `Adivinado por ${labelJ2}` : 'Oculto'}
                  </span>
                </div>

                <div className="bg-papel border border-linea rounded-3xl p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-tinta2">Código de {labelJ2}</p>
                    <p className="text-lg font-bold tracking-[0.25em] text-tinta mt-0.5">
                      {ocultarSecretos ? '••••' : secretoJ2.join(' ')}
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      ganadorNumero === 1
                        ? 'bg-[#DCE6D5] text-[#355427]'
                        : 'bg-papel2 text-tinta2'
                    }`}
                  >
                    {ganadorNumero === 1 ? `Adivinado por ${labelJ1}` : 'Oculto'}
                  </span>
                </div>
              </div>

              {fase === 'completado' ? (
                <div className="bg-[#DCE6D5] border border-[#B7C9AB] rounded-3xl p-6 text-center space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#4D7C5B] text-[#F7F0E2] flex items-center justify-center mx-auto">
                    <Trophy className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-[#243B1B]">
                    Victoria de {nombreGanadorOffline}
                  </h3>
                  <p className="text-sm text-[#355427]">
                    Ha adivinado primero los 4 dígitos en verde (intentos de la ronda: {historial.length}).
                  </p>
                  <button
                    type="button"
                    onClick={reiniciarOffline}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#355427] hover:bg-[#27401C] text-[#F7F0E2] min-h-11 text-sm font-semibold cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" /> Revancha rápida
                  </button>
                </div>
              ) : (
                <form onSubmit={enviarIntentoOffline} className="bg-papel border border-linea rounded-3xl p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full bg-papel2 text-realce border border-linea">
                        <ShieldCheck className="w-3.5 h-3.5" /> Turno de {preguntadorActual}
                      </span>
                      <h3 className="text-base font-bold text-tinta mt-1.5">
                        Intenta adivinar el número de 4 cifras de {objetivoActual}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => setOcultarSecretos((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-11 rounded-xl bg-papel2 hover:bg-papel3 border border-linea min-h-11 text-sm font-semibold text-tinta cursor-pointer"
                    >
                      {ocultarSecretos ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      <span>{ocultarSecretos ? 'Ver secretos' : 'Ocultar secretos'}</span>
                    </button>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      value={intentoInput}
                      onChange={(e) => setIntentoInput(e.target.value.replace(/[^1-9]/g, '').slice(0, 4))}
                      placeholder="4 cifras (1 al 9)"
                      className="flex-1 px-4 py-2.5 rounded-xl bg-papel2 border border-linea text-lg font-bold tracking-[0.35em] text-center text-tinta focus:outline-none focus:border-acento"
                    />
                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-xl bg-acento hover:bg-acento text-[#F7F0E2] text-sm font-bold transition-colors cursor-pointer"
                    >
                      Comprobar posición
                    </button>
                  </div>

                  {errorIntento && (
                    <p className="text-xs font-bold text-rose-700">{errorIntento}</p>
                  )}
                </form>
              )}

              <div className="bg-papel border border-linea rounded-3xl p-5">
                <h3 className="text-base font-bold text-tinta mb-3">
                  Historial de intentos ({historial.length})
                </h3>

                {historial.length === 0 ? (
                  <p className="text-sm text-tinta2 py-4 text-center">
                    Aún no se ha hecho ningún intento. Escribid una combinación de 4 cifras para empezar.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {historial.map((reg) => (
                      <div
                        key={reg.id}
                        className="p-3.5 rounded-2xl bg-papel2 border border-linea flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-tinta2">
                            #{reg.numeroIntento} · <strong>{reg.quienPregunta}</strong> intentó adivinar el código de <strong>{reg.duenoSecreto}</strong>
                          </p>
                          <div className="flex items-center gap-2">
                            {reg.evaluacion.map((casilla, i) => (
                              <div
                                key={i}
                                className={`w-10 h-10 rounded-xl flex flex-col items-center justify-center font-bold border ${
                                  casilla.enPosicion
                                    ? 'bg-[#4D7C5B] text-[#F7F0E2] border-[#3B6347] shadow-2xs'
                                    : 'bg-papel text-tinta border-linea'
                                }`}
                              >
                                <span className="text-sm leading-none">{casilla.cifra}</span>
                                {casilla.enPosicion && (
                                  <CheckCircle2 className="w-3 h-3 mt-0.5 text-[#E5F2E7]" />
                                )}
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="text-right">
                          <span
                            className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                              reg.aciertosExactos === 4
                                ? 'bg-[#DCE6D5] text-[#355427]'
                                : 'bg-papel text-realce border border-linea'
                            }`}
                          >
                            {reg.aciertosExactos}/4 en verde
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}

      {modalidad === 'online' && (
        <div className="space-y-6">
          {!salaData ? (
            <div className="bg-papel border border-linea rounded-3xl p-5 sm:p-6 space-y-5 shadow-2xs">
              <div>
                <h3 className="text-base font-bold text-tinta">
                  Duelo online con otra persona
                </h3>
                <p className="text-xs text-tinta2 mt-0.5">
                  Crea una sala y comparte su código, o únete a una sala existente con 4 cifras del 1 al 9. Gana quien adivine antes los 4 dígitos en verde.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-tinta2 mb-1.5">
                    Tu nombre
                  </label>
                  <input
                    type="text"
                    value={miNombreOnline}
                    onChange={(e) => setMiNombreOnline(e.target.value)}
                    maxLength={20}
                    className="w-full px-3.5 py-2 rounded-xl bg-papel2 border border-linea text-sm font-bold text-tinta focus:outline-none focus:border-acento"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-tinta2 mb-1.5">
                    Tu número secreto (4 dígitos, 1-9)
                  </label>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={miSecretoOnlineInput}
                    onChange={(e) => setMiSecretoOnlineInput(e.target.value.replace(/[^1-9]/g, '').slice(0, 4))}
                    placeholder="Ej. 3691"
                    className="w-full px-3.5 py-2 rounded-xl bg-papel2 border border-linea text-base font-bold tracking-[0.35em] text-center text-tinta focus:outline-none focus:border-acento"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-linea">
                <div className="p-4 rounded-2xl bg-papel2 border border-linea flex flex-col justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-bold text-tinta">Crear sala nueva</h4>
                    <p className="text-xs text-tinta2 mt-0.5">
                      Genera un código de sala y espera a que entre tu compañero.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={crearSalaOnline}
                    disabled={cargandoOnline}
                    className="w-full py-2.5 rounded-xl bg-acento hover:bg-acento-oscuro disabled:opacity-60 text-[#F7F0E2] min-h-11 text-sm font-semibold cursor-pointer"
                  >
                    {cargandoOnline ? 'Creando...' : 'Crear sala online'}
                  </button>
                </div>

                <form onSubmit={unirseASalaOnline} className="p-4 rounded-2xl bg-papel2 border border-linea space-y-2.5">
                  <h4 className="text-sm font-bold text-tinta">Unirse a una sala</h4>
                  <input
                    type="text"
                    value={codigoSalaInput}
                    onChange={(e) => setCodigoSalaInput(e.target.value.toUpperCase().slice(0, 8))}
                    placeholder="Código de sala (Ej. NES482)"
                    className="w-full px-3 py-2 rounded-xl bg-papel border border-linea text-xs font-bold tracking-[0.2em] uppercase text-center text-tinta focus:outline-none focus:border-acento"
                  />
                  <button
                    type="submit"
                    disabled={cargandoOnline}
                    className="w-full py-2.5 rounded-xl bg-acento hover:bg-acento disabled:opacity-60 text-[#F7F0E2] min-h-11 text-sm font-semibold cursor-pointer"
                  >
                    {cargandoOnline ? 'Entrando...' : 'Entrar a sala'}
                  </button>
                </form>
              </div>

              {errorOnline && (
                <p className="text-xs font-bold text-rose-700">{errorOnline}</p>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              <div className="bg-papel border border-linea rounded-3xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-tinta2 block">
                    Sala Online · Eres {rolOnline === 1 ? salaData.nombre_j1 : salaData.nombre_j2}
                  </span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xl font-bold tracking-[0.2em] text-realce">
                      {salaData.codigo_sala}
                    </span>
                    <button
                      type="button"
                      onClick={copiarCodigoSala}
                      className="inline-flex items-center gap-1 px-2.5 py-1 min-h-11 rounded-lg bg-papel2 hover:bg-papel3 border border-linea text-xs font-bold text-tinta cursor-pointer"
                    >
                      {copiadoSala ? <Check className="w-3.5 h-3.5 text-[#3B5E2B]" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiadoSala ? 'Copiado' : 'Copiar'}</span>
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void cargarSala(salaData.codigo_sala)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-11 rounded-xl bg-papel2 hover:bg-papel3 border border-linea min-h-11 text-sm font-semibold text-tinta cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Sincronizar</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void reiniciarSalaOnline(1)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-11 rounded-xl bg-[#F5E0DC] hover:bg-[#ECC9C2] text-[#6E231B] border border-[#D99B91] min-h-11 text-sm font-semibold cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reiniciar sala</span>
                  </button>
                </div>
              </div>

              {(marcadorOnline.j1 > 0 || marcadorOnline.j2 > 0) && (
                <div className="bg-papel border border-linea rounded-2xl px-4 py-2.5 flex items-center justify-between text-xs font-bold text-tinta">
                  <span className="inline-flex items-center gap-1.5">
                    <Swords className="w-4 h-4 text-realce" />
                    Victorias en esta sala:
                  </span>
                  <span>
                    {salaData.nombre_j1 || 'Jugador 1'}: <strong>{marcadorOnline.j1}</strong> ·{' '}
                    {salaData.nombre_j2 || 'Jugador 2'}: <strong>{marcadorOnline.j2}</strong>
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-papel border border-linea rounded-3xl p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-tinta2">{salaData.nombre_j1 || 'Jugador 1'}</p>
                    <p className="text-lg font-bold tracking-[0.25em] text-tinta mt-0.5">
                      {rolOnline === 1 || onlineCompletado
                        ? (salaData.secreto_j1 || '••••').split('').join(' ')
                        : (onlineListoJ1 ? '••••' : 'Esperando...')}
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      ganadorOnlineNum === 1
                        ? 'bg-[#DCE6D5] text-[#355427]'
                        : onlineListoJ1
                          ? 'bg-papel2 text-realce'
                          : 'bg-[#F2E3C4] text-[#8E430E]'
                    }`}
                  >
                    {ganadorOnlineNum === 1 ? 'Ganador' : onlineListoJ1 ? 'Listo' : 'Pendiente'}
                  </span>
                </div>

                <div className="bg-papel border border-linea rounded-3xl p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-tinta2">{salaData.nombre_j2 || 'Jugador 2'}</p>
                    <p className="text-lg font-bold tracking-[0.25em] text-tinta mt-0.5">
                      {rolOnline === 2 || onlineCompletado
                        ? (salaData.secreto_j2 || '••••').split('').join(' ')
                        : (onlineListoJ2 ? '••••' : 'Esperando...')}
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      ganadorOnlineNum === 2
                        ? 'bg-[#DCE6D5] text-[#355427]'
                        : onlineListoJ2
                          ? 'bg-papel2 text-realce'
                          : 'bg-[#F2E3C4] text-[#8E430E]'
                    }`}
                  >
                    {ganadorOnlineNum === 2 ? 'Ganador' : onlineListoJ2 ? 'Listo' : 'Pendiente'}
                  </span>
                </div>
              </div>

              {!onlineEnJuego ? (
                !(rolOnline === 1 ? onlineListoJ1 : onlineListoJ2) ? (
                  <form onSubmit={registrarSecretoEnSala} className="bg-papel border border-linea rounded-3xl p-5 space-y-4">
                    <h3 className="text-base font-bold text-tinta">
                      Elige tu código secreto de 4 cifras (1 al 9) para empezar
                    </h3>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <input
                        type="password"
                        inputMode="numeric"
                        maxLength={4}
                        value={miSecretoOnlineInput}
                        onChange={(e) => setMiSecretoOnlineInput(e.target.value.replace(/[^1-9]/g, '').slice(0, 4))}
                        placeholder="4 cifras (1 al 9)"
                        className="flex-1 px-4 py-2.5 rounded-xl bg-papel2 border border-linea text-lg font-bold tracking-[0.35em] text-center text-tinta focus:outline-none focus:border-acento"
                      />
                      <button
                        type="submit"
                        disabled={cargandoOnline}
                        className="px-6 py-2.5 rounded-xl bg-acento hover:bg-acento-oscuro text-[#F7F0E2] text-sm font-bold cursor-pointer"
                      >
                        Confirmar código
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="bg-[#F2E3C4] border border-[#D4B379] rounded-3xl p-5 text-center space-y-1">
                    <p className="text-sm font-bold text-[#2C1D14]">
                      Esperando a que el otro jugador entre a la sala y elija su número secreto...
                    </p>
                    <p className="text-sm text-[#5C4030]">
                      Comparte el código <strong>{salaData.codigo_sala}</strong> con tu compañero.
                    </p>
                  </div>
                )
              ) : onlineCompletado ? (
                <div className="bg-[#DCE6D5] border border-[#B7C9AB] rounded-3xl p-6 text-center space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#4D7C5B] text-[#F7F0E2] flex items-center justify-center mx-auto">
                    <Trophy className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-[#243B1B]">
                    Victoria de {nombreGanadorOnline}
                  </h3>
                  <p className="text-sm text-[#355427]">
                    Ha adivinado primero los 4 dígitos del rival en verde en {historialOnline.length} {historialOnline.length === 1 ? 'intento' : 'intentos'} de la sala.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => void reiniciarSalaOnline(ganadorOnlineNum === 1 ? 2 : 1)}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#355427] hover:bg-[#27401C] text-[#F7F0E2] min-h-11 text-sm font-semibold cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" /> Revancha rápida
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={enviarIntentoOnline} className="bg-papel border border-linea rounded-3xl p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full border ${
                          esMiTurnoOnline
                            ? 'bg-[#DCE6D5] text-[#355427] border-[#B7C9AB]'
                            : 'bg-papel2 text-tinta2 border-linea'
                        }`}
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        {esMiTurnoOnline
                          ? 'Es tu turno de preguntar'
                          : `Turno de ${salaData.turno_pregunta_de === 1 ? salaData.nombre_j1 : salaData.nombre_j2}`}
                      </span>
                      <h3 className="text-base font-bold text-tinta mt-1.5">
                        {esMiTurnoOnline
                          ? `Intenta adivinar el número de 4 cifras de ${
                              rolOnline === 1 ? salaData.nombre_j2 : salaData.nombre_j1
                            }`
                          : 'Espera a que el otro jugador envíe su combinación...'}
                      </h3>
                    </div>
                  </div>

                  {esMiTurnoOnline && (
                    <div className="flex flex-col sm:flex-row gap-3">
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={4}
                        value={intentoInput}
                        onChange={(e) => setIntentoInput(e.target.value.replace(/[^1-9]/g, '').slice(0, 4))}
                        placeholder="4 cifras (1 al 9)"
                        className="flex-1 px-4 py-2.5 rounded-xl bg-papel2 border border-linea text-lg font-bold tracking-[0.35em] text-center text-tinta focus:outline-none focus:border-acento"
                      />
                      <button
                        type="submit"
                        disabled={cargandoOnline}
                        className="px-6 py-2.5 rounded-xl bg-acento hover:bg-acento disabled:opacity-60 text-[#F7F0E2] text-sm font-bold transition-colors cursor-pointer"
                      >
                        {cargandoOnline ? 'Enviando...' : 'Comprobar posición'}
                      </button>
                    </div>
                  )}
                </form>
              )}

              {errorOnline && (
                <p className="text-xs font-bold text-rose-700">{errorOnline}</p>
              )}

              <div className="bg-papel border border-linea rounded-3xl p-5">
                <h3 className="text-base font-bold text-tinta mb-3">
                  Historial compartido de la sala ({historialOnline.length})
                </h3>

                {historialOnline.length === 0 ? (
                  <p className="text-sm text-tinta2 py-4 text-center">
                    Todavía no se ha enviado ningún intento en esta sala.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {historialOnline.map((reg) => (
                      <div
                        key={reg.id}
                        className="p-3.5 rounded-2xl bg-papel2 border border-linea flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-tinta2">
                            #{reg.numeroIntento} · <strong>{reg.quienPregunta}</strong> intentó adivinar el código de <strong>{reg.duenoSecreto}</strong>
                          </p>
                          <div className="flex items-center gap-2">
                            {(reg.evaluacion || []).map((casilla, i) => (
                              <div
                                key={i}
                                className={`w-10 h-10 rounded-xl flex flex-col items-center justify-center font-bold border ${
                                  casilla.enPosicion
                                    ? 'bg-[#4D7C5B] text-[#F7F0E2] border-[#3B6347] shadow-2xs'
                                    : 'bg-papel text-tinta border-linea'
                                }`}
                              >
                                <span className="text-sm leading-none">{casilla.cifra}</span>
                                {casilla.enPosicion && (
                                  <CheckCircle2 className="w-3 h-3 mt-0.5 text-[#E5F2E7]" />
                                )}
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="text-right">
                          <span
                            className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                              reg.aciertosExactos === 4
                                ? 'bg-[#DCE6D5] text-[#355427]'
                                : 'bg-papel text-realce border border-linea'
                            }`}
                          >
                            {reg.aciertosExactos}/4 en verde
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function useMemoGanadorOnline(salaData) {
  if (!salaData) return null;
  if (salaData.resuelto_j1) return 1;
  if (salaData.resuelto_j2) return 2;
  const hist = Array.isArray(salaData.historial) ? salaData.historial : [];
  const ganadorHist = hist.find((item) => item && item.aciertoTotal);
  if (ganadorHist) {
    if (ganadorHist.quienPreguntaNum === 1 || ganadorHist.quienPreguntaNum === 2) {
      return ganadorHist.quienPreguntaNum;
    }
    return ganadorHist.quienPregunta === salaData.nombre_j2 ? 2 : 1;
  }
  return null;
}

function calcularVictoriasHistorial(historial) {
  let j1 = 0;
  let j2 = 0;
  for (const item of historial) {
    if (item && item.aciertoTotal) {
      if (item.quienPreguntaNum === 2) j2 += 1;
      else j1 += 1;
    }
  }
  return { j1, j2 };
}