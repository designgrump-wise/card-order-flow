export const accounts = ['Current account','Disneyland','Credit card','Joint account','Groceries','Young Explorer account']
export const physical = [
  {name:'Sunrise', art:'yellow', price:400, description:'A golden design for spending at home and away.'},
  {name:'Standard', art:'physical', price:400, description:'Our iconic green card to spend and withdraw money anywhere.'},
  {name:'Ocean', art:'turquoise', price:400, description:'A cool blue design for spending at home and away.'}
]
export const colours = [['Green','green'],['Lilac','pink-blue'],['Gold','yellow'],['Blue','turquoise'],['Coral','fire']]
export const shipping = [
  {name:'Express 48 hours', price:499},
  {name:'Standard 3–5 days', price:0}
]
export const defaultDetails = {
  name:'Duane Dibbley', street:'123 Fake Street', town:'Springfield', postcode:'FO44 SDF'
}
export const total = draft => physical[draft.design].price + shipping[draft.shipping].price
export const freshDraft = (details, source=0, replacing=null) => ({
  ...details, source, replacing, design:1, shipping:0, colour:0, label:'', limited:false, amount:''
})
export const validLimit = amount => /^\d{1,7}(\.\d{1,2})?$/.test(amount) && Number(amount)>0

export function initialState(existing=false) {
  const cards = existing ? [
    {id:'1304', physical:true, art:'physical', source:0, name:defaultDetails.name},
    {id:'7215', physical:true, art:'blue', source:3, name:defaultDetails.name}
  ] : []
  const page = existing ? 'cards' : 'home'
  return {cards, index:0, details:defaultDetails, draft:freshDraft(defaultDetails), page, origin:page,
    stepMotion:'none', sheet:null, menu:false, nextId:4136}
}
export function reducer(s, action) {
  const {draft} = s
  const close = {sheet:null,menu:false}
  const go = (page,stepMotion='push') => ({...s,...close,page,stepMotion})
  switch (action.type) {
    case 'reset': return initialState(action.existing)
    case 'tab': return {...go(action.page,'none'),origin:action.page}
    case 'menu': return {...s,...close,menu:!s.menu}
    case 'sheet': return {...s,...close,sheet:action.name}
    case 'dismiss': return {...s,...close}
    case 'focus': return {...s,...close,index:action.index}
    case 'start': {
      const old = s.cards.find(c=>c.id===action.replace && c.physical)
      return {...go(action.page), origin:s.page, draft:freshDraft(s.details, old?.source ?? 0, old?.id ?? null)}
    }
    case 'step': return go(action.page,action.motion)
    case 'back':
      if (s.sheet || s.menu) return {...s,...close}
      if (s.page==='success') return go('home','none')
      if (s.page==='review') return go('delivery','pop')
      if (s.page==='delivery') return go('design','pop')
      if (s.page==='digital' && draft.fromPhysical) return go('design','pop')
      return go(s.origin,'pop')
    case 'skip': return {...go('digital'),draft:{...draft,fromPhysical:true}}
    case 'edit': {
      const updated = {...draft,...action.values}
      if (draft.replacing) updated.source=draft.source
      return {...s, ...(action.done && close), draft:updated}
    }
    case 'finish': {
      const isPhysical = s.page==='review'
      if (!isPhysical && (s.page!=='digital' || (draft.limited && !validLimit(draft.amount)))) return s
      const card = {id:String(s.nextId), physical:isPhysical, source:draft.source, name:draft.name,
        art:isPhysical ? physical[draft.design].art : colours[draft.colour][1],
        label:isPhysical ? '' : draft.label.trim(), limit:!isPhysical && draft.limited ? Number(draft.amount) : null,
        delivery:isPhysical ? shipping[draft.shipping].name : null,
        address:isPhysical ? [draft.street,draft.town,draft.postcode].join(', ') : null}
      const {name,street,town,postcode} = draft
      return {...go('success'), origin:'cards', nextId:s.nextId+1, index:0,
        details:isPhysical ? {name,street,town,postcode} : s.details,
        cards:[card,...s.cards.filter(c=>c.id!==draft.replacing)]}
    }
    case 'addToWallet': {
      if (s.page!=='success') return s
      const [ordered, ...others] = s.cards
      return {...go('cards','none'),cards:[{...ordered,inWallet:true},...others]}
    }
    case 'updateCard': return {...s,...close,cards:s.cards.map((c,i)=>i===s.index?{...c,...action.values}:c)}
    default: return s
  }
}


// Large Mobile artwork. CardThumbnail resolves the corresponding medium asset.
export function cardImage(art) {
  if (art === 'physical') return '/wise-card-physical.png'
  if (art === 'yellow') return '/wise-card-biz-digital-yellow.png'
  return '/wise-card-personal-digital-' + art + '.png'
}

export function accountCards(cards) {
  return cards.map(card => ({
    type: card.physical ? 'physical' : 'digital',
    lastFour: card.id,
    image: cardImage(card.art),
    accountNameKey: card.source === 0 ? 'home.currentAccount' : accounts[card.source],
    accountSubPageType: ['account', 'disneyland', 'credit', 'joint-account', 'shared-spending-account', 'young-explorer-account'][card.source],
    needsActivation: card.physical && !card.active,
  }))
}

export function orderEntry(state, initialStep) {
  const request = state.page === 'digital' || state.page === 'design'
  if (!initialStep && request) return state
  return reducer(state, { type: 'start', page: initialStep === 'card-type-digital' ? 'digital' : 'design' })
}
