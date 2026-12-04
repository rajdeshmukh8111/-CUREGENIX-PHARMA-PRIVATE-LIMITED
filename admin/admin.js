
import { supabase } from './supabase.js';

const loginForm = document.getElementById('loginForm');
console.log('CUREGENIX LOGIN JAVASCRIPT LOADED');
const loginButton = document.getElementById('loginButton');
const loginMessage = document.getElementById('loginMessage');

loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    console.log('CUREGENIX LOGIN BUTTON CLICKED');

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    loginButton.disabled = true;
    loginButton.textContent = 'Signing in...';
    loginMessage.textContent = '';

    try {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        });

        if (error) throw error;

        const { data: admin, error: adminError } = await supabase
            .from('admin_users')
            .select('user_id, full_name')
            .eq('user_id', data.user.id)
            .maybeSingle();

        if (adminError) throw adminError;

        if (!admin) {
            await supabase.auth.signOut();
            throw new Error('This account is not authorised as a Curegenix admin.');
        }

        window.location.href = './admin-dashboard.html';

    } catch (error) {
        loginMessage.textContent = error.message;
        loginButton.disabled = false;
        loginButton.innerHTML = 'Sign In <span>→</span>';
    }
});
