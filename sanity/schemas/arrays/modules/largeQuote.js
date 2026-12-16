export default {
    name: 'largeQuote',
    title: 'Large Quote',
    type: 'object',
    fields: [
        {
            name: 'texto',
            title: 'Texto',
            type: 'blockModule'
        },
        {
            name: 'descripcion',
            title: 'Descripción',
            type: 'blockModule'
        },
        {
            name: 'composition',
            title: 'Composición',
            type: 'string',
            options: {
                list: [
                    { title: 'Cita extensa', value: 'extended' },
                    { title: 'Cita destacada', value: 'featured' },
                ],
            },
        },
        {
            name: 'quotationMarks',
            title: 'Comillas',
            type: 'string',
            options: {
                list: [
                    { title: 'Españolas', value: 'spanish' },
                    { title: 'Inglesas dobles', value: 'english' },
                ],
            },
        },
    ],
    preview: {
        select: {
          title: 'texto',
          subtitle: 'descripcion'
        }
      }
}