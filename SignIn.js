import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { supabase, supabaseUrl } from './supabase';
import { useTheme } from './theme';

const googleEnabled = process.env.EXPO_PUBLIC_GOOGLE_SIGN_IN === 'true';
const callback = 'hybridai://auth/callback';

export default function SignIn({ initialMessage }) {
  const { styles, colors } = useTheme();
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState('');
  const [message, setMessage] = useState(initialMessage || '');
  const exchanging = useRef(false);
  const signingUp = mode === 'signup';
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) && password.length >= (signingUp ? 8 : 1);

  useEffect(() => {
    if (!googleEnabled || !supabase || Platform.OS === 'web') return;
    let active = true;
    async function receive(url) {
      if (!active || exchanging.current || typeof url !== 'string') return;
      const parsed = new URL(url);
      if (parsed.protocol !== 'hybridai:' || parsed.host !== 'auth' || parsed.pathname !== '/callback') return;
      const code = parsed.searchParams.get('code');
      if (!code || parsed.searchParams.has('error')) {
        setBusy('');
        setMessage('Google sign-in didn’t finish. Please try again.');
        return;
      }
      exchanging.current = true;
      setBusy('google');
      try {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) throw error;
      } catch {
        if (active) setMessage('Google sign-in couldn’t be verified. Please start again.');
      } finally {
        exchanging.current = false;
        if (active) setBusy('');
      }
    }
    const handle = url => receive(url).catch(() => {});
    const listener = Linking.addEventListener('url', ({ url }) => handle(url));
    Linking.getInitialURL().then(handle).catch(() => {});
    return () => { active = false; listener.remove(); };
  }, []);

  async function submit() {
    if (!supabase || busy || !valid) return;
    setBusy('email');
    setMessage('');
    try {
      const credentials = { email: email.trim(), password };
      const { data, error } = await (signingUp ? supabase.auth.signUp(credentials) : supabase.auth.signInWithPassword(credentials));
      if (error) throw error;
      if (!data.session) setMessage('Check your email to confirm your account, then sign in here.');
      setPassword('');
    } catch (error) {
      setMessage(error.message || 'Sign-in didn’t finish. Please try again.');
    } finally {
      setBusy('');
    }
  }

  async function signInWithGoogle() {
    if (!googleEnabled || !supabase || busy) return;
    setMessage('');
    const crypto = globalThis.crypto;
    if (Platform.OS === 'web' || !crypto?.getRandomValues || !crypto?.subtle?.digest || typeof TextEncoder === 'undefined') {
      setMessage('Google sign-in needs a Hybrid.ai build with secure OAuth support. You can use email here.');
      return;
    }
    setBusy('google');
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google', options: { redirectTo: callback, skipBrowserRedirect: true },
      });
      if (error || !data?.url) throw error || new Error('Missing sign-in URL');
      const url = new URL(data.url);
      if (url.origin !== new URL(supabaseUrl).origin || url.searchParams.get('code_challenge_method')?.toLowerCase() !== 's256') {
        throw new Error('Secure sign-in unavailable');
      }
      await Linking.openURL(data.url);
    } catch {
      setMessage('Google sign-in couldn’t start. You can try again or sign in with email.');
    } finally {
      if (!exchanging.current) setBusy('');
    }
  }

  return <SafeAreaView style={styles.root}>
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.content,{flexGrow:1,justifyContent:'center',gap:20}]}>
        <View style={{gap:9}}>
          <View style={{flexDirection:'row',alignItems:'center',gap:8}}>
            <Ionicons name="flash" size={23} color={colors.accent}/><Text style={styles.brand}>HYBRID.AI</Text>
          </View>
          <Text style={[styles.title,{fontSize:38}]}>{signingUp?'Create your account':'Welcome back'}</Text>
          <Text style={styles.muted}>{signingUp?'Set up your training profile after signing up.':'Sign in to pick up where you left off.'}</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.label}>Email</Text>
          <TextInput accessibilityLabel="Email" style={styles.input} value={email} onChangeText={setEmail}
            keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" editable={!busy}/>
          <Text style={styles.label}>Password</Text>
          <View style={{flexDirection:'row',alignItems:'center',gap:8}}>
            <TextInput accessibilityLabel="Password" style={[styles.input,{flex:1}]} value={password} onChangeText={setPassword}
              secureTextEntry={!visible} autoCapitalize="none" autoComplete={signingUp?'new-password':'current-password'}
              autoCorrect={false} editable={!busy} returnKeyType="go" onSubmitEditing={submit}/>
            <Pressable accessibilityRole="button" accessibilityLabel={visible?'Hide password':'Show password'} onPress={()=>setVisible(value=>!value)}
              style={{width:44,height:44,alignItems:'center',justifyContent:'center'}}>
              <Ionicons name={visible?'eye-off-outline':'eye-outline'} size={22} color={colors.muted}/>
            </Pressable>
          </View>
          {signingUp?<Text style={styles.muted}>Use at least 8 characters.</Text>:null}
          <Pressable accessibilityRole="button" disabled={!supabase||Boolean(busy)||!valid} onPress={submit}
            style={[styles.button,{margin:0,opacity:!supabase||busy||!valid?0.45:1}]}>
            {busy==='email'?<ActivityIndicator color={colors.ink}/>:<Text style={styles.buttonText}>{signingUp?'Create account':'Sign in'}</Text>}
          </Pressable>
          {googleEnabled&&supabase&&Platform.OS!=='web'?<Pressable accessibilityRole="button" disabled={Boolean(busy)} onPress={signInWithGoogle}
            style={[styles.card,{minHeight:52,flexDirection:'row',alignItems:'center',justifyContent:'center'}]}>
            {busy==='google'?<ActivityIndicator color={colors.accent}/>:<><Ionicons name="logo-google" size={20} color={colors.accent}/><Text style={styles.text}>Continue with Google</Text></>}
          </Pressable>:null}
          {message?<Text accessibilityLiveRegion="polite" style={styles.muted}>{message}</Text>:null}
          {!supabase?<Text style={styles.muted}>Sign-in configuration is missing.</Text>:null}
        </View>
        <Pressable accessibilityRole="button" disabled={Boolean(busy)} onPress={()=>{setMode(signingUp?'login':'signup');setMessage('');setPassword('');setVisible(false);}}
          style={{alignItems:'center',justifyContent:'center',minHeight:44}}>
          <Text style={styles.accent}>{signingUp?'Already have an account? Sign in':'New to Hybrid.ai? Create an account'}</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  </SafeAreaView>;
}
