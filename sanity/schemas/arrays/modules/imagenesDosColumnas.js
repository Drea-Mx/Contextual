import { choice, copyField, photo } from './imageFields'

const shared = ({parent}) => parent?.captionLayout === 'shared'
export default {
    name: 'imagenesDosColumnas',
    title: 'Dos columnas de imagen',
    type: 'object',
    fields: [
        choice('composition', 'Composición', 'continuous', [
            ['continuous', 'Díptico continuo'], ['framed', 'Díptico enmarcado'],
            ['asymmetric', 'Díptico asimétrico'],
        ], { description: 'Sin selección se conserva la ampliación histórica. Elige un tratamiento para ver el encuadre completo.' }),
        choice('surface', 'Superficie', 'none', [
            ['none', 'Sin fondo'], ['gray', 'Gris Contextual'],
            ['orange', 'Naranja tenue'], ['green', 'Verde tenue'],
        ], { hidden: ({parent}) => parent?.composition !== 'framed' }),
        choice('dominantImage', 'Imagen protagonista', 'first', [
            ['first', 'Primera · 60 / 40'], ['second', 'Segunda · 40 / 60'],
        ], { hidden: ({parent}) => parent?.composition !== 'asymmetric' }),
        choice('captionLayout', 'Pies y créditos', 'individual', [
            ['individual', 'Por imagen'], ['shared', 'Compartidos'],
        ], { description: 'Cambiar de modo oculta los otros textos sin eliminarlos.' }),
        photo('imagen1', 'Imagen 1'),
        copyField('caption1', 'Pie de foto 1', shared),
        copyField('credits1', 'Créditos / Fuente 1', shared),
        photo('imagen2', 'Imagen 2'),
        copyField('caption2', 'Pie de foto 2', shared),
        copyField('credits2', 'Créditos / Fuente 2', shared),
        copyField('sharedCaption', 'Pie del díptico', context => !shared(context)),
        copyField('sharedCredits', 'Créditos / Fuente del díptico', context => !shared(context)),
    ],
    preview: { select: { title: 'caption1', media: 'imagen1' } },
}
