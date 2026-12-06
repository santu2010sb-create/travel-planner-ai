import rateData from '../data/rates.json'
export type Range={low:number;high:number}
export type VehicleKey=keyof typeof rateData.vehicles
export type HotelCategory='budget'|'standard'|'premium'
export type SeasonKey=keyof typeof rateData.seasonMultipliers
export type TravelMode='car-from-origin'|'public-to-hub'
export type CostInput={origin:string;destination:string;days:number;adults:number;children?:number;youngChildren?:number;seniors?:number;travelMode:TravelMode;vehicle?:VehicleKey;hotelCategory?:HotelCategory;season?:SeasonKey;budget?:number}
export type CostLine={key:string;amount:Range;seasonAdjusted:boolean}
export type CostEstimate={origin:string;destination:string;travelMode:TravelMode;adults:number;children:number;seniors:number;travellers:number;rooms:number;nights:number;vehicle:string;totalKm:number;routeKmRoundTrip:number;localSightseeingKm:number;extraKm:number;averageRouteKmPerDay:number;minimumRouteDays:number;feasibilityWarning:boolean;daysTooFewForRoute:boolean;lines:CostLine[];subtotal:Range;buffer:Range;total:Range;perPerson:Range;perDay:Range;budgetStatus:'within'|'tight'|'over'|'not-provided';rateStatus:'PLACEHOLDER';lastUpdated:string}
export type CostError={error:'origin-not-supported'|'destination-not-found'|'travel-mode-unavailable';supportedOrigins:string[]}
const meta=rateData._meta
const round=(v:number)=>Math.round(v)
const mul=(r:Range,n:number):Range=>({low:round(r.low*n),high:round(r.high*n)})
const add=(a:Range,b:Range):Range=>({low:a.low+b.low,high:a.high+b.high})
const sum=(xs:Range[])=>xs.reduce(add,{low:0,high:0})
export function normalizeDestination(v:string):string|undefined{const k=v.trim().toLowerCase().replace(/[^a-z]/g,'');const a:Record<string,string>={sikkim:'gangtok',gangtoksikkim:'gangtok',andamanislands:'andaman',sundarban:'sundarbans'};const n=a[k]??k;return Object.prototype.hasOwnProperty.call(rateData.destinations,n)?n:undefined}
export function getSupportedOrigins():string[]{return Array.from(new Set(Object.keys(rateData.destinations).flatMap(k=>Object.keys(rateData.destinations[k as keyof typeof rateData.destinations].routes)))).map(k=>k==='kolkata'?'Kolkata':k)}
export function normalizeOrigin(v:string):string|undefined{const k=v.trim().toLowerCase().replace(/[^a-z]/g,'');return k==='calcutta'&&getSupportedOrigins().includes('Kolkata')?'kolkata':getSupportedOrigins().some(x=>x.toLowerCase()===k)?k:undefined}
export function calculateTripCost(input:CostInput):CostEstimate|CostError|null{
 const origin=normalizeOrigin(input.origin);if(!origin)return{error:'origin-not-supported',supportedOrigins:getSupportedOrigins()}
 const dest=normalizeDestination(input.destination);if(!dest)return{error:'destination-not-found',supportedOrigins:getSupportedOrigins()}
 const adults=Math.max(0,Math.floor(input.adults)),children=Math.max(0,Math.floor(input.children??0)),seniors=Math.max(0,Math.floor(input.seniors??0)),travellers=adults+children+seniors
 if(!Number.isFinite(input.days)||input.days<1||travellers<1)return null
 const days=Math.floor(input.days),nights=Math.max(0,days-1),d=rateData.destinations[dest as keyof typeof rateData.destinations],route=d.routes[origin as keyof typeof d.routes]
 if(!route)return{error:'origin-not-supported',supportedOrigins:getSupportedOrigins()}
 if(input.travelMode==='car-from-origin'&&!route.carHireRouteApplicable)return{error:'travel-mode-unavailable',supportedOrigins:getSupportedOrigins()}
 const vehicle=rateData.vehicles[input.vehicle??'innova'],season=rateData.seasonMultipliers[input.season??'normal'],young=Math.min(children,Math.max(0,Math.floor(input.youngChildren??0)))
 const foodUnits=adults+seniors+children-young+young*meta.childPolicy.foodShare,rooms=Math.max(1,Math.ceil(travellers/2))
 const routeKmRoundTrip=input.travelMode==='car-from-origin'?route.distanceKmOneWay*2:0,localSightseeingKm=d.dailyKm*days,totalKm=routeKmRoundTrip+localSightseeingKm
 const included=vehicle.includedKmPerDay*days,extraKm=Math.max(0,totalKm-included),localExtra=Math.max(0,localSightseeingKm-included)
 const car=input.travelMode==='car-from-origin'?sum([mul(vehicle.dayRate,days),mul(vehicle.driverAllowancePerDay,days),mul(vehicle.extraKmRate,extraKm),mul(vehicle.nightHaltPerNight,nights)]):sum([mul(vehicle.dayRate,days),mul(vehicle.driverAllowancePerDay,days),mul(vehicle.extraKmRate,localExtra),mul(vehicle.nightHaltPerNight,nights)])
 const hotel=mul(d.hotelPerRoomNight[input.hotelCategory??'standard'],rooms*nights),food=mul(d.foodPerPersonDay,foodUnits*days)
 const intercity=input.travelMode==='public-to-hub'?mul(route.intercityFarePerPersonOneWay,travellers*2):{low:0,high:0}
 const activities=mul(d.activitiesPerPerson,travellers),permits=mul(d.permitPerPerson,travellers),localToll=mul(d.tollParkingPerDay,days)
 const toll=input.travelMode==='car-from-origin'?add(localToll,route.roundTripToll):localToll
 const bedPolicy=meta.childPolicy.extraBed,extraBed=bedPolicy?.enabled?mul(bedPolicy.perNight,young*nights):{low:0,high:0}
 const lines:CostLine[]=[{key:'intercity',amount:intercity,seasonAdjusted:false},{key:'car',amount:car,seasonAdjusted:true},{key:'hotel',amount:hotel,seasonAdjusted:true},{key:'extraBed',amount:extraBed,seasonAdjusted:false},{key:'food',amount:food,seasonAdjusted:false},{key:'activities',amount:activities,seasonAdjusted:false},{key:'permits',amount:permits,seasonAdjusted:false},{key:'tollParking',amount:toll,seasonAdjusted:false}]
 const adjusted=lines.map(x=>({...x,amount:x.seasonAdjusted?{low:round(x.amount.low*season.low),high:round(x.amount.high*season.high)}:x.amount}))
 const subtotal=sum(adjusted.map(x=>x.amount)),buffer={low:round(subtotal.low*.1),high:round(subtotal.high*.15)},total=add(subtotal,buffer)
 const averageRouteKmPerDay=routeKmRoundTrip/days,minimumRouteDays=Math.ceil(routeKmRoundTrip/500)
 const budgetStatus=input.budget===undefined?'not-provided':total.low>input.budget?'over':total.high>input.budget?'tight':'within'
 return{origin:input.origin,destination:d.label,travelMode:input.travelMode,adults,children,seniors,travellers,rooms,nights,vehicle:vehicle.label,totalKm,routeKmRoundTrip,localSightseeingKm,extraKm,averageRouteKmPerDay,minimumRouteDays,feasibilityWarning:input.travelMode==='car-from-origin'&&averageRouteKmPerDay>500,daysTooFewForRoute:input.travelMode==='car-from-origin'&&days<minimumRouteDays,lines:adjusted,subtotal,buffer,total,perPerson:{low:round(total.low/travellers),high:round(total.high/travellers)},perDay:{low:round(total.low/days),high:round(total.high/days)},budgetStatus,rateStatus:'PLACEHOLDER',lastUpdated:meta.lastUpdated}
}
export const formatINRRange=(r:Range)=>'₹'+new Intl.NumberFormat('en-IN',{maximumFractionDigits:0}).format(r.low)+' – ₹'+new Intl.NumberFormat('en-IN',{maximumFractionDigits:0}).format(r.high)
export const rateMetadata={...meta}
