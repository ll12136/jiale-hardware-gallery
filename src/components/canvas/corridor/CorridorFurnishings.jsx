import React from 'react';
import {useTexture} from '@react-three/drei';
import * as THREE from 'three';

function Timber({position,size,color='#aaa18b'}){
 return <mesh position={position}><boxGeometry args={size}/><meshBasicMaterial color={color}/></mesh>
}
function Workbench({z,side,study}){
 const drawing=useTexture('/study-'+study+'.webp');
 drawing.colorSpace=THREE.SRGBColorSpace;
 return <group position={[side*2.96,-1.75,z]} rotation={[0,-side*Math.PI/2,0]}>
  <Timber position={[0,.87,.02]} size={[2.05,.09,.68]}/>
  {[-.86,.86].flatMap(x=>[-.23,.23].map(d=><Timber key={x+':'+d} position={[x,.42,d]} size={[.055,.84,.055]} color="#706c60"/>))}
  <Timber position={[0,1.54,-.16]} size={[1.67,1.31,.065]} color="#635947"/>
  <mesh position={[0,1.54,-.122]}><planeGeometry args={[1.58,1.23]}/><meshBasicMaterial map={drawing}/></mesh>
  <Timber position={[-.61,.95,.19]} size={[.5,.06,.22]} color="#56675b"/>
 </group>
}
export default function CorridorFurnishings({start}){
 return <group>
  {[7,25,40,55,71].map(z=><group key={z} position={[0,1.68,start-z]}>
   <Timber position={[0,0,0]} size={[1.45,.065,.45]} color="#595951"/>
   <Timber position={[0,-.04,0]} size={[1.34,.02,.35]} color="#fffcef"/>
   {[-.48,-.24,0,.24,.48].map(x=><Timber key={x} position={[x,-.057,0]} size={[.012,.012,.34]} color="#878276"/>)}
  </group>)}
  {[18,32,48,62].map((z,i)=><Workbench key={z} z={start-z} side={i%2?-1:1} study={i}/>)}
 </group>
}
