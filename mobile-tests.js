{
 const cols=[0,1,2,3,4,...Array(8).fill(-1)];assert.equal(mobile.convert([['Dal','150','5','24','3']],cols)[0].v[6],null);assert.throws(()=>mobile.convert([['Rice','10','2','4','5']],[0,1,1,2,3]));
 db=defaults();initGym(db);go('Today')
 assert.equal(mobile.classify('What should I eat?'),'food')
 assert.equal(mobile.classify('How much protein did I eat today?'),'protein')
 assert.equal(mobile.classify('I am sore and tired'),'recovery')
 assert.equal(mobile.classify('What workout today?'),'train')
 assert.equal(mobile.classify('my shoulder hurts and I have chest pain'),'safety')
 assert.equal(mobile.classify('unrecognized message'),'unknown')
 click('mobile:chat');$('askStride').value='<img src=x> How much water?';click('mobile:send')
 assert.ok(modal.innerHTML.includes('&lt;img'));assert.ok(!modal.innerHTML.includes('<img src=x>'))
 assert.equal(mobile.answer('yesterday').date,moveDay(today,-1))
 assert.ok(mobile.answer('Food under ₹0').text.includes('No matching'))
 db.f.diet='Vegan';db.f.exclude=['peanuts'];db.f.budget=500
 assert.ok(mobile.rank().every(id=>!Object.keys(recipes[id][2]).some(k=>['milk','curd','paneer','eggs','peanuts'].includes(k))))
 click('mobile:health');globalThis.StrideAndroid={readHealth(){mobile.receive('health',{steps:1234,sleep:27000000,minutes:22})}}
 click('mobile:read');assert.ok($('healthResult').innerHTML.includes('7.5 h'));click('mobile:copy:7.5');assert.equal($('slHours').value,'7.5')
 assert.equal(db.pulse?.days[today],undefined)
 delete globalThis.StrideAndroid
 console.log('Passed offline coach, food filters, safe rendering, follow-up, native reading fixtures and sleep review')
}
