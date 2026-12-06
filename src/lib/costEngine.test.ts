import {describe,expect,it} from 'vitest'
import {calculateTripCost,normalizeDestination,normalizeOrigin,getSupportedOrigins} from './costEngine'
const calc=(o:Partial<Parameters<typeof calculateTripCost>[0]>={})=>calculateTripCost({origin:'Kolkata',destination:'Digha',days:3,adults:2,travelMode:'public-to-hub',...o})
describe('city validation',()=>{
 it('supports Kolkata aliases',()=>{expect(normalizeOrigin('Calcutta')).toBe('kolkata');expect(getSupportedOrigins()).toEqual(['Kolkata']);expect(normalizeDestination('Gangtok / Sikkim')).toBe('gangtok')})
 it('returns unsupported-origin error separately',()=>{expect(calc({origin:'Delhi'})).toMatchObject({error:'origin-not-supported',supportedOrigins:['Kolkata']})})
 it('returns destination-not-found separately',()=>{expect(calc({destination:'Moon'})).toMatchObject({error:'destination-not-found'})})
 it('rejects invalid duration and travellers',()=>{expect(calc({days:0})).toBeNull();expect(calc({adults:0})).toBeNull()})
})
describe('exclusive travel modes',()=>{
 it('whole-route car charges route distance and toll, no per-person intercity fare',()=>{const r=calc({travelMode:'car-from-origin'})!;if('error'in r)throw Error(r.error);expect(r.routeKmRoundTrip).toBe(370);expect(r.totalKm).toBe(505);expect(r.lines.find(x=>x.key==='intercity')!.amount).toEqual({low:0,high:0});expect(r.lines.find(x=>x.key==='tollParking')!.amount.low).toBe(550)})
 it('public transfer charges round-trip fares and local car only, no route toll/km',()=>{const r=calc({travelMode:'public-to-hub'})!;if('error'in r)throw Error(r.error);expect(r.routeKmRoundTrip).toBe(0);expect(r.totalKm).toBe(135);expect(r.lines.find(x=>x.key==='intercity')!.amount).toEqual({low:1000,high:2800});expect(r.lines.find(x=>x.key==='tollParking')!.amount.low).toBe(300)})
 it('blocks full-route car hire when route is not road applicable',()=>{expect(calc({destination:'Andaman',travelMode:'car-from-origin'})).toMatchObject({error:'travel-mode-unavailable'})})
 it('calculates extra kilometres using local distance only in public mode',()=>{const r=calc({travelMode:'public-to-hub',days:2,vehicle:'sedan'})!;if('error'in r)throw Error(r.error);expect(r.totalKm).toBe(90);expect(r.extraKm).toBe(0)})
})
describe('rooms and child food share',()=>{
 it('counts all travellers for two people per room',()=>{const r=calc({adults:2,children:1,seniors:1,youngChildren:1})!;if('error'in r)throw Error(r.error);expect(r.travellers).toBe(4);expect(r.rooms).toBe(2);expect(r.lines.find(x=>x.key==='food')!.amount.low).toBe(3.5*3*300)})
 it('young child reduces food only, not rooms or hotel cost',()=>{const a=calc({adults:1,children:2,youngChildren:1})!,b=calc({adults:1,children:2,youngChildren:0})!;if('error'in a||'error'in b)throw Error('estimate expected');expect(a.rooms).toBe(2);expect(b.rooms).toBe(2);expect(a.lines.find(x=>x.key==='food')!.amount.low).toBeLessThan(b.lines.find(x=>x.key==='food')!.amount.low);expect(a.lines.find(x=>x.key==='hotel')!.amount).toEqual(b.lines.find(x=>x.key==='hotel')!.amount)})
 it('has optional extra bed disabled by default',()=>{const r=calc({children:1,youngChildren:1})!;if('error'in r)throw Error(r.error);expect(r.lines.find(x=>x.key==='extraBed')!.amount).toEqual({low:0,high:0})})
})
describe('route feasibility',()=>{
 it('warns above 500 round-trip route km per day and flags insufficient days',()=>{const r=calc({destination:'Darjeeling',travelMode:'car-from-origin',days:2})!;if('error'in r)throw Error(r.error);expect(r.averageRouteKmPerDay).toBe(620);expect(r.feasibilityWarning).toBe(true);expect(r.daysTooFewForRoute).toBe(true)})
 it('does not issue route-driving warning for public transfer mode',()=>{const r=calc({destination:'Darjeeling',travelMode:'public-to-hub',days:2})!;if('error'in r)throw Error(r.error);expect(r.feasibilityWarning).toBe(false);expect(r.daysTooFewForRoute).toBe(false)})
})
describe('season and placeholder values',()=>{
 it('adjusts only car and hotel lines and keeps all outputs PLACEHOLDER',()=>{const a=calc({travelMode:'car-from-origin',season:'normal'})!,b=calc({travelMode:'car-from-origin',season:'puja'})!;if('error'in a||'error'in b)throw Error('estimate expected');for(const k of ['intercity','food','activities','permits','tollParking'])expect(b.lines.find(x=>x.key===k)!.amount).toEqual(a.lines.find(x=>x.key===k)!.amount);expect(b.lines.find(x=>x.key==='hotel')!.amount.low).toBeGreaterThan(a.lines.find(x=>x.key==='hotel')!.amount.low);expect(b.rateStatus).toBe('PLACEHOLDER')})
})
