export const choice = (name, title, initialValue, options, extra = {}) => ({
    name, title, type: 'string', initialValue,
    options: { list: options.map(([value, label]) => ({ value, title: label })) },
    ...extra,
})

export const copyField = (name, title, hidden) => ({
    name, title, type: 'blockModule',
    description: name.toLowerCase().includes('credit')
        ? 'Fotografía, autoría, archivo o fuente. Admite enlaces.'
        : 'Texto visible bajo la imagen. Admite párrafos, énfasis y enlaces.',
    ...(hidden && { hidden }),
})

export const photo = (name, title) => ({
    name, title, type: 'imageType',
    description: 'En Texto alternativo describe la imagen para lectores de pantalla. Escribe el pie visible por separado.',
})
