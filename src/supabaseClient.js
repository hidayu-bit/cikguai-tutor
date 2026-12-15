// Function: Imports the official Supabase helper function (createClient) from Supabase JS library installed in project (node_modules)
import { createClient } from '@supabase/supabase-js';

// Function: read URL and API key from hidden .env file . For import.meta.env is how Vite/React safely loads environment variables so secret arent hardcoded into GitHub
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Function: create single shared Supabase connection obj name supabase and export it so everytime it talk to db, it wont reconnecting
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Summary: supabaseClient.js initializes and exports a single shared Supabase connection using environment variables from .env, allowing the React app to communicate securely with the database.