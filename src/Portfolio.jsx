import React,{Suspense,useEffect,useLayoutEffect,useRef,useState} from 'react';
import {Canvas,useThree} from '@react-three/fiber';
import {useTexture} from '@react-three/drei';
import * as THREE from 'three';
import Manager from './components/canvas/corridor/InfiniteCorridorManager';
import useInfiniteCamera from './hooks/useInfiniteCamera';
import rooms from './exhibition.json';
import './portfolio.css';

function Artwork({item,x,yaw,onOpen}){
 const tex=useTexture(item.src);tex.colorSpace=THREE.SRGBColorSpace;
 const ratio=tex.image.width/tex.image.height,w=Math.min(2.8,2.15*ratio),h=w/ratio;
 return <group position={[x,.1,x===0?-1:-.15]} rotation={[0,yaw,0]} onClick={e=>{e.stopPropagation();onOpen()}} onPointerOver={()=>document.body.style.cursor='zoom-in'} onPointerOut={()=>document.body.style.cursor=''}>
  {[-1,1].map(s=><mesh key={s} position={[s*w*.32,1.95,0]}><boxGeometry args={[.012,3.8,.015]}/><meshBasicMaterial color="#585247"/></mesh>)}
  <mesh><boxGeometry args={[w+.21,h+.21,.058]}/><meshBasicMaterial color="#4e4b43"/></mesh>
  <mesh position={[0,0,.033]}><planeGeometry args={[w+.16,h+.16]}/><meshBasicMaterial color="#fffaf0"/></mesh>
  <mesh position={[0,0,.036]}><planeGeometry args={[w,h]}/><meshBasicMaterial map={tex}/></mesh>
 </group>
}
function AwardWall({items,onInspect}){
 const size=useThree(state=>state.size);
 const textures=useTexture(items.map(item=>item.src));
 // The wall is at z=0. Reserve room above and below it for navigation.
 const unit=2*3.95*Math.tan(32*Math.PI/180)/size.height;
 const width=Math.min(size.width*.93,(size.height-154)*1.65);
 const cellW=width*unit/4,cellH=cellW/1.65;
 return <group position={[0,.16-3*unit,0]}>
  <mesh position={[0,0,-.065]}><boxGeometry args={[cellW*4.08,cellH*4.12,.07]}/><meshBasicMaterial color="#ccc2ae"/></mesh>
  {items.map((item,i)=>{
   const map=textures[i];map.colorSpace=THREE.SRGBColorSpace;
   const ratio=map.image.width/map.image.height;
   const w=Math.min(cellW*.91,cellH*.88*ratio),h=w/ratio;
   return <group key={item.src} position={[(i%4-1.5)*cellW,(1.5-Math.floor(i/4))*cellH,0]}
    onClick={e=>{e.stopPropagation();onInspect(i)}}
    onPointerOver={()=>document.body.style.cursor='zoom-in'} onPointerOut={()=>document.body.style.cursor=''}>
    <mesh><boxGeometry args={[cellW*.966,cellH*.96,.04]}/><meshBasicMaterial color="#534e43"/></mesh>
    <mesh position={[0,0,.022]}><planeGeometry args={[cellW*.947,cellH*.93]}/><meshBasicMaterial color="#fffaf0"/></mesh>
    <mesh position={[0,0,.025]}><planeGeometry args={[w,h]}/><meshBasicMaterial map={map}/></mesh>
   </group>
  })}
 </group>
}
function Studio({room,index,onInspect,preview=false}){
 const {items,awardCount=0}=rooms[room];
 if(awardCount && index<awardCount)return <>{!preview&&<color attach="background" args={['#e8e4d8']}/>}<AwardWall items={items.slice(0,awardCount)} onInspect={onInspect}/></>;
 return <>{!preview&&<color attach="background" args={['#e8e4d8']}/>}{!preview&&<fog attach="fog" args={['#e8e4d8',9,25]}/>}
 <gridHelper args={[55,55,'#a9a493','#ccc6b6']} position={[0,-1.6,0]}/>
 {[-1,0,1].map(d=>{const count=items.length-awardCount;const i=awardCount+(index-awardCount+d+count)%count;return <Suspense key={d} fallback={null}><Artwork item={items[i]} x={d*3.3} yaw={-d*.4} onOpen={()=>onInspect(i)}/></Suspense>})}</>
}
function World({interactive,room,index,onEnter,onInspect,controls}){
 const [threshold,setThreshold]=useState(null);
 const {camera}=useThree(),saved=useRef(null),busy=useRef(false),timeline=useRef(null);
 const {setCameraOverride}=useInfiniteCamera({scrollEnabled:interactive&&room===null,parallaxEnabled:interactive&&room===null,scrollSpeed:.025,parallaxIntensity:.4,smoothing:.06});
 useEffect(()=>()=>timeline.current?.kill(),[]);
 function enter(i,placement,animate){
  if(!interactive||busy.current)return;busy.current=true;setCameraOverride(true);
  saved.current={p:camera.position.clone(),r:camera.rotation.clone()};document.body.style.cursor='';
  setThreshold({room:i,...placement});
  timeline.current=animate(()=>{setThreshold(null);onEnter(i)});
 }
 useLayoutEffect(()=>{
  if(room!==null){camera.position.set(0,.16,3.95);camera.rotation.set(0,0,0)}
  else if(saved.current){camera.position.copy(saved.current.p);camera.rotation.copy(saved.current.r);saved.current=null;setCameraOverride(false);busy.current=false}
 },[room,camera,setCameraOverride]);
 useEffect(()=>{
  controls.current={move(d){if(busy.current)return;window.dispatchEvent(new KeyboardEvent('keydown',{key:d>0?'PageDown':'PageUp'}))}};
  return()=>{controls.current=null}
 },[]);
 return room===null?<><color attach="background" args={['#edeae0']}/><fog attach="fog" args={['#ebe8de',8,39]}/><Manager onDoorEnter={enter}/>
 {threshold&&<group position={threshold.origin} rotation={[0,threshold.rotation,0]}>
  <mesh position={[0,.1,-2]}><planeGeometry args={[17,8]}/><meshBasicMaterial color="#e8e4d8"/></mesh>
  <mesh position={[0,-1.74,2]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[17,12]}/><meshBasicMaterial color="#e5e1d6"/></mesh>
  <Suspense fallback={null}><Studio room={threshold.room} index={0} preview onInspect={()=>{}}/></Suspense>
 </group>}</>:<Studio room={room} index={index} onInspect={onInspect}/>;
}
class GraphicsBoundary extends React.Component{
 state={failed:false};static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed?<div className="notice">当前浏览器无法显示三维场景。点击右上角「展厅目录」仍可浏览展品。</div>:this.props.children}
}
export default function Portfolio(){
 const [about,setAbout]=useState(false),[room,setRoom]=useState(null),[index,setIndex]=useState(0),[directory,setDirectory]=useState(false),[photo,setPhoto]=useState(null);
 const controls=useRef(null),viewer=useRef(null);const collection=rooms[room],item=collection?.items[index];
 function enter(i){setDirectory(false);setPhoto(null);setIndex(0);setRoom(i)}
 const awards=collection?.awardCount||0,wall=awards>0&&index<awards;
 function step(d){const n=collection.items.length-awards;setIndex(v=>awards+(v-awards+d+n)%n)}
 useEffect(()=>{if(photo!==null)viewer.current?.showModal();else viewer.current?.close()},[photo]);
 return <><div className="world"><GraphicsBoundary><Canvas camera={{position:[0,.2,-1],rotation:[0,.32,0],fov:64,near:.08,far:180}} dpr={[1,1.55]} gl={{antialias:true}}><Suspense fallback={null}><World interactive={!directory&&!about} room={room} index={index} onEnter={enter} onInspect={setPhoto} controls={controls}/></Suspense></Canvas></GraphicsBoundary></div>
 <header><span><b>JL</b> 刘佳乐 <i>/</i> 个人展廊</span><nav aria-label="个人展廊"><button aria-expanded={about} onClick={()=>{setDirectory(false);setAbout(!about)}}>关于我</button> <button aria-expanded={directory} onClick={()=>{setAbout(false);setDirectory(!directory)}}>{directory?'收起目录':'展厅目录'}</button></nav></header>
 {about&&<aside aria-label="个人简介"><h2>关于我</h2><p>我是刘佳乐，东华理工大学电子信息工程专业学生。从焊接电路板到参与智能硬件样机开发，我希望成为一名懂技术的智能硬件产品经理。</p><button onClick={()=>setAbout(false)}>继续参观</button></aside>}
 {directory&&<aside><small>EXHIBITION DIRECTORY</small><h2>展厅目录</h2>{rooms.map((r,i)=><button key={r.en} onClick={()=>enter(i)}><img src={r.items[0].src}/><span>{r.title}<small>{r.headline}</small></span></button>)}</aside>}
 {!about&&!directory&&room===null&&<footer><span>滚动滚轮或上下滑动前进，点击门上的照片进入房间。</span><div><button onClick={()=>controls.current?.move(-1)}>后退</button><button onClick={()=>controls.current?.move(1)}>前进</button></div></footer>}
 {collection&&!directory&&!about&&<>{!wall&&<section className="story"><small>{collection.en}</small><h2>{collection.title}</h2><details key={room} open><summary>{collection.headline}</summary><p>{collection.bio}</p></details></section>}
 <footer className="inside"><button onClick={()=>{setRoom(null);setIndex(0)}}>返回走廊</button>{wall?<><strong>竞赛奖状墙</strong><button onClick={()=>setIndex(awards)}>现场照片</button></>:<>{awards>0&&<button onClick={()=>setIndex(0)}>奖状墙</button>}<div className="strip"><small>{index+1-awards} / {collection.items.length-awards}</small><strong>{item.title}</strong></div><div><button onClick={()=>step(-1)}>上一件</button><button onClick={()=>setPhoto(index)}>看大图</button><button onClick={()=>step(1)}>下一件</button></div></>}</footer></>}
 <dialog ref={viewer} onClose={()=>setPhoto(null)}>{photo!==null&&collection&&<><button autoFocus onClick={()=>setPhoto(null)}>关闭大图 ×</button><img src={collection.items[photo].src} alt={collection.items[photo].title}/><p>{collection.items[photo].title}</p></>}</dialog></>
}
