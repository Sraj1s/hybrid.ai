import ExerciseLibrary from './ExerciseLibrary';
import ProfilePhoto from './ProfilePhoto';
import { useHydration, ProgressPhotos } from './AthleteCheckIns';
import { useTheme } from './theme';
import WorkoutSetEditor from './WorkoutSetEditor';
import React,{useState,useEffect,useRef} from 'react';
import {ActivityIndicator,View,Text,TextInput,Pressable,ScrollView,Animated,Linking,Alert} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import Nutrition from './Nutrition';
import {Counter} from './VisualControls';
import ExerciseDemo from './ExerciseDemo';
import ExerciseFootage from './ExerciseFootage';
const {workoutEntries,hasLoggedExercise}=require('./workoutSets');
const {advise}=require('./progression');
import {supabase} from './supabase';
const dateKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const date=()=>dateKey(new Date());
function trainingPhase(exercise){
 const names={
  'Warm-up':'Stretching & mobility',
  'Landing prep':'Plyometrics & landing practice',
  Plyometrics:'Plyometrics & landing practice',
  Strength:'Hypertrophy & strength',
  Hypertrophy:'Hypertrophy & strength',
  'Cool-down mobility':'Cool-down',
 };
 return names[exercise.block]||exercise.block;
}
export default function Dashboard({session,styles,plan,profile,onEdit,onLogout}){const {colors,appearance,changeAppearance}=useTheme();
 const water=useHydration(session.user.id,date());
 const [tab,setTab]=useState('Today'),[logs,setLogs]=useState([]),[msg,setMsg]=useState(''),[busy,setBusy]=useState(false),[selected,setSelected]=useState(0),[entries,setEntries]=useState({}),[recovery,setRecovery]=useState({sleep:'',energy:'',soreness:''});
 const saving=useRef(false);
 const [feedback,setFeedback]=useState({effort:'',completed:'',pain:''});
 const [deadline,setDeadline]=useState(0),[remaining,setRemaining]=useState(0);
 useEffect(()=>{if(!deadline)return;const tick=()=>{const n=Math.max(0,Math.ceil((deadline-Date.now())/1000));setRemaining(n);if(!n)setDeadline(0)};tick();const id=setInterval(tick,250);return()=>clearInterval(id)},[deadline]);
 const startRest=n=>{setRemaining(n);setDeadline(Date.now()+n*1000)};
 const fade=useRef(new Animated.Value(1)).current;
 const [chartExercise,setChartExercise]=useState('');
 useEffect(()=>{fade.setValue(0.7);Animated.timing(fade,{toValue:1,duration:180,useNativeDriver:true}).start()},[tab,fade]);
 const [personalize,setPersonalize]=useState(false),[history,setHistory]=useState([]);
 const [question,setQuestion]=useState(''),[coachError,setCoachError]=useState(''),[asking,setAsking]=useState(false);
 const requestInFlight=useRef(false);
 const suggestedQuestions=personalize
  ? [['barbell-outline','Training','Review my last 14 days of training'],
     ['pulse-outline','Recovery','What patterns appear in my recovery?'],
     ['restaurant-outline','Nutrition','Review my logged nutrition']]
  : [['barbell-outline','Starting weight','How do I choose a starting weight?'],
     ['trending-up-outline','Progression','What is progressive overload?'],
     ['timer-outline','Timed holds','How do I log an isometric hold?']];
 const ask=async()=>{
  const prompt=question.trim();
  if(requestInFlight.current||!prompt||prompt.length>1000)return;
  requestInFlight.current=true;
  setAsking(true);
  setCoachError('');
  try{
   const {data,error}=await supabase.functions.invoke('fitness-coach',{body:{question:prompt,personalize}});
   if(error||!data?.answer)throw new Error('Coach unavailable');
   setHistory(replies=>[...replies,{question:prompt,answer:data.answer,personalized:data.personalized===true}].slice(-8));
   setQuestion(current=>current.trim()===prompt?'':current);
  }catch{
   setCoachError('The AI coach couldn’t respond. Your question is still here. Try again or use the recovery summary below.');
  }finally{
   requestInFlight.current=false;
   setAsking(false);
  }
 };
 const load=async()=>{const {data,error}=await supabase.from('hybrid_logs').select('*').eq('user_id',session.user.id).order('created_at',{ascending:false}).limit(200);if(error)setMsg(error.message);else setLogs(data||[])};
 useEffect(()=>{load()},[session.user.id,tab]);
 const button=(label,fn)=><Pressable disabled={busy} onPress={fn} style={styles.card}><Text style={styles.accent}>{label}</Text></Pressable>;
 const field=(label,value,fn)=><View key={label}><Text style={styles.label}>{label}</Text><TextInput style={styles.input} keyboardType="decimal-pad" value={value||''} onChangeText={fn}/></View>;
 const save=async(kind,payload)=>{if(saving.current)return false;saving.current=true;setBusy(true);setMsg('');try{const {error}=await supabase.from('hybrid_logs').insert({user_id:session.user.id,kind,day:date(),payload});if(error)throw error;setMsg('Saved');await load();return true}catch(e){setMsg(e.message);return false}finally{saving.current=false;setBusy(false)}};
 const workout=plan.days[selected];const workouts=logs.filter(l=>l.kind==='workout'),recoveries=logs.filter(l=>l.kind==='recovery');
 const strengthNames=[...new Set(workouts.flatMap(l=>Object.entries(l.payload.entries||{}).filter(([k,v])=>String(v.kg??'').trim()!==''&&Number(v.kg)>0).map(([k])=>k)))];
 const strengthName=strengthNames.includes(chartExercise)?chartExercise:strengthNames[0];
 const points=workouts.filter(l=>Number(l.payload.entries?.[strengthName]?.kg)>0).slice(0,8).reverse().map(l=>({id:l.id,day:l.day,kg:Number(l.payload.entries[strengthName].kg)}));
 const nav=[['Today','home-outline','Home'],['Workout','barbell-outline','Train'],['Nutrition','restaurant-outline','Fuel'],['Progress','stats-chart-outline','Progress'],['Coach','sparkles-outline','Coach']];
 const go=t=>{setTab(t);setMsg('')};
 const selectSession=i=>{if(i===selected){go('Workout');return;}if(Object.values(entries).some(v=>Object.values(v).some(x=>String(x).trim()!==''))){Alert.alert('Switch session?','Unsaved exercise entries will be cleared.',[{text:'Keep training',style:'cancel'},{text:'Switch',style:'destructive',onPress:()=>resetSession(i)}]);return;}resetSession(i)};
 const resetSession=i=>{setFinish(false);setUseLandingPrep(false);setActiveExercise(0);setSelected(i);setDeadline(0);setRemaining(0);setEntries({});setFeedback({effort:'',completed:'',pain:''});go('Workout')};
 const todayRecovery=recoveries.find(l=>l.day===date())?.payload;
 const totals=['calories','protein','carbs','fat'].map(k=>Math.round(logs.filter(l=>l.kind==='meal'&&l.day===date()).reduce((a,l)=>a+Number(l.payload[k]||0),0)));
 const [showAgenda,setShowAgenda]=useState(false);
 const [expanded,setExpanded]=useState({});
 const [activeExercise,setActiveExercise]=useState(0);
 const [useLandingPrep,setUseLandingPrep]=useState(false);
 const [finish,setFinish]=useState(false);
 const updateEntry=(name,k,v)=>setEntries(old=>({...old,[name]:{...old[name],[k]:v}}));
 const timed=e=>['aerobic','mobility','balance','coordination'].includes(e.pattern);
 const completedEntries=workoutEntries(entries);
 const loggedCount=workout?.details.filter(exercise=>hasLoggedExercise(exercise,completedEntries)).length ?? 0;
 const onCoolDown=workout?.details[activeExercise]?.block==='Cool-down mobility';
 const hasTraining=workout?.details.some(exercise=>!['Warm-up','Cool-down mobility'].includes(exercise.block)&&hasLoggedExercise(exercise,completedEntries));
 const weekStart=new Date();
 weekStart.setDate(weekStart.getDate()-6);
 const weekLogs=logs.filter(log=>log.day>=dateKey(weekStart)&&log.day<=date());
 const weekCount=weekLogs.filter(log=>log.kind==='workout').length;
 const mealDays=new Set(weekLogs.filter(log=>log.kind==='meal').map(log=>log.day)).size;
 const nextIndex=plan.days.findIndex(d=>!workouts.some(l=>l.day===date()&&l.payload.session===d.day));
 const next=plan.days[nextIndex];
 return <View style={{flex:1}}><View style={styles.header}><Text style={styles.brand}>HYBRID.AI</Text><Pressable accessibilityLabel="Profile and settings" onPress={()=>go('Profile')}><View style={{flexDirection:'row',alignItems:'center',gap:6,backgroundColor:colors.panel,padding:9,borderRadius:20}}><Ionicons name="person-circle-outline" size={23} color={colors.accent}/><Text style={styles.accent}>Profile</Text></View></Pressable></View><Animated.View style={{flex:1,opacity:fade}}><ScrollView key={tab} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
 {tab==='Today'&&<>
  <View style={{gap:4,paddingTop:6}}>
   <Text style={styles.muted}>{new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})}</Text>
   <Text style={[styles.title,{fontSize:43}]}>Today</Text>
  </View>
  <View style={{gap:16,padding:22,borderRadius:22,backgroundColor:colors.accent}}>
   <View style={{flexDirection:'row',alignItems:'center',gap:8}}>
    <Ionicons name="barbell-outline" color={colors.ink} size={22}/>
    <Text style={[styles.text,{color:colors.ink}]}>{next?'Next session':'Training plan'}</Text>
   </View>
   <Text style={[styles.title,{color:colors.ink,fontSize:34}]}>{next?.focus??(workouts.some(log=>log.day===date())?'Training logged':'Your next workout')}</Text>
   {next&&<Text style={[styles.text,{color:colors.ink}]}>{next.duration} min · {next.details.length} movements</Text>}
   <Pressable accessibilityRole="button" onPress={()=>next?selectSession(nextIndex):go(plan.days.length?'Progress':'Profile')}
    style={[styles.button,{margin:0,backgroundColor:colors.inverse,flexDirection:'row',gap:10}]}>
    <Text style={[styles.buttonText,{color:colors.inverseText}]}>{next?'Start session':plan.days.length?'View progress':'Review profile'}</Text>
    <Ionicons name="arrow-forward" size={18} color={colors.inverseText}/>
   </Pressable>
  </View>
  <View style={{flexDirection:'row',flexWrap:'wrap',gap:10}}>
   <Pressable accessibilityRole="button" style={[styles.card,{flex:1,minWidth:135}]} onPress={()=>go('Nutrition')}>
    <Ionicons name="flame-outline" size={24} color={colors.accent}/>
    <Text style={styles.text}>Fuel</Text>
    <Text style={styles.muted}>{totals[0]} kcal · {totals[1]} g protein</Text>
   </Pressable>
   <Pressable accessibilityRole="button" style={[styles.card,{flex:1,minWidth:135}]} onPress={()=>go('Recovery')}>
    <Ionicons name="pulse-outline" size={24} color={colors.accent}/>
    <Text style={styles.text}>Recovery</Text>
    <Text style={styles.muted}>{todayRecovery?'Energy '+todayRecovery.energy+'/5':'Check in'}</Text>
   </Pressable>
  </View>
  <View style={styles.card}>
   <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}>
    <Text style={styles.text}>Water</Text><Text style={styles.accent}>{water.ml} mL today</Text>
   </View>
   <View style={styles.grid}>
    {[[250,'+250 mL'],[500,'+500 mL'],[-250,'−250 mL']].map(([amount,label])=><Pressable key={amount}
     accessibilityRole="button" disabled={!water.ready||(amount<0&&!water.ml)}
     style={[styles.chip,{minWidth:0,flex:1}]} onPress={()=>water.add(amount)}>
     <Text style={styles.text}>{label}</Text>
    </Pressable>)}
   </View>
   {water.error?<Text style={styles.muted}>{water.error}</Text>:null}
  </View>
  <Text style={styles.title}>Training week</Text>
  {plan.optionalConditioning?<Text style={styles.muted}>Optional on a separate day: easy walking or cycling at a conversational pace.</Text>:null}
  {plan.days.length>0?<View style={styles.choiceList}>{plan.days.map((day,index)=>{
   const done=workouts.some(log=>log.day===date()&&log.payload.session===day.day);
   return <Pressable key={day.day} accessibilityRole="button" onPress={()=>selectSession(index)}
     style={[styles.choiceRow,index>0&&{borderTopWidth:1,borderColor:colors.border}]}>
    <Text style={styles.accent}>{done?'✓':String(day.day).padStart(2,'0')}</Text>
    <View style={{flex:1,gap:4}}><Text style={styles.text}>{day.focus}</Text><Text style={styles.muted}>{day.duration} min</Text></View>
    <Ionicons name="chevron-forward" size={20} color={colors.muted}/>
   </Pressable>;
  })}</View>:<Text style={styles.muted}>Training unavailable pending profile or safety review.</Text>}
 </>}
 {tab==='Profile'&&<><View style={{backgroundColor:colors.panel,borderRadius:24,padding:24,alignItems:'center',gap:12}}><ProfilePhoto userId={session.user.id}/><Text style={[styles.title,{fontSize:30}]}>Athlete profile</Text><Pressable onPress={onEdit} style={{backgroundColor:colors.accent,paddingHorizontal:20,paddingVertical:10,borderRadius:20}}><Text style={{color:colors.ink,fontWeight:'800'}}>Edit profile</Text></Pressable></View><View style={{flexDirection:'row',gap:8}}>{[['Days/week',profile.days],['Minutes',profile.minutes],['Goals',profile.goals?.length||0]].map(([label,value])=><View key={label} style={[styles.card,{flex:1}]}><Text style={[styles.title,{fontSize:24}]}>{value}</Text><Text style={styles.label}>{label}</Text></View>)}</View><View style={[styles.card,{gap:14}]}><Text style={styles.label}>ATHLETE OVERVIEW</Text><View style={{flexDirection:'row',justifyContent:'space-around'}}>{[['scale-outline',profile.weight||'–','kg'],['fitness-outline',workouts.length,'Sessions logged'],['pulse-outline',recoveries.length,'Check-ins']].map(([icon,value,label])=><View key={label} style={{alignItems:'center',gap:6}}><Ionicons name={icon} size={26} color={colors.accent}/><Text style={[styles.title,{fontSize:23}]}>{value}</Text><Text style={styles.label}>{label}</Text></View>)}</View><Text style={styles.muted}>{profile.experience} · {profile.equipment}</Text></View><View style={[styles.card,{gap:12}]}><Text style={styles.label}>LAST 7 DAYS</Text><Text style={[styles.title,{fontSize:32}]}>{weekCount} sessions</Text><View style={{flexDirection:'row',gap:8}}>{Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);const done=workouts.some(l=>l.day===dateKey(d));return <View key={i} style={{flex:1,alignItems:'center',gap:6}}><View style={{width:32,height:32,borderRadius:16,backgroundColor:done?colors.accent:colors.border,alignItems:'center',justifyContent:'center'}}><Ionicons name={done?'checkmark':'remove'} size={18} color={done?colors.background:colors.muted}/></View><Text style={{color:colors.muted,fontSize:10}}>{d.toLocaleDateString(undefined,{weekday:'short'})}</Text></View>})}</View></View><Text style={styles.title}>Your goals</Text><View style={{flexDirection:'row',flexWrap:'wrap',gap:10}}>{(profile.goals||[]).map(g=><View key={g} style={[styles.card,{width:'47%',minHeight:92}]}><Ionicons name={({Muscle:'barbell',Speed:'flash',Power:'rocket',Mobility:'body',Strength:'fitness',Endurance:'heart',Agility:'footsteps',Flexibility:'accessibility'})[g]||'flag'} size={26} color={colors.accent}/><Text style={styles.text}>{g}</Text></View>)}</View><View style={styles.card}><Text style={styles.text}>Appearance</Text><View style={styles.grid}>
 {['light','dark'].map(mode=><Pressable key={mode} accessibilityRole="button" accessibilityState={{selected:appearance===mode}}
  onPress={()=>changeAppearance(mode)} style={[styles.chip,appearance===mode&&styles.selected]}>
  <Ionicons name={mode==='light'?'sunny-outline':'moon-outline'} size={18} color={colors.accent}/>
  <Text style={styles.text}>{mode==='light'?'Light':'Dark'}</Text>
 </Pressable>)}</View></View><View style={styles.card}><Text style={styles.label}>ACCOUNT & TRAINING</Text>{button('Sign out',onLogout)}</View></>}
 {tab==='Workout'&&<><Pressable accessibilityRole="button" style={[styles.card,{flexDirection:'row',alignItems:'center',gap:10}]} onPress={()=>go('Library')}>
 <Ionicons name="library-outline" size={22} color={colors.accent}/>
 <Text style={[styles.text,{flex:1}]}>Browse exercise library</Text>
 <Ionicons name="chevron-forward" size={18} color={colors.muted}/>
 </Pressable><View style={{paddingVertical:10,gap:8}}><Text style={styles.accent}>Training · Session {workout?.day??'—'}</Text><Text style={styles.title}>{workout?.focus||'Choose a session'}</Text><Text style={styles.muted}>{workout?.details.length||0} movements · {workout?.duration||0} min</Text></View><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8}}>{plan.days.map((d,i)=><Pressable key={i} onPress={()=>selectSession(i)} style={{padding:16,borderRadius:16,backgroundColor:selected===i?colors.accent:colors.panel}}><Text style={{fontWeight:'800',color:selected===i?colors.ink:colors.text}}>DAY {d.day}</Text></Pressable>)}</ScrollView>{workout?.details.length>0&&<View style={styles.card}>
 <Pressable accessibilityRole="button" accessibilityState={{expanded:showAgenda}} onPress={()=>setShowAgenda(value=>!value)} style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',minHeight:44,gap:8}}>
  <View style={{flex:1}}><Text style={styles.text}>{showAgenda?'Back to current exercise':'View session lineup'}</Text><Text style={styles.muted}>{loggedCount} of {workout.details.length} logged</Text></View>
  <Ionicons name={showAgenda?'chevron-up':'list-outline'} size={23} color={colors.accent}/>
 </Pressable>
 {showAgenda&&workout.details.map((exercise,index)=>{
  const selected=index===activeExercise;
  const logged=hasLoggedExercise(exercise,completedEntries);
  const movement=useLandingPrep&&exercise.alternative?exercise.alternative:exercise;
  const phase=trainingPhase(exercise);
  const previousPhase=index>0?trainingPhase(workout.details[index-1]):null;
  return <View key={exercise.name}>
   {phase!==previousPhase&&<Text style={[styles.accent,{marginVertical:8}]}>{phase}</Text>}
   <Pressable accessibilityRole="button" accessibilityState={{selected}} onPress={()=>{setActiveExercise(index);setShowAgenda(false)}} style={[styles.choiceRow,selected&&styles.selected,{borderRadius:12}]}>
    <Text style={styles.accent}>{logged?'✓':index+1}</Text>
    <View style={{flex:1,gap:2}}><Text style={styles.text}>{movement.name}</Text><Text style={styles.muted}>{movement.block}</Text></View>
    <Ionicons name="chevron-forward" size={17} color={colors.muted}/>
   </Pressable>
  </View>;
 })}

 </View>}
 {!showAgenda&&workout?.details.slice(activeExercise,activeExercise+1).map(planned=>{const e=useLandingPrep&&planned.alternative?planned.alternative:planned;return <View key={e.name} style={styles.card}><View style={{flexDirection:'row',alignItems:'center',gap:12}}><View style={{width:58,height:58,borderRadius:16,backgroundColor:colors.panel,alignItems:'center',justifyContent:'center'}}><Ionicons name={e.pattern==='aerobic'?'walk-outline':e.pattern==='mobility'?'body-outline':'barbell-outline'} size={32} color={colors.accent}/></View><View style={{flex:1}}><Text style={[styles.title,{fontSize:25}]}>{e.name}</Text><Text style={styles.label}>{trainingPhase(e) || e.pattern}</Text></View></View><Text style={styles.label}>Exercise {activeExercise+1} of {workout.details.length}</Text><ExerciseFootage name={e.name}><ExerciseDemo name={e.name}/></ExerciseFootage><Text style={styles.accent}>{e.suggestion}</Text><Pressable onPress={()=>setExpanded(o=>({...o,[e.name]:!o[e.name]}))}><Text style={styles.muted}>{expanded[e.name]?'Hide technique details':'Show technique details  +'}</Text></Pressable><Text style={styles.muted}>{e.instruction}</Text>{expanded[e.name]&&button('Find technique demonstration (external search)',()=>Linking.openURL('https://www.youtube.com/results?search_query='+encodeURIComponent(e.name+' exercise technique certified coach')).catch(()=>setMsg('Could not open video search')))}{expanded[e.name]&&<Text style={styles.muted}>{advise(e,logs,profile,date())}</Text>}
 {planned.alternative&&<Pressable accessibilityRole="button" disabled={busy} style={styles.card} onPress={()=>setUseLandingPrep(value=>!value)}>
 <Text style={styles.accent}>{useLandingPrep?'Use small squat jumps':'Use no-jump landing practice'}</Text>
 </Pressable>}
 {timed(e)
   ? <Counter label="Minutes" value={entries[e.name]?.minutes} onChange={v=>updateEntry(e.name,'minutes',v)}/>
   : <WorkoutSetEditor entry={entries[e.name]} update={(k,v)=>updateEntry(e.name,k,v)} onRest={()=>startRest(e.restSeconds ?? 90)} styles={styles} disabled={busy} hold={e.block==='Isometrics'} bodyweightOnly={e.pattern==='power'}/>}
 {remaining>0&&<Text style={styles.accent}>Rest · {remaining}s</Text>}
 </View>})}{workout?.details.length>0&&<View style={{flexDirection:'row',gap:10}}>{[-1,1].map(d=><Pressable key={d} disabled={activeExercise+d<0||activeExercise+d>=workout.details.length} onPress={()=>setActiveExercise(i=>i+d)} style={{flex:1,minHeight:54,borderRadius:16,backgroundColor:d===1?colors.accent:colors.panel,opacity:activeExercise+d<0||activeExercise+d>=workout.details.length ? 0.4 : 1,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:8}}><Ionicons name={d===1?'arrow-forward':'arrow-back'} size={20} color={d===1?colors.ink:colors.accent}/><Text style={{fontWeight:'800',color:d===1?colors.ink:colors.text}}>{d===1?'Next':'Previous'}</Text></Pressable>)}</View>}{workout&&!onCoolDown&&<View style={styles.card}><Text style={styles.label}>REST TIMER</Text><Text style={[styles.title,{fontSize:36}]}>{Math.floor(remaining/60)}:{String(remaining%60).padStart(2,'0')}</Text><View style={{flexDirection:'row',gap:12}}>{[60,90,120].map(n=><Pressable key={n} onPress={()=>startRest(n)} style={{flex:1,padding:12,backgroundColor:colors.panel,borderRadius:10}}><Text style={styles.accent}>{n}s</Text></Pressable>)}</View>{button('Reset timer',()=>{setDeadline(0);setRemaining(0)})}</View>}{workout&&<Pressable style={styles.button} onPress={()=>setFinish(v=>!v)}><Text style={styles.buttonText}>{finish?'Continue training':'Done · review session'}</Text></Pressable>}{workout&&finish&&<View style={styles.card}>{[['effort','Workout difficulty',['Comfortable','Challenging','Too hard']],['completed','Completed prescribed work?',['Yes','No']],['pain','Pain or unusual discomfort?',['Yes','No']]].map(([k,label,opts])=><View key={k}><Text style={styles.label}>{label}</Text><View style={styles.grid}>{opts.map(v=><Pressable key={v} style={[styles.chip,feedback[k]===v&&styles.selected]} onPress={()=>setFeedback(o=>({...o,[k]:v}))}><Text style={styles.text}>{v}</Text></Pressable>)}</View></View>)}</View>}{workout&&finish&&button('Save completed session',async()=>{if(!feedback.effort||!feedback.completed||!feedback.pain){setMsg('Complete workout feedback first');return;}if(!hasTraining){setMsg('Log a training set or conditioning exercise before saving.');return;}
 const setHistory=Object.fromEntries(Object.entries(completedEntries).filter(([,entry])=>entry.setDetails).map(([name,entry])=>[name,entry.setDetails]));
 if(await save('workout',{session:workout.day,focus:workout.focus,entries:completedEntries,setHistory,...feedback})){setEntries({});setFinish(false);setUseLandingPrep(false);setActiveExercise(0);setDeadline(0);setRemaining(0);setFeedback({effort:'',completed:'',pain:''})}})}</>}
 {tab==='Library'&&<ExerciseLibrary profile={profile} onBack={()=>go('Workout')}/>}
 {tab==='Nutrition'&&<Nutrition session={session} styles={styles} profile={profile}/>}
 {tab==='Recovery'&&<><View style={{backgroundColor:colors.panel,padding:22,borderRadius:24,gap:8}}><Ionicons name='moon-outline' size={36} color={colors.accent}/><Text style={styles.title}>Daily recovery</Text><Text style={styles.muted}>Check in before your next session.</Text></View>{[['sleep','Sleep hours'],['energy','Energy (1–5)'],['soreness','Soreness (1–5)']].map(([k,l])=>field(l,recovery[k],v=>setRecovery(o=>({...o,[k]:v})) ))}{button('Save check-in',async()=>{const {sleep,energy,soreness}=recovery;if(!sleep.trim()||Number(sleep)<0||Number(sleep)>24||!Number.isFinite(Number(sleep))||![1,2,3,4,5].includes(Number(energy))||![1,2,3,4,5].includes(Number(soreness))){setMsg('Enter sleep hours and ratings from 1 to 5');return;}await save('recovery',{sleep:Number(sleep),energy:Number(energy),soreness:Number(soreness)})})}</>}
 {tab==='Progress'&&<><Text style={styles.title}>Weekly progress</Text>
 <View style={styles.hero}><Text style={styles.label}>LAST 7 DAYS</Text>
 <Text style={styles.title}>{weekCount} workouts logged</Text>
 <Text style={styles.muted}>{plan.days.length} sessions planned per week</Text>
 <Text style={styles.muted}>Meals logged on {mealDays} of 7 days</Text></View>
 <ProgressPhotos userId={session.user.id} styles={styles}/><View style={styles.card}><Text style={styles.label}>HEAVIEST SET PER SESSION (KG)</Text><View style={styles.grid}>{strengthNames.map(n=><Pressable key={n} style={[styles.chip,n===strengthName&&styles.selected]} onPress={()=>setChartExercise(n)}><Text style={styles.text}>{n}</Text></Pressable>)}</View>{points.length?<View style={{flexDirection:'row',alignItems:'flex-end',height:140,gap:5}}>{points.map(p=><View key={p.id} style={{flex:1,alignItems:'center'}}><Text style={styles.label}>{p.kg}</Text><View style={{height:Math.max(3,90*p.kg/Math.max(...points.map(x=>x.kg))),width:'75%',backgroundColor:colors.accent,borderRadius:4}}/><Text style={{color:colors.muted,fontSize:9}}>{p.day.slice(5)}</Text></View>)}</View>:<Text style={styles.muted}>Log weighted exercises to see load history.</Text>}<Text style={styles.muted}>Recorded load, not estimated maximum strength.</Text></View><View style={styles.card}><Text style={styles.label}>SESSIONS · LAST 7 DAYS</Text><View style={{flexDirection:'row',alignItems:'flex-end',height:110,gap:8}}>{Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);const key=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');const count=workouts.filter(l=>l.day===key).length;return <View key={key} style={{flex:1,alignItems:'center',gap:4}}><Text style={styles.label}>{count}</Text><View style={{height:Math.min(72,count*24)+2,width:'70%',backgroundColor:count?colors.accent:colors.border,borderRadius:5}}/><Text style={styles.label}>{d.toLocaleDateString(undefined,{weekday:'short'})}</Text></View>})}</View></View><Text style={styles.text}>{workouts.length} logged sessions · {recoveries.length} check-ins</Text><Text style={styles.muted}>Showing up to 200 recent records.</Text>{logs.map(l=><View key={l.id} style={styles.card}><Text style={styles.label}>{l.day} · {l.kind}</Text><Text style={styles.text}>{l.kind==='meal'?l.payload.name+' · '+l.payload.calories+' kcal':l.kind==='workout'?l.payload.focus:'Sleep '+l.payload.sleep+'h · Energy '+l.payload.energy+'/5'}</Text>{button('Remove record',async()=>{const {error}=await supabase.from('hybrid_logs').delete().eq('id',l.id);if(error)setMsg(error.message);else load()})}</View>)}</>}
 {tab==='Coach'&&<>
  <View style={styles.hero}>
   <View style={{flexDirection:'row',alignItems:'center',gap:12}}>
    <View style={{width:46,height:46,borderRadius:14,backgroundColor:colors.accent,alignItems:'center',justifyContent:'center'}}>
     <Ionicons name="sparkles-outline" size={24} color={colors.ink}/>
    </View>
    <View style={{flex:1}}><Text style={styles.title}>Coach</Text><Text style={styles.muted}>Training, recovery & nutrition</Text></View>
   </View>
  </View>
  <View style={styles.card}>
   <Pressable accessibilityRole="switch" accessibilityState={{checked:personalize,disabled:asking}} disabled={asking}
    onPress={()=>setPersonalize(value=>!value)} style={{flexDirection:'row',alignItems:'center',gap:10,minHeight:46}}>
    <Ionicons name={personalize?'checkbox':'square-outline'} size={24} color={colors.accent}/>
    <View style={{flex:1,gap:3}}>
     <Text style={styles.text}>Use my training data</Text>
     <Text style={styles.muted}>When enabled, Gemini receives your goals and recent training, recovery and nutrition summaries.</Text>
    </View>
   </Pressable>
   <Text style={styles.label}>Questions are sent to Gemini.</Text>
  </View>
  {history.map((item,index)=><View key={index} style={{gap:8}}>
   <View style={{alignSelf:'flex-end',maxWidth:'88%',padding:12,borderRadius:15,backgroundColor:colors.accent}}>
    <Text style={[styles.text,{color:colors.ink}]}>{item.question}</Text>
   </View>
   <View style={styles.card}>
    <View style={{flexDirection:'row',alignItems:'center',gap:8}}>
     <Ionicons name={item.personalized?'person-circle-outline':'sparkles-outline'} size={20} color={colors.accent}/>
     <Text style={styles.label}>{item.personalized?'Based on your logged data':'General guidance'}</Text>
    </View>
    <Text selectable style={[styles.text,{fontWeight:'400',lineHeight:23}]}>{item.answer}</Text>
   </View>
  </View>)}
  <View style={styles.card}>
   <Text style={styles.text}>Ask a question</Text>
   <View style={styles.grid}>{suggestedQuestions.map(([icon,label,prompt])=><Pressable key={prompt} disabled={asking}
    accessibilityRole="button" accessibilityLabel={prompt} onPress={()=>{setQuestion(prompt);setCoachError('')}}
    style={[styles.chip,{minWidth:0,justifyContent:'flex-start',borderRadius:18}]}>
    <Ionicons name={icon} size={17} color={colors.accent}/>
    <Text style={styles.text}>{label}</Text>
   </Pressable>)}</View>
   <View style={{flexDirection:'row',alignItems:'flex-end',gap:8}}>
    <TextInput accessibilityLabel="Ask a training question" style={[styles.input,{flex:1,minHeight:52,maxHeight:120}]} multiline maxLength={1000}
     value={question} onChangeText={setQuestion} placeholder="Ask a training question" placeholderTextColor={colors.muted}/>
    <Pressable accessibilityRole="button" accessibilityLabel={coachError?'Retry sending question':'Send question'} disabled={asking||!question.trim()}
     onPress={ask} style={[styles.button,{margin:0,minHeight:52,width:52,paddingHorizontal:0,opacity:asking||!question.trim()?0.5:1}]}>
     {asking?<ActivityIndicator color={colors.ink}/>:<Ionicons name={coachError?'refresh-outline':'arrow-up'} size={24} color={colors.ink}/>}
    </Pressable>
   </View>
   {coachError?<Text accessibilityLiveRegion="polite" style={styles.muted}>{coachError}</Text>:null}
  </View>
  <View style={styles.card}>
   <Text style={styles.text}>Recovery summary</Text>
   <Text style={styles.muted}>{recoveries.length===0?'Log recovery to see feedback.':recoveries[0].payload.energy<=2||recoveries[0].payload.soreness>=4?'Your latest check-in suggests a lighter day or rest.':'Your latest check-in suggests maintaining a comfortable routine.'}</Text>
   <Pressable accessibilityRole="button" style={[styles.chip,{alignSelf:'flex-start',minWidth:0}]} onPress={()=>go('Recovery')}>
    <Ionicons name="pulse-outline" size={19} color={colors.accent}/><Text style={styles.accent}>Check in</Text>
    <Ionicons name="chevron-forward" size={16} color={colors.accent}/>
   </Pressable>
  </View>
 </>}
 {!!msg&&<Text style={styles.muted}>{msg}</Text>}</ScrollView></Animated.View><View style={styles.navigation}>{nav.map(([t,i,label])=><Pressable key={t} accessibilityRole="tab" accessibilityState={{selected:tab===t||(tab==='Library'&&t==='Workout')}} onPress={()=>go(t)} style={[styles.navItem,tab===t&&styles.navActive]}><Ionicons name={i} size={23} color={tab===t?colors.accent:colors.muted}/><Text style={{fontSize:11,color:tab===t?colors.accent:colors.muted}}>{label}</Text></Pressable>)}</View></View>
}
