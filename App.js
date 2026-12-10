import { useTheme, ThemeProvider } from './theme';
import React,{useEffect,useState} from 'react';
import {StatusBar,ScrollView,View,Text,TextInput,Pressable} from 'react-native';
import {SafeAreaView,SafeAreaProvider} from 'react-native-safe-area-context';
import Dashboard from './Dashboard';
import {supabase} from './supabase';
import {Ionicons} from '@expo/vector-icons';
const {buildPlan}=require('./engine');
const goals=['Muscle','Speed','Power','Mobility','Strength','Endurance','Agility','Flexibility'];
const initial={age:'',height:'',heightUnit:'cm',feet:'',inches:'',weight:'',experience:'',jumpExperience:'',restriction:'',goals:[],days:4,minutes:45,equipment:'',baseline:{}};
function Training({session,onLogout}){
 const {styles,colors}=useTheme();
 const [saving,setSaving]=useState(false);
 const [p,setP]=useState(initial),[step,setStep]=useState(0),[ready,setReady]=useState(false),[error,setError]=useState('');
 useEffect(()=>{let active=true;supabase.from('hybrid_profiles').select('profile,step').eq('user_id',session.user.id).maybeSingle().then(({data,error})=>{if(!active)return;if(error){setError(error.message);return;}if(data){setP({...initial,...data.profile});setStep(Math.max(0,Math.min(5,Number(data.step)||0)))}setReady(true)});return()=>{active=false}},[session.user.id]);
 const change=(k,v)=>setP(old=>({...old,[k]:v}));
 const next=async()=>{if(saving)return;setSaving(true);const s=Math.min(step+1,5);try{const {error}=await supabase.from('hybrid_profiles').upsert({user_id:session.user.id,profile:p,step:s,updated_at:new Date().toISOString()});if(error)throw error;setStep(s);setError('')}catch{setError('Could not save. Try again.')}finally{setSaving(false)}};
 const choice=(label,selected,onPress)=><Pressable key={label} accessibilityRole="button" accessibilityState={{selected}} onPress={onPress} style={[styles.chip,selected&&styles.selected]}><Text style={[styles.text,selected&&styles.accent]}>{label}</Text>{selected&&<Ionicons name="checkmark" color={colors.accent} size={18}/>}</Pressable>;
 const field=(label,k)=><View key={k}><Text style={styles.label}>{label}</Text><TextInput style={styles.input} keyboardType="decimal-pad" value={p[k]} onChangeText={v=>change(k,v)} placeholder="Enter value" placeholderTextColor="#929B92"/></View>;
 const valid=step===1?Number(p.age)>=18&&Number(p.age)<=100&&(p.heightUnit==='cm'?Number(p.height)>0:Number(p.feet)>0&&Number(p.inches)>=0&&Number(p.inches)<12)&&Number(p.weight)>0&&!!p.experience&&!!p.restriction:step===2?p.goals.length<=5:step===3?!!p.equipment:true;
 const plan=buildPlan({...p,heightCm:p.heightUnit==='cm'?Number(p.height):Number(p.feet)*30.48+Number(p.inches)*2.54});
 const headings=['Built to perform.','Your starting point','What else matters to you?','Make it realistic.','Know your baseline.','Your training overview'];
 if(!ready)return <SafeAreaView style={styles.root}><Text style={styles.text}>{error||'Loading…'}</Text><Pressable onPress={onLogout}><Text style={styles.accent}>Sign out</Text></Pressable></SafeAreaView>;
 if(step===5)return <SafeAreaView style={styles.root}><Dashboard session={session} styles={styles} plan={plan} profile={p} onEdit={()=>setStep(1)} onLogout={onLogout}/></SafeAreaView>;
 return <SafeAreaView style={styles.root}><View style={styles.header}><Pressable accessibilityLabel="Go back" onPress={()=>setStep(s=>Math.max(0,s-1))}><Ionicons name="chevron-back" size={24} color={colors.text}/></Pressable><Text style={styles.brand}>HYBRID.AI</Text><Pressable onPress={onLogout}><Text style={styles.label}>Sign out</Text></Pressable></View><ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled"><View style={{flexDirection:'row',gap:5,marginTop:8}}>{Array.from({length:5},(_,i)=><View key={i} style={{flex:1,height:4,borderRadius:4,backgroundColor:i<=step?colors.accent:colors.border}}/>)}</View><Text style={styles.label}>STEP {step+1} OF 5</Text><Text style={styles.title}>{headings[step]}</Text>
 {step===0&&<><Text style={styles.muted}>Build muscle. Move better. Get faster.</Text>{[['Strength + physique','barbell'],['Speed + power','flash'],['Mobility + recovery','body']].map(([x,icon])=><View key={x} style={[styles.card,{flexDirection:'row',alignItems:'center',gap:16}]}><Ionicons name={icon} size={32} color={colors.accent}/><Text style={styles.text}>{x}</Text></View>)}</>}
 {step===1&&<>{field('Age (18+)', 'age')}<Text style={styles.label}>Height unit</Text><View style={styles.grid}>{['cm','ft/in'].map(x=>choice(x,p.heightUnit===x,()=>change('heightUnit',x)))}</View>{p.heightUnit==='cm'?field('Height (cm)','height'):<>{field('Feet','feet')}{field('Inches','inches')}</>}{field('Weight (kg)','weight')}<Text style={styles.label}>Training experience</Text><View style={styles.grid}>{['Beginner','Intermediate','Advanced'].map(x=>choice(x,p.experience===x,()=>change('experience',x)))}</View><Text style={styles.label}>Do you regularly practice jump-and-landing drills?</Text><View style={styles.grid}>{choice('Yes, regularly',p.jumpExperience==='regular',()=>change('jumpExperience','regular'))}{choice('New or unsure',p.jumpExperience==='new',()=>change('jumpExperience','new'))}</View><Text style={styles.label}>Pain, injury or medical restriction affecting exercise?</Text><View style={styles.grid}>{['Yes','No','Unsure'].map(x=>choice(x,p.restriction===x,()=>change('restriction',x)))}</View><Text style={styles.muted}>Prototype for adults. If yes or unsure, seek appropriate professional guidance before testing.</Text></>}
 {step===2&&<><Text style={styles.muted}>Every plan builds muscle and athleticism. Optionally pick up to five areas you’d like extra practice with.</Text><View style={styles.grid}>{goals.map(x=>choice(x,p.goals.includes(x),()=>change('goals',p.goals.includes(x)?p.goals.filter(y=>y!==x):p.goals.length<5?[...p.goals,x]:p.goals)))}</View><Text style={styles.label}>{p.goals.length} of 5 selected</Text></>}
 {step===3&&<>{[
  ['Training days','days',[2,3,4,5]],
  ['Time per workout','minutes',[30,45,60,75,90,120]],
  ['Training setup','equipment',['Gym','Home','None']],
 ].map(([label,k,options])=><View key={k} style={{gap:8}}>
  <Text style={styles.label}>{label}</Text>
  <View style={k==='minutes'?styles.grid:styles.choiceList}>
   {options.map((value,index)=>{
    const selected=p[k]===value;
    if(k==='minutes')return choice(value+' min',selected,()=>change(k,value));
    const title=k==='days'?value+' days a week':value==='None'?'Bodyweight only':value==='Home'?'Home setup':'Gym access';
    const description=k==='equipment'?{Gym:'Gym machines and free weights',Home:'Space for at-home training',None:'Exercises using your own bodyweight'}[value]:null;
    return <Pressable key={value} accessibilityRole="radio" accessibilityState={{checked:selected}} onPress={()=>change(k,value)}
     style={[styles.choiceRow,index>0&&{borderTopWidth:1,borderColor:colors.border},selected&&styles.selected]}>
     <View style={{flex:1,gap:3}}><Text style={styles.text}>{title}</Text>{description&&<Text style={styles.muted}>{description}</Text>}</View>
     <Ionicons name={selected?'checkmark-circle':'ellipse-outline'} size={23} color={selected?colors.accent:colors.muted}/>
    </Pressable>;
   })}
  </View>
 </View>)}</>}
 {step===4&&<><Text style={styles.muted}>Optional existing measurements only. No new physical tests required in this prototype.</Text>{['Push-ups (reps)','20m sprint (seconds)','Broad jump (cm)','Single-leg balance (seconds)'].map(k=><View key={k}><Text style={styles.label}>{k}</Text><TextInput style={styles.input} keyboardType="decimal-pad" value={p.baseline[k]||''} onChangeText={v=>change('baseline',{...p.baseline,[k]:v})}/></View>)}</>}
 {error?<Text style={styles.text}>{error}</Text>:null}</ScrollView>{step<5&&<Pressable accessibilityRole="button" disabled={!valid||saving} onPress={next} style={[styles.button,!valid&&{opacity:.4}]}><Text style={styles.buttonText}>{saving?'Saving…':step===0?'Build my profile':step===4?'View draft':'Continue'}</Text></Pressable>}</SafeAreaView>;
}

