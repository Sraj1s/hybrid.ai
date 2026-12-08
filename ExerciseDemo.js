import { useTheme } from './theme';
import React,{useEffect,useRef,useState} from 'react';
import {View,Text,Pressable,Linking,useWindowDimensions} from 'react-native';
const poses={
 hinge:[[[110,25],[110,45],[110,95],[110,132],[110,168],[135,168],[110,70],[110,100]],[[155,70],[140,78],[85,100],[110,135],[110,168],[135,168],[145,110],[145,145]]],
 step:[[[90,30],[90,50],[90,100],[90,135],[90,168],[110,168],[90,75],[110,100]],[[135,10],[135,30],[135,80],[135,110],[135,138],[155,138],[135,55],[155,80]]],
 reach:[[[110,25],[110,45],[110,95],[110,132],[110,168],[135,168],[110,65],[135,85]],[[110,25],[110,45],[110,95],[110,132],[110,168],[135,168],[140,35],[155,10]]],
 balance:[[[110,25],[110,45],[110,95],[110,132],[110,168],[135,168],[130,60],[155,60]],[[110,25],[110,45],[110,95],[110,132],[110,168],[135,168],[135,60],[160,65]]],

 chair:[[[110,25],[110,45],[110,95],[110,132],[110,168],[135,168],[110,65],[145,65]],[[120,55],[115,75],[78,115],[125,115],[125,168],[150,168],[125,90],[155,90]]],
 pulldown:[[[110,45],[110,65],[110,115],[150,115],[150,168],[170,168],[125,35],[140,12]],[[110,45],[110,65],[110,115],[150,115],[150,168],[170,168],[145,90],[140,60]]],
 curl:[[[80,35],[80,55],[80,105],[135,105],[185,135],[200,135],[100,85],[130,95]],[[80,35],[80,55],[80,105],[135,105],[125,160],[145,160],[100,85],[130,95]]],
 plank:[[[35,115],[55,120],[110,135],[150,150],[185,165],[200,165],[55,165],[85,165]],[[35,115],[55,120],[110,135],[150,150],[185,165],[200,165],[55,165],[85,165]]],
 press:[[[85,35],[85,55],[85,105],[135,105],[135,168],[155,168],[115,85],[120,55]],[[85,35],[85,55],[85,105],[135,105],[135,168],[155,168],[90,28],[90,5]]],

 bridge:[[[35,145],[53,150],[108,150],[145,105],[160,168],[180,168],[85,162],[110,162]],[[35,145],[53,150],[105,105],[145,105],[160,168],[180,168],[85,162],[110,162]]],
 wallpush:[[[65,35],[75,55],[90,100],[105,135],[120,168],[140,168],[115,65],[180,65]],[[105,35],[115,55],[120,100],[120,135],[120,168],[140,168],[145,95],[180,65]]],
 march:[[[110,25],[110,45],[110,95],[110,130],[110,168],[130,168],[90,80],[100,105]],[[110,25],[110,45],[110,95],[150,95],[150,135],[170,135],[125,70],[145,55]]],
 row:[[[85,35],[85,55],[85,105],[135,105],[135,168],[155,168],[130,75],[180,75]],[[85,35],[85,55],[85,105],[135,105],[135,168],[155,168],[65,90],[110,90]]],
 squat:[[[110,25],[110,45],[110,95],[110,132],[110,168],[90,168],[110,65],[145,65]],[[120,50],[115,70],[92,110],[130,135],[110,168],[90,168],[115,88],[150,88]]],
 pushup:[[[38,90],[58,94],[120,120],[155,139],[184,158],[194,158],[58,125],[58,158]],[[38,133],[58,133],[120,145],[155,151],[184,158],[194,158],[86,119],[58,158]]],
 calf:[[[110,25],[110,45],[110,95],[110,132],[110,168],[135,168],[110,68],[110,100]],[[110,15],[110,35],[110,85],[110,122],[110,155],[135,168],[110,58],[110,90]]]
};
const standing = poses.squat[0];
const dip = [[116,43],[111,61],[97,103],[128,132],[111,167],[130,169],[121,83],[137,89]];
const airborne = [[111,9],[110,26],[107,76],[113,108],[111,139],[130,144],[124,51],[134,65]];
const sideDown = [[66,101],[84,112],[129,151],[167,162],[147,169],[131,169],[83,168],[61,168]];
const sideUp = [[65,81],[84,91],[126,121],[167,151],[147,166],[131,169],[84,167],[61,168]];

const sequences = {
  'small squat jump and stick': { poses: [standing, dip, airborne, dip, dip, standing], timing: [0, .22, .35, .48, .76, 1], duration: 3500 },
  'snap-down to landing stance': { poses: [standing, dip, dip, standing], timing: [0, .18, .68, 1], duration: 3200 },
  'side plank from knees': { poses: [sideDown, sideUp, sideUp, sideDown], timing: [0, .23, .83, 1], duration: 5200 },
  'dynamic mobility': { poses: [standing, poses.hinge[1], standing, dip, standing, poses.reach[1], standing], timing: [0, .16, .32, .49, .65, .82, 1], duration: 6500 },
};

