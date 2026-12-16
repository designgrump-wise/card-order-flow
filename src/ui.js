import { glyphs } from './vendor/icons.js'

export const h = React.createElement
export const art = name => window.cardImages?.[name] || './assets/' + name + '.webp'
export const icon = (name, size=20) => h('svg', {
  width:size, height:size, viewBox:'0 0 24 24', fill:'none', stroke:'currentColor',
  strokeWidth:2, strokeLinecap:'round', strokeLinejoin:'round', 'aria-hidden':true
}, ...glyphs[name].map(([tag, props],key) => h(tag, {...props,key})))

export const ArrowLeft = ({size}) => icon('ArrowLeft', size)
export const Cross = ({size}) => icon('X', size)
export const useLanguage = () => ({t:key=>key === 'topBar.goBack' ? 'Go back' : 'Close'})
export const IconButton = ({size, priority, ...props}) => h('button',{type:'button', className:'icon-button', ...props})
export const button = (className, onClick, label, ...children) => h('button', {
  type:'button', className, onClick, 'aria-label':label
}, ...children)
export const div = (className, ...children) => h('div',{className}, ...children)
export const span = (className, ...children) => h('span',{className}, ...children)
export const img = (name, alt='', className='') => h('img',{src:art(name), alt, className, draggable:false})
export const mark = (variant='current') => span('mark '+variant, img('medium-physical'))
export const circle = name => span('circle',icon(name,16))
export const money = pence => (pence/100).toFixed(2)
export const fee = pence => money(pence)+' GBP'
export const primary = (text, onClick, props={}) => h('button',{type:'button',className:'primary',onClick,...props},text)
export const row = (media,title,subtitle,end,onClick,cls='') => h(onClick?'button':'div',
  {className:'row '+cls, ...(onClick && {type:'button',onClick})}, media,
  span('row-copy',span('row-title',title),subtitle && h('small',null,subtitle)),end)
export const chevron = icon('ChevronRight',16)

