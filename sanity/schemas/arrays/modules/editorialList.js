import {EntryInput, SurfaceInput} from './editorialListInputs'

const hasText = blocks => blocks?.some(block =>
    block.children?.some(span => span.text?.trim())
)
const plainText = blocks => blocks?.map(block =>
    block.children?.map(span => span.text).join('')
).join(' ')

export const editorialEntry = {
    name: 'editorialEntry',
    title: 'Entrada',
    type: 'object',
    fields: [
        {
            name: 'main', title: 'Texto principal', type: 'array',
            of: [{
                type: 'block', styles: [{title: 'Normal', value: 'normal'}], lists: [],
                marks: {
                    decorators: [{title: 'Cursiva', value: 'em'}, {title: 'Énfasis', value: 'strong'}],
                    annotations: [],
                },
            }],
            validation: rule => rule.required().custom(value => hasText(value) || 'Escribe el texto principal.'),
        },
        {name: 'detail', title: 'Información complementaria', type: 'string'},
        {name: 'comment', title: 'Comentario', type: 'blockModule'},
        {
            name: 'url', title: 'Enlace independiente', type: 'url',
            validation: rule => rule.uri({scheme: ['http', 'https']}).custom((url, {parent}) =>
                !parent?.label?.trim() || !!url || 'Indica la URL del enlace.'),
        },
        {
            name: 'label', title: 'Leyenda del enlace', type: 'string',
            validation: rule => rule.custom((text, {parent}) =>
                !parent?.url || !!text?.trim() || 'Escribe la leyenda del enlace.'),
        },
    ],
    preview: {
        select: {main: 'main', subtitle: 'detail'},
        prepare: ({main, subtitle}) => ({title: plainText(main), subtitle}),
    },
}

export default {
    name: 'editorialList',
    title: 'Listado editorial',
    type: 'object',
    fields: [
        {
            name: 'treatment', title: 'Tratamiento editorial', type: 'string',
            initialValue: 'commented',
            options: {layout: 'radio', list: [
                {title: 'Comentado', value: 'commented'}, {title: 'Compacto', value: 'compact'},
            ]},
        },
        {
            name: 'surface', title: 'Superficie', type: 'string',
            components: {input: SurfaceInput},
            options: {layout: 'radio', list: [
                {title: 'Blanco', value: 'white'}, {title: 'Gris tenue', value: 'gray'},
            ]},
        },
        {name: 'marker', title: 'Marcador editorial', type: 'string'},
        {name: 'title', title: 'Título general', type: 'string'},
        {
            name: 'intro', title: 'Introducción', type: 'array',
            of: [{
                type: 'block', styles: [{title: 'Normal', value: 'normal'}], lists: [],
                marks: {decorators: [{title: 'Cursiva', value: 'em'}, {title: 'Énfasis', value: 'strong'}]},
            }],
        },
        {name: 'numbered', title: 'Numeración automática', type: 'boolean', initialValue: false},
        {
            name: 'entries', title: 'Entradas', type: 'array', of: [{type: 'editorialEntry'}],
            options: {sortable: true}, components: {input: EntryInput},
            validation: rule => rule.required().min(1),
        },
    ],
    preview: {
        select: {title: 'title', entries: 'entries', treatment: 'treatment'},
        prepare: ({title, entries, treatment}) => ({
            title: title || 'Listado editorial',
            subtitle: `${treatment === 'compact' ? 'Compacto' : 'Comentado'} · ${entries?.length || 0} entradas`,
        }),
    },
}
