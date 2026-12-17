import test from 'node:test'
import assert from 'node:assert/strict'
import { initialState, reducer, total, validLimit, physical, shipping } from '../src/model.js'

function session(existing=false) {
  let current=initialState(existing)
  return (type, args={}) => current=reducer(current,{type,...args})
}

test('A first order carries the edited details and delivery price into review',()=>{
  const send=session()
  const standard=send('start',{page:'design'})
  assert.equal(total(standard.draft),899)
  send('edit',{values:{source:4,design:2,name:'Alex Smith',street:'24 Sample Road',shipping:1}})
  send('step',{page:'delivery'})
  const review=send('step',{page:'review'})
  assert.equal(total(review.draft),400)
  send('back')
  assert.equal(send('back').draft.name,'Alex Smith')
  send('step',{page:'review'})
  const done=send('finish')
  assert.equal(done.details.street,'24 Sample Road')
  assert.equal(done.cards[0].art,physical[2].art)
  assert.equal(done.cards[0].source,4)
  assert.equal(done.cards[0].delivery,shipping[1].name)
  assert.equal(send('finish').cards.length,1)
})

test('Choosing digital from the first order preserves the account and skips delivery',()=>{
  const send=session()
  send('start',{page:'design'})
  send('edit',{values:{source:5}})
  send('skip')
  assert.equal(send('back').page,'design')
  send('skip')
  send('edit',{values:{limited:true,label:'  Travel  ',colour:3,amount:'50.25'}})
  const done=send('finish')
  assert.equal(done.cards[0].physical,false)
  assert.equal(done.cards[0].source,5)
  assert.equal(done.cards[0].label,'Travel')
  assert.equal(done.cards[0].limit,50.25)
  assert.equal(done.cards[0].delivery,null)
})

test('Invalid limits cannot create cards and optional limits can be switched off',()=>{
  const send=session(true)
  send('start',{page:'digital'})
  for (const amount of ['','0','-25','0.00','10.005','NaN','20e4']) {
    assert.equal(validLimit(amount),false)
    send('edit',{values:{limited:true,amount}})
    assert.equal(send('finish').page,'digital')
  }
  send('edit',{values:{limited:false}})
  const done=send('finish')
  assert.equal(done.cards.length,3)
  assert.equal(done.cards[0].limit,null)
})

test('Replacing a physical card locks its account and preserves the other cards',()=>{
  const send=session(true)
  const [current,joint]=initialState(true).cards
  send('start',{page:'design',replace:joint.id})
  send('edit',{values:{source:0}})
  assert.equal(send('step',{page:'review'}).draft.source,joint.source)
  const done=send('finish')
  assert.equal(done.cards.length,2)
  assert.deepEqual(done.cards[1],current)
  assert.notEqual(done.cards[0].id,joint.id)
  assert.equal(done.cards[0].source,joint.source)
})

test('Back dismisses the sheet and returns to the originating tab',()=>{
  const send=session(true)
  send('tab',{page:'home'})
  send('start',{page:'digital'})
  send('sheet',{name:'source'})
  assert.equal(send('back').page,'digital')
  assert.equal(send('back').page,'home')
  assert.equal(send('reset').cards.length,0)
})

for (const kind of ['physical', 'replacement', 'digital']) {
  test(`${kind} confirmation keeps the order and only adds the new card to the demo wallet`, () => {
    const send = session(true)
    const digital = kind === 'digital'
    send('start', { page: digital ? 'digital' : 'design', replace: kind === 'replacement' ? '7215' : undefined })
    if (!digital) send('step', { page: 'review' })
    const success = send('finish')
    assert.equal(success.page, 'success')
    assert.equal(success.stepMotion, 'push')
    assert.equal(success.cards[0].physical, !digital)
    assert.equal(!!success.draft.replacing, kind === 'replacement')
    assert.equal(send('finish'), success)

    const home = reducer(success, { type: 'back' })
    assert.equal(home.page, 'home')
    assert.equal(home.cards, success.cards)
    assert.equal(reducer(home, { type: 'addToWallet' }), home)

    const added = send('addToWallet')
    assert.equal(added.page, 'cards')
    assert.deepEqual(added.cards[0], { ...success.cards[0], inWallet: true })
    assert.deepEqual(added.cards.slice(1), success.cards.slice(1))
    assert.equal(send('addToWallet'), added)
    assert.equal(success.cards[0].inWallet, undefined)
  })
}

