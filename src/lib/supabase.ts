import { createClient } from '@supabase/supabase-js';


// Initialize database client
const supabaseUrl = 'https://avmcpcplbnlrvqfevjss.databasepad.com';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6ImRkZTRiNTcxLTA0OTgtNDdjMy1iNTJmLWEzMzg5NjE2ZDU5MSJ9.eyJwcm9qZWN0SWQiOiJhdm1jcGNwbGJubHJ2cWZldmpzcyIsInJvbGUiOiJhbm9uIiwiaWF0IjoxNzY5NTY0NTcxLCJleHAiOjIwODQ5MjQ1NzEsImlzcyI6ImZhbW91cy5kYXRhYmFzZXBhZCIsImF1ZCI6ImZhbW91cy5jbGllbnRzIn0.Ujj89AUVwBnYCb9AKhCEvg7aS0Q3RSbtrOBSfyYkTcE';
const supabase = createClient(supabaseUrl, supabaseKey);


export { supabase };