import { FlowHeader, GlassLabelPill, FooterBar, CardThumbnail } from './base/mobile.js'
import { h, art, img, div, span, icon, mark, circle, row, primary, button, money, fee } from './ui.js'
import { accounts, colours, shipping, physical, total, validLimit } from './model.js'

export function Swipe({children,className,move,label}) {
  const start=React.useRef(null)
  const dragged=React.useRef(false)
  return h('div',{className, role:'region','aria-label':label,
    onPointerDown:e=>{dragged.current=false;start.current=[e.clientX,e.clientY]},
    onClickCapture:e=>{if(dragged.current && e.detail){e.preventDefault();e.stopPropagation();dragged.current=false}},
    onPointerCancel:()=>{start.current=null},
    onPointerUp:e=>{
      if(!start.current) return
      const x=e.clientX-start.current[0],y=e.clientY-start.current[1]
      start.current=null
      if(Math.abs(x)>32 && Math.abs(x)>Math.abs(y)){dragged.current=true;move(x>0?-1:1)}
    },
    onKeyDown:e=>{
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault()
        move(e.key==='ArrowRight'?1:-1)
      }
    }
  },children)
}

export function SourceIcon({id}) {
  const glyph = {1:'PiggyBank',4:'ShoppingBasket',5:'Backpack'}[id]
  return glyph ? span('source-icon source-'+id,icon(glyph,16), id!==5 && mark(id===4?'joint':'current')) :
    mark(id===3?'joint':'current')
}
function Source({id,open}) {
  return button('source',open,'Spending from '+accounts[id],h(SourceIcon,{id}),span('',accounts[id]),icon('ChevronDown',20))
}
function Design({draft,edit}) {
  const {design}=draft, selected=physical[design]
  const move=delta=>edit({design:(design+delta+physical.length)%physical.length})
  return h(React.Fragment,null,
    h(Swipe,{className:'fan',label:'Physical card designs',move},
      ...[-1,0,1].map(offset=>{
        const item=physical[(design+offset+3)%3]
        return h('button',{className:'fan-card '+['prev','chosen','next'][offset+1],key:item.name,type:'button',
          onClick:()=>offset && move(offset),'aria-label':item.name,'aria-pressed':offset===0},img(item.art))
      })),
    div('dots',...physical.map((card,i)=>h('button',{type:'button',key:i,'aria-label':'Select '+card.name,
      'aria-pressed':design===i,onClick:()=>edit({design:i})}))),
    h('div',{className:'description','aria-live':'polite'},h('h2',null,selected.name),
      h('p',null,selected.description),span('price',fee(selected.price))))
}

export function Field({label,value,onChange,...props}) {
  return h('label',{className:'field'},label,h('input',{value,onChange:e=>onChange(e.target.value),...props}))
}
export function Limit({amount,change}) {
  return h(Field,{label:'Monthly limit in GBP',value:amount,inputMode:'decimal',placeholder:'0.00',
    maxLength:10,required:true,onChange:v=>change(v.replace(',','.'))})
}
function Digital({draft,edit}) {
  const {colour,label,limited,amount}=draft
  return h(React.Fragment,null,
    div('digital-art',img(colours[colour][1],colours[colour][0]+' digital card')),
    div('palette', ...colours.map(([name,file],i)=>h('button',{key:file,type:'button',
      'aria-label':name,'aria-pressed':colour===i,onClick:()=>edit({colour:i})},
      img(file),i===colour && span('tick',icon('Check',12))))),
    div('panel digital-panel',h(Field,{label:'Card name',value:label,maxLength:28,onChange:v=>edit({label:v})}),
      h('button',{type:'button',role:'switch','aria-checked':limited,'aria-label':'Card limit',className:'row switch-row',
        onClick:()=>edit({limited:!limited})},
        circle('Snowflake'),span('row-copy','Card limit',h('small',null,'Set a spend limit')),span('switch')),
      limited && h(Limit,{amount,change:v=>edit({amount:v})}),
      limited && amount && !validLimit(amount) && h('small',{role:'alert'},'Enter a positive amount with up to 2 decimal places.')))
}
function Delivery({draft,sheet,review}) {
  const delivery=shipping[draft.shipping], design=physical[draft.design]
  const edit=name=>review?null:()=>sheet(name)
  const pencil=review?null:icon('Pencil',16)
  const person=row(circle('UserRound'),draft.name,'This will be the name on your card',pencil,edit('name'))
  const address=row(circle('House'),[draft.street,draft.town,draft.postcode].join('\n'),
    'This is where we’ll send your card',pencil,edit('address'))
  const method=row(circle('Truck'),delivery.name,null,
    span('end',fee(delivery.price),pencil),edit('shipping'))
  if(review) return h(React.Fragment,null,h('h1',null,'Review'),
    div('review-box',row(h(CardThumbnail,{image:art(design.art==='physical'?'medium-physical':design.art)}),
      design.name,'Physical card',fee(design.price),null,'summary'),person,address,method))
  return h(React.Fragment,null,h('h1',null,'Where shall we send your card?'),
    div('panel',h('p',null,'Your details'),person,address),
    div('panel',h('p',null,'Delivery method'),method))
}
export function Order({state,dispatch,sheet}) {
  const {page,draft}=state, review=page==='review', digital=page==='digital', design=page==='design'
  const edit=values=>dispatch({type:'edit',values})
  const back=()=>dispatch({type:'back'})
  const step=(page,motion)=>dispatch({type:'step',page,motion})
  const finish=()=>dispatch({type:'finish'})
  const option = physical[draft.design]
  const trailing=review ? h(GlassLabelPill,{className:'edit',label:'Edit card',onClick:()=>step('design','pop')}) :
    (digital || (design && !draft.replacing)) && h(Source,{id:draft.source,open:()=>sheet('source')})
  return div('flow '+page,
    h(FlowHeader,{hideLeading:review,onBack:back,onClose:back,trailing}),
    h('main',{className:'content','aria-label':design?'Choose a design':digital?'Set up your card':review?'Review':'Name and delivery'},
      design ? h(Design,{draft,edit}) : digital ? h(Digital,{draft,edit}) : h(Delivery,{draft,sheet,review})),
    h(FooterBar,null,
      review ? primary('Pay £'+money(total(draft))+' and order card',finish) :
      design ? primary('Choose '+option.name.toLowerCase(),()=>step('delivery')) :
      primary('Continue', digital?finish:()=>step('review'),{disabled:digital && draft.limited && !validLimit(draft.amount)}),
      design && !draft.replacing && button('secondary',()=>dispatch({type:'skip'}),null,'I don’t want a physical card')))
}

