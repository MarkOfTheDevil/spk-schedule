'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const core=require('./linnea/linnea-core.js');
const teacher='Иванов А.С.';
const slot=(patch={})=>({number:2,start:'10:25',end:'12:00',...patch});
function group(name,variant={},options={}){
 const source=options.source||'spk';
 return {id:source==='crk'?'crk:'+name:name,name,source,weeks:{even:{1:[slot({
  variants:[{subject:'Базы данных',teacher,room:'307/2',subgroup:0,...variant}],...options.slot
 })]},odd:{1:[]}}};
}
function read(...groups){
 const data={groups},idx=core.index(data);
 const target=idx.entities.find(e=>e.kind==='teacher'&&e.label===teacher);
 return {data,idx,rows:core.flatten(data,target,'even',1)};
}
test('one known room and matching lesson produce one pair across groups',()=>{
 const {data,idx,rows}=read(group('Д193/1'),group('Д205',{}, {slot:{number:3}}),group('Д211'));
 assert.equal(rows.length,1);
 assert.equal(rows[0].combined,true);
 assert.deepEqual(core.groupLabels(rows[0].groups),['Д193/1','Д205','Д211']);
 assert.equal(rows[0].origins.length,3);
 assert.equal(core.countPairs(rows),1);
 const student=core.flatten(data,idx.byName.get('Д205'),'even',1);
 assert.equal(student.length,1);
 assert.deepEqual(core.groupLabels(student[0].groups),['Д205']);
 assert.ok(!student[0].combined);
});
test('one explicit CRK cell confirms the lesson even without subject and room',()=>{
 const common={sharedBlock:'crk:even:5:7',subject:'Занятие в ЦРК',room:''},opts={source:'crk'};
 const {rows}=read(group('Д193/1',common,opts),group('Д205',common,opts));
 assert.equal(rows.length,1);
 assert.equal(rows[0].combined,true);
 assert.deepEqual(core.groupLabels(rows[0].groups),['Д193/1','Д205']);
 assert.equal(rows[0].origins.length,2);
});
test('same explicit SPK block can fill a missing room but cannot hide conflicting rooms',()=>{
 const sharedBlock='spk:15:9';
 const a=group('Д193/1',{sharedBlock});
 const missing=read(a,group('Д205',{sharedBlock,room:''})).rows;
 assert.equal(missing.length,1);
 assert.equal(missing[0].room,'307/2');
 const conflict=read(a,group('Д205',{sharedBlock,room:'308/2'})).rows;
 assert.equal(conflict.length,2);
 assert.equal(core.teacherCards(conflict)[0].records.length,2);
});
test('unverified records share the time label and keep their original group data',()=>{
 const {rows}=read(group('Д193/1'),group('Д205',{room:'ЦРК',subject:'Занятие в ЦРК'},{source:'crk'}));
 assert.equal(rows.length,2);
 const cards=core.teacherCards(rows);
 assert.equal(cards.length,1);
 assert.equal(cards[0].combined,false);
 assert.deepEqual(cards[0].records,rows);
 assert.equal(core.countPairs(rows),1);
 assert.ok(rows.every(r=>!r.records));
});
test('a confirmed pair can sit beside a conflicting entry without merging it',()=>{
 const {rows}=read(group('Д193/1'),group('Д205'),group('Д211',{room:'307/1'}));
 assert.equal(rows.length,2);
 const [card]=core.teacherCards(rows);
 assert.equal(card.records.length,2);
 assert.equal(card.records.filter(l=>l.combined).length,1);
 assert.equal(core.groupLabels(card.records.find(l=>l.combined).groups).length,2);
});
test('different periods or teachers retain their own cards',()=>{
 const {rows}=read(group('Д193/1'),group('Д205',{}, {slot:{start:'10:30'}}));
 assert.equal(core.teacherCards(rows).length,2);
 const other={...rows[0],teacher:'Петрова М.В.',groups:[{id:'src:Д222',name:'Д222'}]};
 assert.equal(core.teacherCards([rows[0],other]).length,2);
});
