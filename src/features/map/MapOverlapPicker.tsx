import { X } from 'lucide-react';
import type { LiveRoute } from './LiveMap';
export default function MapOverlapPicker({ids,routes,onChoose,onClose}:{ids:string[];routes:LiveRoute[];onChoose:(id:string)=>void;onClose:()=>void}){
 if(ids.length<2)return null;
 return <div className="map-overlap-picker" role="dialog" aria-label="Choisir un itinéraire superposé"><div><b>Plusieurs trajets se chevauchent</b><button onClick={onClose} aria-label="Fermer"><X size={14}/></button></div><p>Choisissez le trajet à mettre en évidence.</p>{ids.map(id=>{const route=routes.find(item=>item.id===id);return route?<button key={id} onClick={()=>onChoose(id)}><span style={{background:route.color}}/>{route.name}<b>{Math.round(route.result.duration/60)} min</b></button>:null})}</div>
}
