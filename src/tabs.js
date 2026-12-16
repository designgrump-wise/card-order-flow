import { h, button, img, div, icon, span, mark, row, chevron, primary } from './ui.js'
import { GlassLabelPill, GlassCircle } from './base/mobile.js'
import { Swipe } from './order.js'
import { accounts } from './model.js'

function Nav({state,dispatch,sheet}) {
  return h('nav',{'aria-label':'Main tabs'},...[
    ['home','House','Home'],['cards','CreditCard','Cards'],['people','UsersRound','Recipients'],['payments','ArrowLeftRight','Payments']
  ].map(([id,glyph,name],index)=>h('button',{key:id,'aria-current':state.page===id?'page':null,
    onClick:()=>index<2?dispatch({type:'tab',page:id}):sheet(id)},icon(glyph,21),name)))
}

function Menu({dispatch,sheet}) {
  return h(React.Fragment,null,
    button('menu-dismiss',()=>dispatch({type:'dismiss'}),'Dismiss menu'),
    h('div',{className:'menu',role:'group','aria-label':'Card actions'},
      button('',()=>dispatch({type:'start',page:'digital'}),null,icon('Plus',18),'Get a digital card'),
      button('',()=>sheet('replace'),null,icon('RotateCw',18),'Replace physical card'),
      button('',()=>sheet('limits'),null,icon('Gauge',18),'Card limits')))
}

function Home({state,dispatch,sheet}) {
  const [explore,setExplore]=React.useState(true)
  const {cards,menu}=state
  const empty=cards.length===0
  const order=()=>dispatch({type:'start',page:'design'})
  const toggle=()=>dispatch({type:'menu'})
  const account=button('mca-front',()=>sheet('account'),null,
    span('balance-name',mark(),'Everyday account'),h('strong',null,'£8.49'),
    span('account-buttons',span('chip',span('flags','🇬🇧 🇪🇺'),span('extra','+2'),'4 currencies'),span('chip',icon('Landmark',15),'Details')))
  return h(React.Fragment,null,
    h('header',{className:'flow-header'},div('ios-top-bar__fade'),div('flow-header__bar',
      button('profile',()=>sheet('profile'),'Prototype settings','DD'),div('flow-header__spacer'),
      h(GlassLabelPill,{label:'Earn £75',primary:true,onClick:()=>sheet('earn')}),
      h(GlassCircle,{ariaLabel:'Insights',onClick:()=>sheet('insights')},icon('ChartNoAxesColumn',22)))),
    h('main',{className:'home-scroll'},
      div('mca', empty && button('add-card',order,null,'Add card',icon('PlusCircle',16)),account),
      button('section-title',()=>sheet('transactions'),null,h('h2',null,'Transactions'),span('round',chevron)),
      empty ? div('empty-transactions','No transactions yet') :
        div('transactions',row(span('merchant burger','BK'),'Burger King','10 Jan',span('end','13.42 GBP',chevron)),
          row(span('merchant claude','✳'),'Claude','7 Jan',span('end','20.00 GBP',chevron))),
      !empty && div('panel home-cards',
        div('home-card-head','Cards',button('round',toggle,'Add card',icon('Plus',19))),
        div('mini-list',...cards.map((c,index)=>h(React.Fragment,{key:c.id},button('mini',()=>{
          dispatch({type:'focus',index})
          dispatch({type:'tab',page:'cards'})
        },null,img(c.art==='physical'?'medium-physical':c.art),'•••• '+c.id,h('small',null,c.physical?'Physical':'Digital'))))),
        menu && h(Menu,{sheet,dispatch})),
      explore && h('section',{className:'explore'},h('h2',null,'Explore'),
        div('promo',button('promo-link',empty?order:()=>dispatch({type:'tab',page:'cards'}),null,
          h('strong',null,'See what\nWise can do\nfor you'),img('physical'),span('round',icon('ArrowUpRight',24))),
          button('dismiss-promo',()=>setExplore(false),'Dismiss promotion',icon('X',19)))),
      empty && button('nudge',order,null,'Get your Wise card',icon('ArrowUpRight',22))))
}

function Cards({state,dispatch,sheet}) {
  const {cards,index,menu}=state
  const card=cards[index]
  const order=()=>dispatch({type:'start',page:'design'})
  const toggle=()=>dispatch({type:'menu'})
  const move=n=>dispatch({type:'focus',index:(index+n+cards.length)%cards.length})
  const newCard=cards.length ? toggle : order
  const freeze=()=>dispatch({type:'updateCard',values:{frozen:!card.frozen}})
  const action=(name,glyph,fn)=>button('card-action',fn,null,span('round',icon(glyph,22)),name)
  return h(React.Fragment,null,
    h('header',{className:'flow-header'},div('ios-top-bar__fade'),div('flow-header__bar',
      h(GlassLabelPill,{label:'Travel hub',icon:icon('Plane',16),onClick:()=>sheet('travel')}),
      div('flow-header__spacer'),h(GlassLabelPill,{primary:true,label:'Get new card',onClick:newCard})),
      menu && h(Menu,{sheet,dispatch})),
    card ? h('main',{className:'cards-scroll'},
      h(Swipe,{className:'deck',label:'My cards',move},
        button('peek left',cards.length>1?()=>move(-1):newCard,'Previous card'),
        button('current-card'+(card.frozen?' frozen':''),()=>sheet('details'),'View '+(card.label||'card')+' ending '+card.id,
          img(card.art), img('card-visa-white','','visa'),card.frozen && span('frozen-badge','Frozen')),
        button('peek right',cards.length>1?()=>move(1):newCard,cards.length>1?'Next card':'Add another card',
          img(cards[(index+1)%cards.length].art))),
      div('card-caption',h('b',null,card.label || (card.physical?'Physical card':'Digital card')),span('','•••• '+card.id)),
      div('card-actions',card.physical && action('View PIN','Grip',()=>sheet('pin')),
        action('Card details','CreditCard',()=>sheet('details')),action(card.frozen?'Unfreeze card':'Freeze card','Snowflake',freeze)),
      button('wallet',()=>sheet('wallet'),'Wallet options',icon('Wallet',18),'Add to wallet'),
      card.physical && !card.active && h(React.Fragment,null,
        button('outline',()=>sheet('activate'),null,'Activate your card'),
        div('delivery-banner',img('pink-blue'),div('',
          card.delivery ? 'Delivery · '+card.delivery : 'Estimated delivery: 13 November to 18 November.',
          button('link',()=>sheet('details'),null,'More info')))),
      h('h2',null,'Manage card'),
      row(icon('CreditCard'),accounts[card.source],'Spending from',chevron,()=>sheet('details')),
      row(icon('Gauge'),'Card limits',card.limit?'£'+card.limit+' per month':null,chevron,()=>sheet('limits')),
      card.physical && row(icon('RotateCw'),'Replace physical card',null,chevron,()=>sheet('replace'))) :
      h('main',{className:'empty-cards'},img('physical'),h('h1',null,'Get your Wise card'),primary('Add card',order),
        button('secondary',()=>dispatch({type:'start',page:'digital'}),null,'Get a digital card')))
}

export function Tabs(props) {
  return div('tab '+props.state.page,h(props.state.page==='home'?Home:Cards,props),h(Nav,props))
}

