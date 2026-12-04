
import { supabase } from './supabase.js';

const form = document.getElementById('galleryForm');
const message = document.getElementById('galleryMessage');
const galleryList = document.getElementById('galleryList');
const uploadBtn = document.getElementById('uploadBtn');

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const BUCKET = 'curegenix-gallery';

function showMessage(text) {
  message.textContent = text;
}

async function checkAdminAccess() {
  const { data: { session }, error: sessionError } =
    await supabase.auth.getSession();

  if (sessionError || !session) {
    window.location.replace('./admin.html');
    return false;
  }

  const { data: admin, error } = await supabase
    .from('admin_users')
    .select('full_name')
    .eq('user_id', session.user.id)
    .maybeSingle();

  if (error || !admin) {
    await supabase.auth.signOut();
    window.location.replace('./admin.html');
    return false;
  }

  showMessage(`Welcome, ${admin.full_name}!`);
  return true;
}

async function loadGallery() {
  galleryList.textContent = 'Loading gallery...';

  const { data, error } = await supabase
    .from('gallery_items')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) {
    galleryList.textContent = 'Could not load gallery images.';
    console.error(error);
    return;
  }

  galleryList.replaceChildren();

  if (!data || data.length === 0) {
    galleryList.textContent = 'No gallery images uploaded yet.';
    return;
  }

  data.forEach((item) => {
    const card = document.createElement('article');
    const image = document.createElement('img');
    const title = document.createElement('h3');
    const description = document.createElement('p');
    const status = document.createElement('p');
    const publishBtn = document.createElement('button');
    const deleteBtn = document.createElement('button');

    const { data: imageData } = supabase.storage
      .from(BUCKET)
      .getPublicUrl(item.image_path);

    image.src = imageData.publicUrl;
    image.alt = item.alt_text || item.title || 'Gallery image';
    image.style.maxWidth = '220px';
    image.style.height = 'auto';

    title.textContent = item.title;
    description.textContent = item.description || '';
    status.textContent = item.is_published ? 'Published' : 'Unpublished';

    publishBtn.type = 'button';
    publishBtn.textContent = item.is_published ? 'Unpublish' : 'Publish';

    publishBtn.addEventListener('click', async () => {
      publishBtn.disabled = true;

      const { error } = await supabase
        .from('gallery_items')
        .update({ is_published: !item.is_published })
        .eq('id', item.id);

      if (error) {
        alert('Could not update image status.');
        console.error(error);
        publishBtn.disabled = false;
        return;
      }

      await loadGallery();
    });

    deleteBtn.type = 'button';
    deleteBtn.textContent = 'Delete';

    deleteBtn.addEventListener('click', async () => {
      const confirmed = window.confirm(
        `Are you sure you want to delete "${item.title}"?`
      );

      if (!confirmed) return;

      deleteBtn.disabled = true;

      const { error: deleteError } = await supabase
        .from('gallery_items')
        .delete()
        .eq('id', item.id);

      if (deleteError) {
        alert('Could not delete the gallery record.');
        console.error(deleteError);
        deleteBtn.disabled = false;
        return;
      }

      const { error: storageError } = await supabase.storage
        .from(BUCKET)
        .remove([item.image_path]);

      if (storageError) {
        alert('Gallery record deleted, but the image file could not be removed.');
        console.error(storageError);
      }

      await loadGallery();
    });

    card.style.border = '1px solid #ccc';
    card.style.padding = '15px';
    card.style.marginBottom = '15px';

    card.append(
      image,
      title,
      description,
      status,
      publishBtn,
      deleteBtn
    );

    galleryList.appendChild(card);
  });
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const title = document.getElementById('imageTitle').value.trim();
  const description = document.getElementById('imageDescription').value.trim();
  const category = document.getElementById('imageCategory').value.trim();
  const file = document.getElementById('galleryImage').files[0];
  const isPublished = document.getElementById('publishImage').checked;

  if (!title || !file) {
    showMessage('Please enter a title and choose an image.');
    return;
  }

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

  if (!allowedTypes.includes(file.type)) {
    showMessage('Please choose a JPG, PNG, or WEBP image.');
    return;
  }

  if (file.size > MAX_FILE_SIZE) {
    showMessage('Image must be smaller than 5 MB.');
    return;
  }

  uploadBtn.disabled = true;
  showMessage('Uploading image...');

  const extension = file.name.split('.').pop().toLowerCase();
  const filePath = `${crypto.randomUUID()}.${extension}`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(filePath, file, {
      contentType: file.type,
      upsert: false
    });

  if (uploadError) {
    showMessage('Image upload failed. Please try again.');
    console.error(uploadError);
    uploadBtn.disabled = false;
    return;
  }

  const { error: insertError } = await supabase
    .from('gallery_items')
    .insert({
      title,
      description,
      category,
      image_path: filePath,
      alt_text: title,
      is_published: isPublished,
      sort_order: 0
    });

  if (insertError) {
    await supabase.storage.from(BUCKET).remove([filePath]);

    showMessage('Image uploaded, but saving its details failed.');
    console.error(insertError);
    uploadBtn.disabled = false;
    return;
  }

  form.reset();
  showMessage('Gallery image uploaded successfully!');
  uploadBtn.disabled = false;

  await loadGallery();
});

document.getElementById('backBtn').addEventListener('click', () => {
  window.location.href = './admin-dashboard.html';
});

async function startGallery() {
  const authorised = await checkAdminAccess();

  if (authorised) {
    await loadGallery();
  }
}

startGallery();
