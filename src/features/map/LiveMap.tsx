import { useEffect, useRef } from 'react';
import type { Map as MlMap } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import type { LngLat, RouteResult } from '../../services/providers';
export type LiveRoute = { id: string; name: string; destination: LngLat; result: RouteResult; color: string; mode:string };
type Props = { routes: LiveRoute[]; origin: LngLat|null; dark: boolean; selected: string; onSelect: (id: string)=>void; onSelectOverlaps?: (ids:string[])=>void; onMapReady?:(map:MlMap|null)=>void };
export default function LiveMap({ routes, origin, dark, selected, onSelect, onSelectOverlaps, onMapReady }: Props) {
 const ref=useRef<HTMLDivElement>(null); const map=useRef<MlMap|null>(null); const mapReadyCallback=useRef(onMapReady);mapReadyCallback.current=onMapReady;
 const callback=useRef(onSelect); callback.current=onSelect; const overlapCallback=useRef(onSelectOverlaps); overlapCallback.current=onSelectOverlaps;
 const selectedRef=useRef(selected); selectedRef.current=selected; const originRef=useRef(origin); originRef.current=origin; const routesRef=useRef(routes); routesRef.current=routes;
 const style=dark?import.meta.env.VITE_MAP_STYLE_DARK_URL:import.meta.env.VITE_MAP_STYLE_LIGHT_URL;
 useEffect(()=>{
  if(!ref.current||!style)return;
  let disposed=false;let instance:MlMap|null=null;
  void import('maplibre-gl').then(({default:maplibregl})=>{
   if(disposed||!ref.current)return;
   const m=new maplibregl.Map({container:ref.current,style,center:originRef.current??[2.3522,48.8566],zoom:12,attributionControl:{compact:true}});instance=m;map.current=m;mapReadyCallback.current?.(m);
   m.addControl(new maplibregl.NavigationControl({showCompass:false}),'top-right');
   m.on('load',()=>{
    m.addSource('locasimple-routes',{type:'geojson',data:{type:'FeatureCollection',features:[]}});m.addSource('locasimple-destinations',{type:'geojson',data:{type:'FeatureCollection',features:[]}});
    m.addLayer({id:'route-hit-area',type:'line',source:'locasimple-routes',layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':'#000000','line-width':18,'line-opacity':0.01}});
    m.addLayer({id:'route-lines',type:'line',source:'locasimple-routes',layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':['get','color'],'line-width':['case',['==',['get','id'],selectedRef.current],7,4],'line-opacity':['case',['==',['get','id'],selectedRef.current],1,.55]}});
    m.addLayer({id:'route-destination-circles',type:'circle',source:'locasimple-destinations',paint:{'circle-radius':['case',['==',['get','id'],selectedRef.current],11,9],'circle-color':['get','color'],'circle-stroke-color':'#ffffff','circle-stroke-width':2}});
    m.addLayer({id:'route-destination-labels',type:'symbol',source:'locasimple-destinations',layout:{'text-field':['get','index'],'text-font':['Open Sans Regular'],'text-size':11,'text-allow-overlap':true},paint:{'text-color':'#ffffff','text-halo-color':['get','color'],'text-halo-width':.4}});
    const selectAt=(point:[number,number])=>{const ids=[...new Set(m.queryRenderedFeatures(point,{layers:['route-hit-area','route-destination-circles']}).map(feature=>String(feature.properties?.id??'')).filter(Boolean))];if(ids.length>1)overlapCallback.current?.(ids);else if(ids.length===1)callback.current(ids[0])};
    m.on('click','route-hit-area',e=>selectAt([e.point.x,e.point.y]));m.on('click','route-destination-circles',e=>selectAt([e.point.x,e.point.y]));
    for(const layer of ['route-hit-area','route-destination-circles']){m.on('mouseenter',layer,()=>{m.getCanvas().style.cursor='pointer'});m.on('mouseleave',layer,()=>{m.getCanvas().style.cursor=''})}
    syncRoutes(m,routesRef.current,originRef.current);
   });
  });
  return()=>{disposed=true;if(instance)mapReadyCallback.current?.(null);instance?.remove();if(map.current===instance)map.current=null};
 },[style]);
 useEffect(()=>{routesRef.current=routes;const m=map.current;if(m?.isStyleLoaded()&&m.getSource('locasimple-routes'))syncRoutes(m,routes,origin)},[routes,origin,style]);
 useEffect(()=>{const m=map.current;if(m?.getLayer('route-lines')){m.setPaintProperty('route-lines','line-width',['case',['==',['get','id'],selected],7,4]);m.setPaintProperty('route-destination-circles','circle-radius',['case',['==',['get','id'],selected],11,9])}},[selected]);
 if(!style)return <div className="map-provider-empty"><span className="maplibre-icon">⌖</span><b>Fond de carte non configuré</b><span>Renseignez un style MapLibre et des itinéraires calculés pour afficher la carte.</span></div>;
 return <div className="live-map" ref={ref} aria-label="Carte des itinéraires réels"/>;
}
function syncRoutes(m:MlMap,routes:LiveRoute[],origin:LngLat|null){
 const source=m.getSource('locasimple-routes') as import('maplibre-gl').GeoJSONSource|undefined;const destinationSource=m.getSource('locasimple-destinations') as import('maplibre-gl').GeoJSONSource|undefined;if(!source||!destinationSource)return;
 const features=routes.map((r,index)=>({type:'Feature' as const,properties:{id:r.id,name:r.name,color:r.color,index:String(index+1)},geometry:r.result.geometry}));
 const markers=routes.map((r,index)=>({type:'Feature' as const,properties:{id:r.id,name:r.name,color:r.color,index:String(index+1)},geometry:{type:'Point' as const,coordinates:r.destination}}));
 source.setData({type:'FeatureCollection',features});destinationSource.setData({type:'FeatureCollection',features:markers});
 if(origin&&routes.length){const all=[origin,...routes.flatMap(r=>r.result.geometry.coordinates)];const xs=all.map(c=>c[0]),ys=all.map(c=>c[1]);m.fitBounds([[Math.min(...xs),Math.min(...ys)],[Math.max(...xs),Math.max(...ys)]],{padding:70,maxZoom:14,duration:500})}
}
