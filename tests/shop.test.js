import test from 'node:test';
import assert from 'node:assert/strict';
import { EMPTY, normalize, redeemReward } from '../src/data.js';
import { detectRewardCategory, normalizeReward, parseRewardPrice, rewardCost, saveReward, getRewardList } from '../src/shopRules.js';
test('recognizes Portuguese and English reward categories with accents',()=>{
  for(const [name,category] of [['Café especial','food'],['Jogo na Steam','hobbies'],['Mouse sem fio','electronics'],['Noite de cinema','entertainment'],['Livro novo','education'],['Massagem','wellness'],['New shoes','fashion'],['Viagem de férias','travel'],['Luminária','home'],['Museu','experiences'],['abc','other']])assert.equal(detectRewardCategory(name),category);
});
test('prices accept real currency and exact integer virtual currency',()=>{
  assert.equal(parseRewardPrice('R$ 1.234,56'),1234.56);
  assert.equal(parseRewardPrice('2.50'),2.5);
  assert.equal(rewardCost(parseRewardPrice('0,25')),250);
  assert.equal(rewardCost(parseRewardPrice('123','duks')),123);
  for(const value of ['0','-1','abc','1.23.4','Infinity',''])assert.equal(parseRewardPrice(value),null);
  for(const value of ['0','-1','1.5','1e2',''])assert.equal(parseRewardPrice(value,'duks'),null);
});
test('legacy rewards keep their price, balance, redemption state and acquire a category',()=>{
  const d=normalize({...EMPTY,balance:200,rewards:[{id:'a',name:'Café',price:0.25,redeemed:true},{id:'b',name:'Mouse',price:1.5}]});
  assert.equal(d.balance,200);
  assert.equal(d.rewards[0].category,'food');
  assert.equal(d.rewards[0].price,0.25);
  assert.equal(d.rewards[0].redeemed,true);
  assert.equal(d.rewards[1].category,'electronics');
  assert.equal(normalizeReward({id:'x',name:'Test',price:0}),null);
});
test('reward create, edit and filters preserve exact costs and user category overrides',()=>{
  let d=saveReward(EMPTY,{id:'a',name:'Pizza',price:0.123,priceUnit:'duks'});
  d=saveReward(d,{id:'b',name:'Livro',price:0.2});
  d=saveReward(d,{...d.rewards[1],category:'experiences',desc:'Com amigos'});
  assert.equal(d.rewards.length,2);
  assert.equal(rewardCost(d.rewards[1].price),123);
  assert.equal(d.rewards[1].category,'experiences');
  assert.deepEqual(getRewardList(d.rewards,{query:'AMIGOS'}).map(r=>r.id),['a']);
  assert.deepEqual(getRewardList(d.rewards,{category:'education'}).map(r=>r.id),['b']);
  assert.deepEqual(getRewardList(d.rewards).map(r=>r.id),['a','b']);
  assert.deepEqual(getRewardList(d.rewards,{sort:'desc'}).map(r=>r.id),['b','a']);
});
test('redemption enforces funds, stores price and timestamp and prevents double debit',()=>{
  const d=saveReward({...EMPTY,balance:125},{id:'a',name:'Café',price:0.123,priceUnit:'duks'});
  assert.equal(redeemReward({...d,balance:100},'a',1000).balance,100);
  const r=redeemReward(d,'a',1000);
  assert.equal(r.balance,2);
  assert.equal(r.rewards[0].redeemedCost,123);
  assert.equal(r.rewards[0].redeemedAt,1000);
  assert.equal(r.history[0].amount,-123);
  assert.equal(redeemReward(r,'a',2000),r);
  assert.equal(saveReward(r,{...r.rewards[0],price:5}),r);
  assert.deepEqual(getRewardList(r.rewards,{status:'redeemed'}).map(x=>x.id),['a']);
});
