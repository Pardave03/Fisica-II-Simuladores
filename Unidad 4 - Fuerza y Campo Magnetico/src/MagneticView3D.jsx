import React,{useEffect,useRef,useState} from 'react';
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';

function dispose(object){object.traverse(child=>{child.geometry?.dispose();if(child.material)for(const m of Array.isArray(child.material)?child.material:[child.material])m.dispose();});}

export default function MagneticView3D({path,state,electric,magnetic,resetKey}) {
  const host=useRef(null),active=useRef(null);const [error,setError]=useState('');
  useEffect(()=>{
    let renderer;
    try{renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'low-power'});}catch{setError('La vista 3D requiere WebGL2 y aceleración gráfica. Puedes consultar la proyección XY y los resultados.');return;}
    setError('');renderer.setPixelRatio(1);renderer.setClearColor('#faf9fd');host.current.appendChild(renderer.domElement);
    renderer.domElement.setAttribute('aria-label','Trayectoria tridimensional de la partícula y vectores E, B y velocidad');
    const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(45,1,.01,200);
    camera.position.set(5,4,7);
    const controls=new OrbitControls(camera,renderer.domElement);controls.minDistance=.5;controls.maxDistance=100;controls.update();
    const render=()=>renderer.render(scene,camera);controls.addEventListener('change',render);
    const grid=new THREE.GridHelper(10,10,0xc7b9dc,0xe9e3f1);grid.rotation.x=Math.PI/2;scene.add(grid);scene.add(new THREE.AxesHelper(2));
    // Geometría persistente: se actualizan coordenadas, sin reconstruir la
    // escena ni reservar nuevos objetos gráficos en cada fotograma.
    const positions=new Float32Array(20001*3),geometry=new THREE.BufferGeometry();
    const attribute=new THREE.BufferAttribute(positions,3);attribute.setUsage(THREE.DynamicDrawUsage);geometry.setAttribute('position',attribute);geometry.setDrawRange(0,0);
    const line=new THREE.Line(geometry,new THREE.LineBasicMaterial({color:0xb57638}));line.frustumCulled=false;scene.add(line);
    const ball=new THREE.Mesh(new THREE.SphereGeometry(.065,12,8),new THREE.MeshBasicMaterial({color:0xd69a5c}));scene.add(ball);
    const makeArrow=(color,size)=>{const arrow=new THREE.ArrowHelper(new THREE.Vector3(1,0,0),new THREE.Vector3(),size,color,.14,.07);scene.add(arrow);return arrow;};
    const arrows=[makeArrow(0xb57638,.7),makeArrow(0xca6385,1.3),makeArrow(0x7660b5,1.6)];
    const resize=()=>{const width=host.current.clientWidth;renderer.setSize(width,440);camera.aspect=width/440;camera.updateProjectionMatrix();render();};
    const observer=new ResizeObserver(resize);observer.observe(host.current);resize();active.current={positions,geometry,attribute,ball,arrows,render,camera,controls};
    return()=>{active.current=null;observer.disconnect();controls.dispose();dispose(scene);renderer.dispose();renderer.domElement.remove();};
  },[]);
  useEffect(()=>{
    const a=active.current;if(!a)return;
    a.camera.position.set(5,4,7);a.controls.target.set(0,0,0);a.controls.update();a.render();
  },[resetKey]);
  useEffect(()=>{
    const a=active.current;if(!a)return;
    const count=Math.min(path.length,20001);
    for(let i=0;i<count;i++)a.positions.set(path[i],i*3);
    a.attribute.needsUpdate=true;a.geometry.setDrawRange(0,count);
    const updateArrow=(arrow,vector,position)=>{const v=new THREE.Vector3(...vector);arrow.visible=v.length()>0&&Number.isFinite(v.length());if(arrow.visible){arrow.setDirection(v.normalize());arrow.position.set(...position);}};
    a.ball.visible=Boolean(state?.every(Number.isFinite));
    if(a.ball.visible){a.ball.position.set(...state.slice(0,3));updateArrow(a.arrows[0],state.slice(3),state.slice(0,3));}else a.arrows[0].visible=false;
    updateArrow(a.arrows[1],electric,[0,0,0]);updateArrow(a.arrows[2],magnetic,[0,0,0]);a.render();
  },[path,state,electric,magnetic,resetKey]);
  return <><div ref={host} className="three-view"/>{error&&<p className="error" role="alert">{error}</p>}</>;
}
