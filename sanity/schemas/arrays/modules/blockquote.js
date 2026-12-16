export default {
    name: 'blockquote',
    title: 'Blockquote',
    type: 'object',
    fields: [
        {
            name: 'frase',
            title: 'Frase',
            type: 'text'
        },
        {
            name: 'autor',
            title: 'Autor',
            type: 'blockModule'
        },
        {
            name: 'editorialTreatment',
            title: 'Tratamiento editorial',
            type: 'string',
            initialValue: 'heading',
            options: {
                list: [
                    { title: 'Encabezado editorial', value: 'heading' },
                    { title: 'Cita tipográfica', value: 'quote' },
                ],
            },
        },
        {
            name: 'typographicStyle',
            title: 'Estilo tipográfico',
            type: 'string',
            initialValue: 'regular',
            hidden: ({ parent }) => parent?.editorialTreatment !== 'quote',
            options: {
                list: [
                    { title: 'Regular', value: 'regular' },
                    { title: 'Itálica', value: 'italic' },
                ],
            },
        },
    ],
    preview: {
        select: {
          title: 'frase',
          subtitle: 'autor'
        }
      }
}