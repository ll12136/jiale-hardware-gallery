import React,{useRef} from 'react';
import {useTexture} from '@react-three/drei';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';

export default function PortfolioDoor({index,side,position,rotation,onEnter}){
  const handle=useRef(),hinge=useRef(),{camera}=useThree(),[map,plaque]=useTexture(['/door-'+index+'.webp','/plaque-'+index+'.webp']);
  map.colorSpace=plaque.colorSpace=THREE.SRGBColorSpace;
  const sign=side==='left'?1:-1;
  function enter(e){
    e.stopPropagation();
    const axis=new THREE.Vector3(Math.sin(rotation),0,Math.cos(rotation));
    const origin=new THREE.Vector3(...position).addScaledVector(axis,-7);
    onEnter(index,{origin:origin.toArray(),rotation},done=>{
      const normal=new THREE.Vector3(Math.sin(rotation),0,Math.cos(rotation));
      const center=new THREE.Vector3(position[0],-.15,position[2]).addScaledVector(normal,.25);
      const approach=center.clone().addScaledVector(normal,2.7);
      const yaw=Math.atan2(normal.x,normal.z);
      const landing=origin.clone().addScaledVector(normal,3.95);
      return gsap.timeline({onComplete:done})
        .to(camera.position,{x:approach.x,y:.02,z:approach.z,duration:1,ease:'power2.inOut'},0)
        .to(camera.rotation,{x:0,y:yaw,z:0,duration:1},0)
        .to(handle.current.rotation,{z:-sign*.35,duration:.15},1)
        .to(hinge.current.rotation,{y:sign*Math.PI*.6,duration:.7,ease:'power2.inOut'},1.12)
        .to(camera.position,{x:landing.x,y:.16,z:landing.z,duration:1.5,ease:'sine.inOut'},1.64);
    });
  }
  return <group position={position} rotation={[0,rotation,0]}>
    {[-1,1].map(s=><mesh key={s} position={[s*1.54,0,.01]}><boxGeometry args={[1.22,3.5,.06]}/><meshBasicMaterial color="#e4e0d3"/></mesh>)}
    <mesh position={[0,1.57,.01]}><boxGeometry args={[1.92,.37,.06]}/><meshBasicMaterial color="#e4e0d3"/></mesh>
    <mesh position={[0,1.53,.15]}><planeGeometry args={[1.72,.32]}/><meshBasicMaterial map={plaque}/></mesh>
    <group position={[0,-.17,.27]} onClick={enter} onPointerOver={()=>document.body.style.cursor='pointer'} onPointerOut={()=>document.body.style.cursor=''}>
      {[-1,1].map(s=><mesh key={s} position={[s*.91,0,0]}><boxGeometry args={[.1,3.1,.14]}/><meshBasicMaterial color="#494438"/></mesh>)}
      <mesh position={[0,1.51,0]}><boxGeometry args={[1.92,.09,.14]}/><meshBasicMaterial color="#494438"/></mesh>
      <group ref={hinge} position={[-sign*.87,0,.09]}>
        <mesh position={[sign*.87,0,0]}><planeGeometry args={[1.74,2.96]}/><meshBasicMaterial map={map} side={THREE.DoubleSide}/></mesh>
        <group ref={handle} position={[sign*1.57,-.2,.07]}><mesh position={[-sign*.08,0,0]}><boxGeometry args={[.22,.045,.075]}/><meshBasicMaterial color="#674b30"/></mesh></group>
      </group>
    </group>
  </group>
}
