import { choice, copyField, photo } from './imageFields'

export default {
    name: 'textoImagen',
    title: 'Texto + Imagen',
    type: 'object',
    fields: [
        photo('imagen', 'Imagen'),
        choice('imagePosition', 'Posición de imagen', 'left', [
            ['left', 'Izquierda'], ['right', 'Derecha'],
        ]),
        choice('imageRatio', 'Proporción de columnas', '50', [
            ['40', 'Imagen 40% / Texto 60%'], ['50', 'Imagen 50% / Texto 50%'],
            ['60', 'Imagen 60% / Texto 40%'],
        ]),
        choice('captionMode', 'Origen del pie de foto', 'independent', [
            ['independent', 'Pie independiente'], ['legacy', 'Texto alternativo · histórico'],
        ], { description: 'En módulos antiguos sin selección se sigue mostrando el texto alternativo. Selecciona Pie independiente para dejarlo solo para accesibilidad.' }),
        copyField('photoCaption', 'Pie de foto', ({parent}) => parent?.captionMode !== 'independent'),
        copyField('credits', 'Créditos / Fuente'),
        { name: 'texto', title: 'Texto', type: 'blockModule' },
        { name: 'capitalizar', title: 'Capitalizar', type: 'boolean', hidden: true },
    ],
    preview: { select: { title: 'texto', media: 'imagen' } },
}
