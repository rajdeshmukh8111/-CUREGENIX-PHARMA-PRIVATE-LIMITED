
import { supabase } from './supabase.js';

const logoutBtn = document.getElementById('logoutBtn');
const galleryBtn = document.getElementById('galleryBtn');
const productsBtn = document.getElementById('productsBtn');
const message = document.getElementById('dashboardMessage');

async function checkAdminAccess() {
  message.textContent = 'Verifying admin access...';

  const { data: { session }, error: sessionError } =
    await supabase.auth.getSession();

  if (sessionError || !session) {
    window.location.replace('./admin.html');
    return;
  }

  const { data: admin, error } = await supabase
    .from('admin_users')
    .select('full_name')
    .eq('user_id', session.user.id)
    .maybeSingle();

  if (error || !admin) {
    await supabase.auth.signOut();
    window.location.replace('./admin.html');
    return;
  }

  message.textContent = `Welcome, ${admin.full_name}!`;
}

logoutBtn.addEventListener('click', async () => {
  logoutBtn.disabled = true;

  const { error } = await supabase.auth.signOut();

  if (error) {
    message.textContent = 'Logout failed. Please try again.';
    logoutBtn.disabled = false;
    return;
  }

  window.location.replace('./admin.html');
});

galleryBtn.addEventListener('click', () => {
  message.textContent = 'Gallery management will be connected in the next step.';
});

productsBtn.addEventListener('click', () => {
  message.textContent = 'Product management will be connected in the next step.';
});

checkAdminAccess();
