import React, {useState} from 'react'
import {insert, setIfMissing, unset, useFormValue} from 'sanity'
import {Button, Stack, Text, TextArea} from '@sanity/ui'

export function SurfaceInput(props) {
    const treatment = useFormValue([...props.path.slice(0, -1), 'treatment'])
    const fallback = treatment === 'compact' ? 'white' : 'gray'
    return (
        <Stack space={3}>
            {props.renderDefault({...props, value: props.value || fallback})}
            {props.value
                ? <Button mode="ghost" text="Restablecer superficie automática"
                    disabled={props.readOnly} onClick={() => props.onChange(unset())} />
                : <Text size={1} muted>Automática según el tratamiento editorial.</Text>}
        </Stack>
    )
}

function entry(text) {
    return {
        _type: 'editorialEntry', _key: crypto.randomUUID(),
        main: [{
            _type: 'block', _key: crypto.randomUUID(), style: 'normal', markDefs: [],
            children: [{_type: 'span', _key: crypto.randomUUID(), marks: [], text}],
        }],
    }
}

export function EntryInput(props) {
    const [text, setText] = useState('')
    const lines = text.split(/\r\n?|\n/).filter(line => line.trim())
    function append() {
        if (!lines.length || props.readOnly) return
        props.onChange([setIfMissing([]), insert(lines.map(entry), 'after', [-1])])
        setText('')
    }
    return (
        <Stack space={4}>
            <Stack space={3}>
                <TextArea rows={4} value={text} readOnly={props.readOnly}
                    aria-label="Captura masiva" placeholder="Pega una entrada por renglón"
                    onChange={event => setText(event.currentTarget.value)} />
                <Text size={1} muted>Se omiten renglones vacíos. Cada texto se añade al final y puede editarse después.</Text>
                <Button type="button" tone="primary" disabled={props.readOnly || !lines.length}
                    text={lines.length === 1 ? 'Añadir 1 entrada' : `Añadir ${lines.length || ''} entradas`}
                    onClick={append} />
            </Stack>
            {props.renderDefault(props)}
        </Stack>
    )
}
