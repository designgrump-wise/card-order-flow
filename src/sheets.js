import { BottomSheet, CardThumbnail } from './base/mobile.js'
import { h, art, div, span, row, icon, circle, primary, button, fee, chevron } from './ui.js'
import { SourceIcon, Field, Limit } from './order.js'
import { accounts, shipping, validLimit } from './model.js'

const titles={
  address:'Delivery address', name:'Name on your card', shipping:'Delivery method',
  source:'Spending from',replace:'Which card are you replacing?',limits:'Card limits',
  details:'Card details',pin:'View PIN',activate:'Activate your card',profile:'Prototype settings',
  account:'Everyday account',transactions:'Transactions',people:'Recipients',payments:'Payments',
  insights:'Insights',travel:'Travel hub',wallet:'Wallet',earn:'Earn £75'
}
function DetailsForm({draft,save,name}) {
  const [values,set]=React.useState(draft)
  const fields=name==='name'?[['name','Full name']]:
    [['street','Address'],['town','Town or city'],['postcode','Postcode']]
  const trimmed=Object.fromEntries(fields.map(([k])=>[k,values[k].trim()]))
  return h('form',{onSubmit:e=>{e.preventDefault();save(trimmed)}},
    ...fields.map(([key,label])=>h(Field,{key,label,value:values[key],required:true,maxLength:key==='street'?64:32,
      onChange:v=>set({...values,[key]:v})})),
    primary('Save',undefined,{type:'submit',disabled:Object.values(trimmed).some(v=>!v)}))
}
function Limits({card,dispatch}) {
  const [amount,set]=React.useState(String(card.limit||''))
  const change=limit=>dispatch({type:'updateCard',values:{limit}})
  return div('limits',h('p',null,(card.label || (card.physical?'Physical card':'Digital card'))+' •••• '+card.id),
    h(Limit,{amount,change:set}),primary('Save',()=>change(Number(amount)),{disabled:!validLimit(amount)}),
    card.limit && button('secondary',()=>change(null),null,'Remove limit'))
}
function Content({state,dispatch}) {
  const {sheet,draft,cards,index}=state
  const card=cards[index]
  const save=values=>dispatch({type:'edit',values,done:true})
  switch(sheet) {
    case 'name': case 'address': return h(DetailsForm,{name:sheet,save,draft})
    case 'shipping': return shipping.map(({name,price},i)=>h(React.Fragment,{key:i},
      row(circle('Truck'),name,price?fee(price):'Free',draft.shipping===i?icon('Check'):chevron,()=>save({shipping:i}))))
    case 'source': return accounts.map((name,id)=>h(React.Fragment,{key:id},
      row(h(SourceIcon,{id}),name,null,chevron,()=>save({source:id}))))
    case 'replace': {
      const physical=cards.filter(c=>c.physical)
      if(!physical.length) return div('info',h('p',null,'You don’t have a physical card yet.'),
        primary('Get a physical card',()=>dispatch({type:'start',page:'design'})))
      return physical.map(c=>h(React.Fragment,{key:c.id},
        row(h(CardThumbnail,{image:art(c.source===3?'medium-turquoise':'medium-physical')}),accounts[c.source],null,
          chevron,()=>dispatch({type:'start',page:'design',replace:c.id}),'replace-row')))
    }
    case 'limits': return h(Limits,{card,dispatch})
    case 'details': return div('info',
      row(icon('CreditCard'),card.label || (card.physical?'Physical card':'Digital card'),'•••• '+card.id),
      row(icon('UserRound'),card.name,'Cardholder'),
      row(h(SourceIcon,{id:card.source}),accounts[card.source],'Spending from'),
      row(icon('Gauge'),card.limit?'£'+card.limit+' per month':'No limit set','Card limit'),
      card.delivery && row(icon('Truck'),card.delivery,card.address))
    case 'pin': return div('info',h('p',null,'Demo PIN'),h('h1',null,'2 7 5 0'))
    case 'activate': return div('info',h('p',null,'Have you received your physical card?'),
      primary('Yes, activate card',()=>dispatch({type:'updateCard',values:{active:true}})))
    case 'account': return div('info',h('h1',null,'£8.49'),h('p',null,'Total across 4 currencies'))
    case 'transactions': return div('info',...(cards.length ? [
      row(icon('CreditCard'),'Burger King','10 Jan','13.42 GBP'),row(icon('CreditCard'),'Claude','7 Jan','20.00 GBP')
    ] : [h('p',null,'No transactions yet')]))
    case 'profile': return div('info',primary('First card',()=>dispatch({type:'reset'})),
      button('outline',()=>dispatch({type:'reset',existing:true}),null,'Existing cards'))
    default: return div('info',h('p',null,'This preview covers card ordering. You can try getting a card or replacing one from the Cards tab.'),
      primary('Go to Cards',()=>dispatch({type:'tab',page:'cards'})))
  }
}

export function Sheets({state,dispatch}) {
  const name=state.sheet
  React.useEffect(()=>{
    if(!name) return
    const previously=document.activeElement
    const container=document.querySelector('#app')
    container.inert=true
    const focus=requestAnimationFrame(()=>document.querySelector('[role="dialog"] button')?.focus({preventScroll:true}))
    return ()=>{
      cancelAnimationFrame(focus)
      container.inert=false
      previously?.focus({preventScroll:true})
    }
  },[name])
  return h(BottomSheet,{title:titles[name],open:!!name,className:'order-sheet',
    onClose:()=>dispatch({type:'dismiss'})},name && h(Content,{key:name,state,dispatch}))
}