function interpolate(sequence, progress) {
  const end = sequence.timing.findIndex((time, index) => index > 0 && time >= progress);
  const start = end - 1;
  const fraction = (progress - sequence.timing[start]) / (sequence.timing[end] - sequence.timing[start]);
  return sequence.poses[start].map((point, i) =>
    point.map((value, axis) => value + (sequence.poses[end][i][axis] - value) * fraction));
}

const edges=[[0,1],[1,2],[2,3],[3,4],[4,5],[1,6],[6,7]];
function Segment({a,b}){const {colors}=useTheme();const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);return <View style={{position:'absolute',left:(a[0]+b[0]-len)/2,top:(a[1]+b[1])/2-6,width:len,height:12,borderRadius:6,backgroundColor:colors.accent,transform:[{rotate:Math.atan2(dy,dx)+'rad'}]}}/>}
export default function ExerciseDemo({name}){const {colors}=useTheme();const n=name.toLowerCase();const kind=/^(bodyweight squat|squat)$/.test(n)?'squat':/^(push-up|push up|pushup)$/.test(n)?'pushup':/^(standing calf raise|supported calf raise|calf raise)$/.test(n)?'calf':n==='glute bridge'?'bridge':n==='wall push-up'?'wallpush':(n==='controlled marching'||n==='easy walk or march'||n==='easy cool-down')?'march':n==='light cable row'?'row':n==='sit-to-stand'||n==='fast sit-to-stand'?'chair':n==='lat pulldown'?'pulldown':n==='seated leg curl'?'curl':n==='forearm plank'?'plank':n==='seated dumbbell shoulder press'?'press':n==='dumbbell romanian deadlift'?'hinge':n==='low step-up'?'step':n==='wall slide'?'reach':null;const sequence=sequences[n];const [playing,setPlaying]=useState(true),[phase,setPhase]=useState(0);const [slow,setSlow]=useState(false);const progress=useRef(0);const {width}=useWindowDimensions();const scale=Math.min(1.25,Math.max(.65,(width-100)/220));
 useEffect(()=>{
  if(!playing||(!sequence&&(!kind||kind==='plank')))return;
  const duration=(sequence?.duration??3600)*(slow?1.75:1);
  const start=Date.now()-progress.current*duration;
  const id=setInterval(()=>{
   progress.current=((Date.now()-start)%duration)/duration;
   setPhase(progress.current);
  },50);
  return()=>clearInterval(id);
 },[playing,kind,slow,sequence]);
 if(!kind&&!sequence)return <View style={{backgroundColor:colors.background,borderRadius:18,padding:18,alignItems:'center',gap:8}}><Text style={{color:colors.muted,fontSize:12}}>Movement preview not available for this exercise</Text><Pressable onPress={()=>Linking.openURL('https://www.youtube.com/results?search_query='+encodeURIComponent(name+' exercise technique certified coach')).catch(()=>{})} style={{padding:14,backgroundColor:colors.panel,borderRadius:12}}><Text style={{color:colors.accent,fontWeight:'700'}}>Find external demonstration</Text></Pressable><Text style={{color:colors.muted,fontSize:11}}>External results are not reviewed by Hybrid.ai.</Text></View>;const easing=(1-Math.cos(2*Math.PI*phase))/2;const p=sequence?interpolate(sequence,phase):poses[kind][0].map((a,i)=>a.map((v,j)=>v+(poses[kind][1][i][j]-v)*easing));return <View style={{backgroundColor:colors.background,borderRadius:18,padding:18,alignItems:'center',gap:12}}><View style={{height:240,width:'100%',alignItems:'center',justifyContent:'center'}}><View style={{position:'absolute',width:210,height:210,borderRadius:105,borderWidth:1,borderColor:'#35442E',backgroundColor:'#1A2418'}}/><View style={{width:220,height:180,transform:[{scale}]}}>{kind==='step'&&<View style={{position:'absolute',left:122,top:138,width:58,height:34,backgroundColor:'#56634E',borderRadius:4}}/>}{kind==='chair'&&<View style={{position:'absolute',left:48,top:115,width:62,height:53,borderTopWidth:6,borderLeftWidth:5,borderRightWidth:5,borderColor:'#788879'}}/>}{kind==='wallpush'&&<View style={{position:'absolute',left:180,top:15,width:5,height:155,backgroundColor:'#788879'}}/>}<View style={{position:'absolute',left:12,right:12,top:172,height:2,backgroundColor:'#56634E'}}/>{edges.map(([a,b],i)=><Segment key={i} a={p[a]} b={p[b]}/>)}<View style={{position:'absolute',left:p[0][0]-10,top:p[0][1]-10,width:20,height:20,borderRadius:10,backgroundColor:colors.accent}}/></View></View>{kind!=='plank'&&<Pressable onPress={()=>setPlaying(v=>!v)} style={{backgroundColor:colors.panel,padding:12,borderRadius:12,width:'100%'}}><Text style={{color:colors.accent,textAlign:'center',fontWeight:'700'}}>{playing?'Pause':'Play movement illustration'}</Text></Pressable>}{kind!=='plank'&&<Pressable onPress={()=>setSlow(v=>!v)} style={{padding:10}}><Text style={{color:colors.accent}}>{slow?'Slow motion · tap for normal':'Normal speed · tap for slow'}</Text></Pressable>}<Text style={{color:colors.muted,fontSize:11}}>Movement illustration{n==='side plank from knees'?' · Hold for the time shown in your workout.':''}</Text></View>}