function AuthApp(){
 const {styles,colors}=useTheme();
 const [session,setSession]=useState(null),[loading,setLoading]=useState(true),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[mode,setMode]=useState('login'),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);
 useEffect(()=>{if(!supabase){setLoading(false);return;}let active=true;supabase.auth.getSession().then(({data,error})=>{if(active){setSession(data.session);if(error)setMessage(error.message);setLoading(false)}});const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,s)=>{if(active)setSession(s)});return()=>{active=false;subscription.unsubscribe()}},[]);
 const submit=async()=>{if(!supabase||busy)return;setBusy(true);setMessage('');try{const credentials={email:email.trim(),password};const {data,error}=mode==='login'?await supabase.auth.signInWithPassword(credentials):await supabase.auth.signUp(credentials);if(error)throw error;if(!data.session)setMessage('Check your email to confirm your account, then return to sign in.');setPassword('')}catch(e){setMessage(e.message)}finally{setBusy(false)}};
 if(loading)return <SafeAreaView style={styles.root}><Text style={styles.text}>Loading…</Text></SafeAreaView>;
 if(session)return <Training key={session.user.id} session={session} onLogout={async()=>{const {error}=await supabase.auth.signOut();if(error)setMessage(error.message)}}/>;
 return <SafeAreaView style={styles.root}><ScrollView contentContainerStyle={[styles.content,{paddingTop:64}]} keyboardShouldPersistTaps="handled"><View style={styles.hero}><Ionicons name="flash" size={30} color={colors.accent}/><Text style={styles.brand}>HYBRID.AI</Text><Text style={styles.title}>{mode==='login'?'Welcome back.':'Build your athlete profile.'}</Text></View><Text style={styles.label}>Email</Text><TextInput style={styles.input} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false}/><Text style={styles.label}>Password</Text><TextInput style={styles.input} value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none"/><Pressable style={[styles.button,{margin:0},(!supabase||busy||!email.trim()||password.length<6)&&{opacity:.4}]} disabled={!supabase||busy||!email.trim()||password.length<6} onPress={submit}><Text style={styles.buttonText}>{busy?'Please wait…':mode==='login'?'Sign in':'Create account'}</Text></Pressable><Pressable onPress={()=>{setMode(mode==='login'?'signup':'login');setMessage('')}}><Text style={styles.accent}>{mode==='login'?'New here? Create account':'Already registered? Sign in'}</Text></Pressable><Text style={styles.muted}>{!supabase?'Missing EXPO_PUBLIC_SUPABASE_KEY in local .env.':message}</Text></ScrollView></SafeAreaView>;
}

export default function App(){return <SafeAreaProvider><ThemeProvider><AppContent/></ThemeProvider></SafeAreaProvider>}
function AppContent(){
 const {appearance, colors}=useTheme();
 return <><StatusBar barStyle={appearance==='dark'?'light-content':'dark-content'} backgroundColor={colors.background}/><AuthApp/></>;
}
