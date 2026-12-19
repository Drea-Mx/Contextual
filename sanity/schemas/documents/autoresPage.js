export default {
    //
    name: 'autoresPage',
    title: 'Autores',
    type: 'document',
    icon: () => `🕵🏻`,
    fields: [
        {
            name: 'title',
            title: 'Autor',
            type: 'string',
        },
        {
            name: 'slug',
            title: 'Slug',
            type: 'slug',
            options: {
                source: 'title',
            },
        },
        {
            name: 'descripcionAutor',
            title: 'Descripción del autor',
            type: 'text'
        },
        {
            name: 'biografia',
            title: 'Biografía',
            description: 'Para el cierre del artículo. Si se deja vacía, se usa la descripción del autor.',
            type: 'array',
            of: [{
                type: 'block',
                styles: [{ title: 'Párrafo', value: 'normal' }],
                lists: [],
                marks: {
                    decorators: [{ title: 'Cursiva', value: 'em' }, { title: 'Negrita', value: 'strong' }],
                    annotations: [{
                        name: 'link', title: 'Enlace', type: 'object',
                        fields: [{
                            name: 'href', title: 'URL', type: 'url',
                            validation: rule => rule.required().uri({ scheme: ['https', 'http', 'mailto'] })
                        }]
                    }]
                }
            }]
        },
    ],
    preview: {
        select: {
          title: 'title',
          subtitle: 'descripcionAutor'
        }
      }
}