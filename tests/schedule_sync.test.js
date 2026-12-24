'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const sync=require('../pages/linnea/schedule-sync.js');
const zipHeader=()=>{const bytes=new Uint8Array(22);bytes.set([80,75,3,4]);return bytes;};

test('extracts SPK and CRK workbooks from nested archive paths',()=>{
 const bytes=name=>new Uint8Array([name.length,80,75]);
 global.fflate={unzipSync(_archive,{filter}){for(const name of ['SPK/Расписание СПК.xlsx','CRK/Расписание ЦРК.xlsx','readme.txt'])filter({name,originalSize:12});return {'SPK/Расписание СПК.xlsx':bytes('spk'),'CRK/Расписание ЦРК.xlsx':bytes('crk')};}};
 try{
  const files=sync.extractWorkbooks(zipHeader());
  assert.deepEqual([...files.spk],[3,80,75]);
  assert.deepEqual([...files.crk],[3,80,75]);
 }finally{delete global.fflate;}
});

test('recognizes the workbook names shown in the shared archive',()=>{
 global.fflate={unzipSync(_archive,{filter}){for(const name of ['Расписание/Расписание ЦРК.xlsx','Расписание/основное расписание.xlsx','Расписание/Расписание экскурсия-обучение-1.pdf'])filter({name,originalSize:1024});return {'Расписание/Расписание ЦРК.xlsx':new Uint8Array([3]),'Расписание/основное расписание.xlsx':new Uint8Array([4])};}};
 try{
  const files=sync.extractWorkbooks(zipHeader());
  assert.equal(files.crk[0],3);
  assert.equal(files.spk[0],4);
 }finally{delete global.fflate;}
});

test('refresh downloads one ZIP and passes its XLSX files to existing parsers',async()=>{
 const archive=zipHeader(),parsed=[];
 global.fflate={unzipSync(_archive,{filter}){for(const name of ['rasp.xlsx','rasp_crk.xlsx'])filter({name,originalSize:4});return {'rasp.xlsx':new Uint8Array([1]),'rasp_crk.xlsx':new Uint8Array([2])};}};
 const client=sync.create({
  fetch:async(url,options)=>{assert.equal(url,sync.ARCHIVE_URL);assert.equal(options.mode,'cors');assert.equal(options.credentials,'omit');return new Response(archive,{headers:{'Content-Type':'application/zip'}});},
  getData:()=>({schema:1,groups:[]}),
  parse:(id,bytes)=>{parsed.push([id,bytes[0]]);return {schema:1,groups:[],fetchedAt:1};},
  validate:()=>true,save:async()=>{},apply:()=>{},status:()=>{}
 });
 try{
  const result=await client.check({force:true});
  assert.equal(result.ok,true);
  assert.deepEqual(parsed,[['spk',1],['crk',2]]);
 }finally{delete global.fflate;}
});

test('imports a locally selected ZIP without making a network request',async()=>{
 global.fflate={unzipSync(_archive,{filter}){for(const name of ['Расписание ЦРК.xlsx','основное расписание.xlsx'])filter({name,originalSize:4});return {'Расписание ЦРК.xlsx':new Uint8Array([3]),'основное расписание.xlsx':new Uint8Array([4])};}};
 const parsed=[],file={size:22,arrayBuffer:async()=>zipHeader().buffer};
 const client=sync.create({
  fetch:async()=>{throw Error('Network should not be used for a local import');},
  getData:()=>({schema:1,groups:[]}),
  parse:(id,bytes)=>{parsed.push([id,bytes[0]]);return {schema:1,groups:[],fetchedAt:1};},
  validate:()=>true,save:async()=>{},apply:()=>{},status:()=>{}
 });
 try{
  const result=await client.importArchive(file);
  assert.equal(result.ok,true);
  assert.deepEqual(parsed,[['spk',4],['crk',3]]);
 }finally{delete global.fflate;}
});

test('rejects ambiguous unlabelled workbooks',()=>{
 global.fflate={unzipSync(_archive,{filter}){for(const name of ['one.xlsx','two.xlsx'])filter({name,originalSize:2});return {'one.xlsx':new Uint8Array([1]),'two.xlsx':new Uint8Array([2])};}};
 try{assert.throws(()=>sync.extractWorkbooks(zipHeader()),/Не удалось определить таблицы/);}
 finally{delete global.fflate;}
});
