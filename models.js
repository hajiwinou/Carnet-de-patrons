/* Liste unique des modèles Gemini (patch 172). Si Google renomme un modèle, on ne change QUE ce fichier. */
(function(g) {
  var M = {
    pro: 'gemini-pro-latest',
    flash: 'gemini-flash-latest',
    lite: 'gemini-flash-lite-latest',
    /* ordre d'essai si un modèle n'existe plus */
    chain: ['gemini-flash-latest', 'gemini-flash-lite-latest'],
    legacy: {
      'gemini-2.5-pro': 'gemini-pro-latest', 'gemini-3-pro-preview': 'gemini-pro-latest', 'gemini-3.1-pro-preview': 'gemini-pro-latest',
      'gemini-2.5-flash': 'gemini-flash-latest', 'gemini-2.0-flash': 'gemini-flash-latest', 'gemini-2.0-flash-exp': 'gemini-flash-latest',
      'gemini-2.5-flash-lite': 'gemini-flash-lite-latest', 'gemini-2.0-flash-lite': 'gemini-flash-lite-latest', 'gemini-3.1-flash-lite-preview': 'gemini-flash-lite-latest'
    },
    fix: function(m) { m = String(m || '').trim(); return M.legacy[m] || m; }
  };
  g.GEMINI_MODELS = M;
})(typeof window !== 'undefined' ? window : globalThis);
