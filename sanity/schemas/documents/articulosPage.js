export default {
    //
    name: 'articulosPage',
    title: 'Articulos',
    type: 'document',
    icon: () => `📝`,
    fieldsets: [{ name: 'typographicCover', title: 'Portada tipográfica' }],
    fields: [
        {
            name: "order",
            title: "Order",
            type: "number",
            hidden: true,
        },
        {
            name: 'title',
            title: 'Título',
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
            name: 'imagenDeCover',
            title: 'Imagen de Cover',
            type: 'imageType',
            validation: Rule => Rule.custom((image, { document }) =>
                document?.cover !== 'fullBleedEditorial' || !!image?.asset?._ref ||
                'Selecciona una imagen para Full Bleed Editorial.'),
        },
        {
            name: 'fecha',
            title: 'Fecha',
            type: 'dateObject',
        },
        {
            name: 'headline',
            title: 'Headline',
            type: 'string',
        },
        {
            title: 'Mostrar o esconder headline en home',
            name: 'showHideHeadline',
            type: 'boolean'
        },
        {
            name: 'lecturaDeXMinutos',
            title: 'Lectura de X minutos',
            type: 'number',
        },
        {
            name: 'categoria',
            title: 'Categoría',
            type: 'reference',
            to: [{type: 'categoriasPage'}],
        },
        {
            name: 'cover',
            title: 'Cover',
            type: 'coverObject',
        },
        {
            name: 'fullBleedContrast',
            title: 'Contraste',
            type: 'string',
            hidden: ({ document }) => document?.cover !== 'fullBleedEditorial',
            initialValue: 'auto',
            description: 'Automático si se deja sin seleccionar.',
            options: {
                list: [
                    { title: 'Automático', value: 'auto' },
                    { title: 'Blanco', value: 'blanco' },
                    { title: 'Negro', value: 'negro' },
                ],
            },
        },
        {
            name: 'typographicCoverPalette',
            title: 'Paleta',
            type: 'string',
            fieldset: 'typographicCover',
            description: 'Negro si se deja sin seleccionar.',
            hidden: ({ document }) => document?.cover !== 'sinThumbnail',
            options: {
                list: [
                    { title: 'Negro', value: 'black' },
                    { title: 'Blanco', value: 'white' },
                    { title: 'Naranja', value: 'orange' },
                    { title: 'Naranja velado', value: 'softOrange' },
                ],
                layout: 'radio',
            },
        },
        {
            name: 'typographicCoverHeight',
            title: 'Altura',
            type: 'string',
            fieldset: 'typographicCover',
            description: 'Acotada si se deja sin seleccionar.',
            hidden: ({ document }) => document?.cover !== 'sinThumbnail',
            options: {
                list: [
                    { title: 'Acotada', value: 'bounded' },
                    { title: 'Pantalla completa', value: 'full' },
                ],
                layout: 'radio',
            },
        },
        {
            name: 'typographicCoverComposition',
            title: 'Composición',
            type: 'string',
            fieldset: 'typographicCover',
            description: 'Título + intro si se deja sin seleccionar.',
            hidden: ({ document }) => document?.cover !== 'sinThumbnail',
            options: {
                list: [
                    { title: 'Título + intro', value: 'withIntro' },
                    { title: 'Solo título', value: 'titleOnly' },
                ],
                layout: 'radio',
            },
        },
        {
            name: 'thumbnailForma',
            title: 'Forma del Thumbnail',
            type: 'thumbnailShape',
        },
        {
            name: 'autor',
            title: 'Autor',
            type: 'array',
            of: [
                {
                    type: 'reference',
                    to: [
                        {type: 'autoresPage'}
                    ]
                }
            ],
        },
        {
            name: 'tags',
            title: 'Tags',
            type: 'array',
            of: [{type: 'tagsArray'}]
        },
        //Modulos start
        {
            name: 'moduleArray',
            title: 'Modulos Editoriales',
            type: 'moduleArray'
        },
        // Modulos end
        {
            name: 'linksDeReferencia',
            title: 'Links de referencia',
            type: 'array',
            of: [
                {type: 'linksReferenciaObject'}
            ]
        },
        {
            name: 'postRelacionados',
            title: 'Posts relacionados',
            type: 'array',
            of: [
                {
                    type: 'reference',
                    to: [
                        {type: 'articulosPage'}
                    ]
                }
            ],
        },
        {
            name: 'destacado',
            title: '¿Destacado?',
            type: 'destacadoObject',
        },
        {
            name: 'archivo',
            title: 'Archivo',
            type: 'destacadoObject',
        },
        {
            name: 'seo',
            title: 'SEO',
            type: 'seo'
        }
    ],
    orderings: [
        {
          title: "Manual order",
          name: "manualOrder",
          by: [{ field: "order", direction: "asc" }],
        },
      ],
    preview: {
        select: {
          title: 'title',
          subtitle: 'headline',
          media: 'imagenDeCover'
        }
      }
}