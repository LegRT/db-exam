import { basicSetup, EditorView } from 'codemirror'
import { EditorState, Compartment } from '@codemirror/state'
import { keymap } from '@codemirror/view'
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { tags as t } from '@lezer/highlight'
import { PostgreSQL, sql } from '@codemirror/lang-sql'

const colors = HighlightStyle.define([
  {tag:[t.keyword,t.modifier,t.operatorKeyword],color:'#00fff7',fontWeight:'600'},
  {tag:[t.number,t.bool,t.null],color:'#ff67fa'},
  {tag:[t.string,t.special(t.string)],color:'#43ff72'},
  {tag:t.comment,color:'#6daba9',fontStyle:'italic'},
  {tag:[t.typeName,t.standard(t.name)],color:'#d2adff'},
  {tag:t.operator,color:'#ff8bd6'}
])

export function createEditor(parent,onChange,onRun) {
  const language = new Compartment()
  let schema = {}
  function make(doc) {
    return EditorState.create({doc,extensions:[
      basicSetup,
      EditorView.theme({}, {dark:true}),
      EditorView.lineWrapping,
      syntaxHighlighting(colors),
      EditorView.contentAttributes.of({'aria-label':'Редактор SQL',spellcheck:'false'}),
      language.of(sql({dialect:PostgreSQL,schema,upperCaseKeywords:true})),
      keymap.of(['Ctrl-Enter','Cmd-Enter'].map(key=>({key,run:()=>{onRun();return true}}))),
      EditorView.updateListener.of(u=>{ if (u.docChanged) onChange(u.state.doc.toString()) })
    ]})
  }
  const view = new EditorView({parent,state:make('')})
  return {
    insert(identifier) {
      view.dispatch(view.state.replaceSelection(identifier))
      view.focus()
    },
    load(value) { view.setState(make(value)) },
    replace(value) {
      view.dispatch({changes:{from:0,to:view.state.doc.length,insert:value},selection:{anchor:0},scrollIntoView:true})
      view.focus()
    },
    schema(tables) {
      const updated=Object.fromEntries(tables.map(t=>[t.name,t.columns.map(c=>c.name)]))
      if (JSON.stringify(updated)===JSON.stringify(schema)) return
      schema=updated
      view.dispatch({effects:language.reconfigure(sql({dialect:PostgreSQL,schema,upperCaseKeywords:true}))})
    },
    read(selected=false) {
      const {from,to}=view.state.selection.main
      return selected && from!==to ? view.state.sliceDoc(from,to) : view.state.doc.toString()
    }
  }
}
