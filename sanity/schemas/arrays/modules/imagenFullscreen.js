import { choice, copyField, photo } from './imageFields'

export default {
    name: 'imagenFullscreen',
    title: 'Imagen Fullscreen',
    type: 'object',
    fields: [
        photo('image', 'Imagen'),
        choice('composition', 'Composición', 'bleed', [
            ['bleed', 'Full bleed · ancho completo'], ['wide', 'Wide · enmarcada'],
            ['reading', 'Reading width · columna de lectura'], ['custom', 'Personalizado'],
        ], { description: 'Sin selección se conserva el ancho histórico.' }),
        {
            name: 'imageSize', title: 'Ancho de la imagen (%)', type: 'number',
            description: 'En Personalizado puedes usar hasta el 95% del ancho. Para ocuparlo todo, elige Full bleed. En móvil el modo personalizado protege la legibilidad.',
            hidden: ({parent}) => Boolean(parent?.composition && parent.composition !== 'custom'),
            validation: Rule => Rule.min(0).max(100).custom((value, { parent }) =>
                parent?.composition === 'custom' && value > 95
                    ? 'El ancho personalizado admite hasta 95%.'
                    : true
            ),
        },
        choice('heightMode', 'Altura de imagen', 'fit', [
            ['fit', 'Ajustar a pantalla'], ['free', 'Altura libre'],
        ], {
            hidden: ({parent}) => parent?.composition !== 'bleed',
            description: 'La altura libre permite recorrer infografías y documentos largos a todo el ancho.',
        }),
        {
            hidden: ({parent}) => parent?.composition === 'bleed',
            name: 'containPortrait', type: 'boolean', title: 'Ver la vertical completa',
            description: 'Limita la altura de fotos verticales al espacio de lectura de la pantalla.',
        },
        copyField('caption', 'Pie de foto'),
        copyField('credits', 'Créditos / Fuente'),
    ],
    preview: { select: { title: 'caption', media: 'image' } },
}
