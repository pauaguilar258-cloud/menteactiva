import { Component } from 'react';

const CLAVE_RECARGA = 'menteactiva_recarga_por_version';
const MARGEN_RECARGA_MS = 60000;

// Si algo falla, se avisa y se puede volver: la pantalla nunca se queda en blanco.
export default class LimiteErrores extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error) {
    console.error(error);
    // Tras publicar una versión nueva los archivos antiguos ya no existen: basta con recargar una vez
    if (!/import|module|chunk/i.test(error?.message || '')) return;
    try {
      const ultima = Number(sessionStorage.getItem(CLAVE_RECARGA)) || 0;
      if (Date.now() - ultima < MARGEN_RECARGA_MS) return;
      sessionStorage.setItem(CLAVE_RECARGA, String(Date.now()));
      window.location.reload();
    } catch {
      // Sin almacenamiento se muestra el aviso
    }
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4 text-tinta">
        <h2 className="text-xl font-bold">{this.props.titulo || 'Esta pantalla no se ha podido abrir'}</h2>
        <p className="text-tinta2">{this.props.texto || 'Tu progreso está guardado. Prueba a recargar la página.'}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="min-h-11 px-5 rounded-xl bg-acento hover:bg-acento-oscuro text-[#F7F0E2] font-semibold cursor-pointer"
        >
          Recargar
        </button>
      </div>
    );
  }
}
