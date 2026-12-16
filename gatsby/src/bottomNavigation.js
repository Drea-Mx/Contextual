const defaults = [
  { title: 'Ciudad', route: 'ciudad', tags: ['urbanismo', 'movilidad', 'arquitectura', 'local', 'hiperlocal'] },
  { title: 'Sonoro', route: 'sonoro', tags: ['musica', 'sonoro'], categories: ['sonoro'] },
  { title: 'Desvaríos', route: 'desvarios', tags: ['desvario'] },
  { title: 'Podcast', route: 'podcast', categories: ['podcast'] },
];

exports.selections = settings => settings?.bottomNavigation ?? defaults;
exports.destination = route => `/explorar/${route}/`;
