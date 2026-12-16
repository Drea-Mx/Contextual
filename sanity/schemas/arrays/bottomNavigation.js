const references = (name, title, type) => ({
    name, title, type: 'array',
    of: [{ type: 'reference', to: [{ type }] }],
    validation: Rule => Rule.unique(),
})

export default {
    name: 'bottomNavigation',
    title: 'Navegación inferior',
    type: 'array',
    description: 'Arrastra para ordenar. Se incluirán artículos que coincidan con cualquier etiqueta o categoría, también del Archivo.',
    of: [{
        name: 'editorialSelection',
        type: 'object',
        title: 'Selección editorial',
        fields: [
            { name: 'title', title: 'Título visible', type: 'string', validation: Rule => Rule.required() },
            {
                name: 'route', title: 'Identificador de ruta', type: 'string',
                description: 'Usa minúsculas, números y guiones. Cambiarlo modifica la URL de /explorar/.',
                validation: Rule => Rule.required().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
            },
            references('tags', 'Etiquetas', 'tagsPage'),
            references('categories', 'Categorías de formato', 'categoriasPage'),
        ],
        validation: Rule => Rule.custom(item => !item || item.tags?.length || item.categories?.length
            ? true : 'Elige al menos una etiqueta o categoría.'),
        preview: { select: { title: 'title', subtitle: 'route' } },
    }],
    validation: Rule => Rule.custom(items => {
        const routes = (items || []).map(item => item.route).filter(Boolean)
        return new Set(routes).size === routes.length || 'Los identificadores de ruta deben ser únicos.'
    }),
}
