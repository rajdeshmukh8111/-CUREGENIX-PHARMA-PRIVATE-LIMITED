
import { supabase } from './supabase.js';

const form = document.getElementById('productForm');
const message = document.getElementById('productMessage');
const productList = document.getElementById('productList');
const saveBtn = document.getElementById('saveProductBtn');

const BUCKET = 'curegenix-gallery';
const MAX_FILE_SIZE = 5 * 1024 * 1024;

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

async function loadProducts() {
  productList.textContent = 'Loading products...';

  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) {
    productList.textContent = 'Could not load products.';
    console.error(error);
    return;
  }

  productList.replaceChildren();

  if (!data || data.length === 0) {
    productList.textContent = 'No products added yet.';
    return;
  }

  data.forEach((product) => {
    const card = document.createElement('article');
    const title = document.createElement('h3');
    const details = document.createElement('p');
    const description = document.createElement('p');
    const status = document.createElement('p');
    const publishBtn = document.createElement('button');
    const deleteBtn = document.createElement('button');

    title.textContent = product.product_name;

    details.textContent = [
      product.product_code,
      product.generic_name,
      product.category,
      product.dosage_form,
      product.strength,
      product.pack_size
    ].filter(Boolean).join(' | ');

    description.textContent = product.description || '';

    status.textContent = product.is_published
      ? 'Published'
      : 'Unpublished';

    if (product.image_path) {
      const image = document.createElement('img');

      const { data: imageData } = supabase.storage
        .from(BUCKET)
        .getPublicUrl(product.image_path);

      image.src = imageData.publicUrl;
      image.alt = product.product_name;
      image.style.maxWidth = '180px';
      image.style.height = 'auto';

      card.appendChild(image);
    }

    publishBtn.type = 'button';
    publishBtn.textContent = product.is_published
      ? 'Unpublish'
      : 'Publish';

    publishBtn.addEventListener('click', async () => {
      publishBtn.disabled = true;

      const { error } = await supabase
        .from('products')
        .update({ is_published: !product.is_published })
        .eq('id', product.id);

      if (error) {
        alert('Could not update product status.');
        console.error(error);
        publishBtn.disabled = false;
        return;
      }

      await loadProducts();
    });

    deleteBtn.type = 'button';
    deleteBtn.textContent = 'Delete';

    deleteBtn.addEventListener('click', async () => {
      if (!window.confirm(
        `Delete "${product.product_name}" permanently?`
      )) return;

      deleteBtn.disabled = true;

      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', product.id);

      if (error) {
        alert('Could not delete product.');
        console.error(error);
        deleteBtn.disabled = false;
        return;
      }

      if (product.image_path) {
        const { error: storageError } = await supabase.storage
          .from(BUCKET)
          .remove([product.image_path]);

        if (storageError) {
          alert('Product deleted, but its image file could not be removed.');
          console.error(storageError);
        }
      }

      await loadProducts();
    });

    card.style.border = '1px solid #ccc';
    card.style.padding = '15px';
    card.style.marginBottom = '15px';

    card.append(
      title,
      details,
      description,
      status,
      publishBtn,
      deleteBtn
    );

    productList.appendChild(card);
  });
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const productName =
    document.getElementById('productName').value.trim();

  const productCode =
    document.getElementById('productCode').value.trim();

  const genericName =
    document.getElementById('genericName').value.trim();

  const category =
    document.getElementById('productCategory').value.trim();

  const dosageForm =
    document.getElementById('dosageForm').value.trim();

  const strength =
    document.getElementById('strength').value.trim();

  const packSize =
    document.getElementById('packSize').value.trim();

  const description =
    document.getElementById('productDescription').value.trim();

  const file =
    document.getElementById('productImage').files[0];

  const isPublished =
    document.getElementById('publishProduct').checked;

  if (!productName) {
    showMessage('Please enter a product name.');
    return;
  }

  const allowedTypes = [
    'image/jpeg',
    'image/png',
    'image/webp'
  ];

  if (file && !allowedTypes.includes(file.type)) {
    showMessage('Please choose a JPG, PNG, or WEBP image.');
    return;
  }

  if (file && file.size > MAX_FILE_SIZE) {
    showMessage('Image must be smaller than 5 MB.');
    return;
  }

  saveBtn.disabled = true;
  showMessage('Saving product...');

  let imagePath = null;

  if (file) {
    const extension = file.name.split('.').pop().toLowerCase();
    imagePath = `products/${crypto.randomUUID()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(imagePath, file, {
        contentType: file.type,
        upsert: false
      });

    if (uploadError) {
      showMessage('Product image upload failed.');
      console.error(uploadError);
      saveBtn.disabled = false;
      return;
    }
  }

  const { error: insertError } = await supabase
    .from('products')
    .insert({
      product_name: productName,
      product_code: productCode || null,
      generic_name: genericName || null,
      category: category || null,
      dosage_form: dosageForm || null,
      strength: strength || null,
      pack_size: packSize || null,
      description: description || null,
      image_path: imagePath,
      is_published: isPublished,
      sort_order: 0
    });

  if (insertError) {
    if (imagePath) {
      await supabase.storage.from(BUCKET).remove([imagePath]);
    }

    showMessage('Could not save product details.');
    console.error(insertError);
    saveBtn.disabled = false;
    return;
  }

  form.reset();
  showMessage('Product saved successfully!');
  saveBtn.disabled = false;

  await loadProducts();
});

document.getElementById('backBtn').addEventListener('click', () => {
  window.location.href = './admin-dashboard.html';
});

async function startProducts() {
  const authorised = await checkAdminAccess();

  if (authorised) {
    await loadProducts();
  }
}

startProducts();
