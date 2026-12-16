import { StepStack, installPressCancel } from './base/mobile.js'
import { initialState, reducer } from './model.js'
import { h, icon, button, div, span, art } from './ui.js'
import { Order } from './order.js'
import { Tabs } from './tabs.js'
import { Sheets } from './sheets.js'

const params=new URLSearchParams(location.search)
const initialExisting=params.get('profile')==='existing'
function StatusBar() {
  return h('div',{className:'status','aria-hidden':true},'9:41',span('signal',
    span('bars',h('i'),h('i'),h('i'),h('i')),icon('Wifi',17),span('battery')))
}

function App() {
  const [state,dispatch]=React.useReducer(reducer,initialExisting,initialState)
  const {page,sheet,notice,stepMotion,menu}=state
  const tab=['home','cards'].includes(page)
  const props={state,dispatch,sheet:name=>dispatch({type:'sheet',name})}
  const reset=existing=>dispatch({type:'reset',existing})
  React.useEffect(()=>{
    if(!notice) return
    const timer=setTimeout(()=>dispatch({type:'dismiss'}),3000)
    return ()=>clearTimeout(timer)
  },[notice])
  React.useEffect(()=>{
    const onKey=e=>{
      if (e.key==='Escape' && !sheet && (!tab||menu)) dispatch({type:'back'})
    }
    document.addEventListener('keydown',onKey)
    return ()=>document.removeEventListener('keydown',onKey)
  },[sheet,tab,menu])
  React.useEffect(()=>{
    const el=document.querySelector('.step-stack__layer:not(.step-stack__layer--leaving) main')
    if(el){el.tabIndex=-1;el.focus({preventScroll:true})}
  },[page])
  const start=React.useRef(null)
  const swipeBack={
    onTouchStart:e=>{start.current=e.touches[0].clientX<26 && !e.target.closest('.fan,.deck,input,button') ? e.touches[0]:null},
    onTouchEnd:e=>{
      const end=e.changedTouches[0]
      if(!tab && !sheet && start.current && end.clientX-start.current.clientX>80 &&
        Math.abs(end.clientY-start.current.clientY)<45) dispatch({type:'back'})
      start.current=null
    }
  }
  return h(React.Fragment,null,h(StatusBar),
    h('div',{className:'screens',...swipeBack},
      h(StepStack,{stepKey:page,motion:stepMotion},h(tab?Tabs:Order,props))),
    h(Sheets,props),notice && h('div',{role:'status',className:'notice'},icon('CircleCheck'),notice),
    ReactDOM.createPortal(h(React.Fragment,null,
      div('scenario-switch',
        button(!state.cards.length?'active':'',()=>reset(false),'Restart first card','First card'),
        button(state.cards.length?'active':'',()=>reset(true),'Restart with existing cards','Existing cards')),
      button('restart',()=>reset(initialExisting),'Restart prototype',icon('RotateCcw',18))),
      document.getElementById('tools')))
}

function fit() {
  const scale=innerWidth<=520 ? 1 : Math.min(1,(innerHeight-48)/852,(innerWidth-48)/393)
  document.documentElement.style.setProperty('--scale',scale)
}
fit()
window.addEventListener('resize',fit)
document.documentElement.style.setProperty('--sky','url('+art('blue')+')')
document.documentElement.style.setProperty('--nudge','url('+art('green')+')')
installPressCancel()
ReactDOM.createRoot(document.getElementById('app')).render(h(App))

