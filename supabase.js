import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {createClient} from '@supabase/supabase-js';
export const supabaseUrl='https://osgeutnplzfqfulxrqpl.supabase.co';
const key=process.env.EXPO_PUBLIC_SUPABASE_KEY;
export const supabase=key?createClient(supabaseUrl,key,{auth:{storage:AsyncStorage,autoRefreshToken:true,persistSession:true,detectSessionInUrl:false,flowType:process.env.EXPO_PUBLIC_GOOGLE_SIGN_IN==='true'?'pkce':'implicit'}}):null;
