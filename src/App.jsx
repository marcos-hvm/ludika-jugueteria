import React, { useState, useEffect } from 'react';
import {
  ShoppingCart,
  Search,
  MessageCircle,
  Plus,
  Minus,
  X,
  Tag,
  ShieldCheck,
  Store,
  Trash2,
  PackagePlus,
  Printer,
  Edit3,
  Check,
  LogOut,
  FolderPlus,
  Eraser
} from 'lucide-react';
import { supabase } from './lib/supabase';

const FALLBACK_PRODUCTS = [
  {
    id: 'demo-1',
    name: 'Robot Explorador Alfa',
    description: 'Robot articulado con luces LED, sensores de movimiento y sonidos interactivos.',
    price: 1599,
    sale_price: 1299,
    is_on_sale: true,
    category: 'Figuras de Acción',
    image_url: 'https://images.unsplash.com/photo-1535378917042-10a22c95931a?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'demo-2',
    name: 'Bloques Creativos Castle',
    description: 'Set de 350 piezas de construcción en colores vivos para estimular la imaginación.',
    price: 899,
    sale_price: null,
    is_on_sale: false,
    category: 'Construcción',
    image_url: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'demo-3',
    name: 'Oso de Peluche Clásico',
    description: 'Peluche hipoalergénico ultra suave de 45 cm, ideal para regalo.',
    price: 650,
    sale_price: 499,
    is_on_sale: true,
    category: 'Peluches',
    image_url: 'https://images.unsplash.com/photo-1559454403-b8fb88521f11?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'demo-4',
    name: 'Kit Científico Solar',
    description: 'Arma 6 modelos distintos impulsados 100% por energía solar sin baterías.',
    price: 780,
    sale_price: null,
    is_on_sale: false,
    category: 'Educativos',
    image_url: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=600&auto=format&fit=crop&q=80'
  }
];

const WHATSAPP_NUMBER = '5215578841915';
const DEFAULT_CATEGORIES = ['Figuras de Acción', 'Construcción', 'Educativos', 'Peluches'];

function chunkProducts(items, size = 4) {
  const chunks = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}

// Comprime y redimensiona automáticamente cualquier foto (incluyendo AVIF, PNG, WEBP, JPG) antes de subirla
function compressImage(file, maxWidth = 1200, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const reader = new FileReader();

    reader.onload = (e) => {
      img.src = e.target.result;
    };
    reader.onerror = () => reject(new Error('No se pudo leer el archivo de imagen seleccionado.'));

    img.onload = () => {
      try {
        const scale = Math.min(1, maxWidth / (img.width || maxWidth));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round((img.width || maxWidth) * scale));
        canvas.height = Math.max(1, Math.round((img.height || maxWidth) * scale));

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              return reject(new Error('El navegador no pudo convertir esta imagen a JPEG.'));
            }
            const compressedFile = new File([blob], `${Date.now()}.jpg`, {
              type: 'image/jpeg'
            });
            resolve(compressedFile);
          },
          'image/jpeg',
          quality
        );
      } catch (err) {
        reject(err);
      }
    };

    reader.onerror = () => reject(new Error('Error al cargar la imagen para optimizarla.'));
    reader.readAsDataURL(file);
  });
}

const EMPTY_FORM = {
  name: '',
  description: '',
  price: '',
  sale_price: '',
  category: 'Figuras de Acción',
  image_url: '',
  is_on_sale: false
};

export default function App() {
  const [currentView, setCurrentView] = useState('catalog');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todo');
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Autenticación real con Supabase Auth
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Formulario de alta / edición
  const [editingId, setEditingId] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [formData, setFormData] = useState(EMPTY_FORM);

  const hasSupabaseConfig =
    Boolean(import.meta.env.VITE_SUPABASE_URL) &&
    Boolean(import.meta.env.VITE_SUPABASE_ANON_KEY) &&
    !String(import.meta.env.VITE_SUPABASE_URL).includes('tu-proyecto');

  const filterBarCategories = ['Todo', ...categories];

  const fetchProducts = async () => {
    setLoadingProducts(true);
    if (!hasSupabaseConfig) {
      setProducts(FALLBACK_PRODUCTS);
      setLoadingProducts(false);
      return;
    }

    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error al cargar productos:', error.message);
      setProducts(FALLBACK_PRODUCTS);
    } else {
      const loaded = data || [];
      setProducts(loaded);
      const fromProducts = loaded.map((p) => p.category).filter(Boolean);
      if (fromProducts.length > 0) {
        setCategories((prev) => Array.from(new Set([...prev, ...fromProducts])));
      }
    }
    setLoadingProducts(false);
  };

  useEffect(() => {
    fetchProducts();

    if (!hasSupabaseConfig) return;

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => listener.subscription.unsubscribe();
  }, [hasSupabaseConfig]);

  const handleAddCategory = (e) => {
    e.preventDefault();
    const clean = newCategoryName.trim();
    if (!clean) return;
    if (!categories.some((c) => c.toLowerCase() === clean.toLowerCase())) {
      setCategories((prev) => [...prev, clean]);
    }
    setFormData((prev) => ({ ...prev, category: clean }));
    setNewCategoryName('');
  };

  const handleDeleteCategory = (catToDelete) => {
    if (!window.confirm(`¿Borrar la categoría "${catToDelete}"?`)) return;
    const remaining = categories.filter((c) => c !== catToDelete);
    setCategories(remaining);

    if (selectedCategory === catToDelete) {
      setSelectedCategory('Todo');
    }
    if (formData.category === catToDelete) {
      setFormData((prev) => ({
        ...prev,
        category: remaining[0] || ''
      }));
    }
  };

  const clearSelectedFile = () => {
    setImageFile(null);
    setFileInputKey((prev) => prev + 1);
  };

  const resetFormAndCancelEdit = () => {
    setEditingId(null);
    setImageFile(null);
    setFileInputKey((prev) => prev + 1);
    setFormData({
      ...EMPTY_FORM,
      category: categories[0] || ''
    });
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (product.description || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'Todo' || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const printablePages = chunkProducts(filteredProducts, 4);

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (id, delta) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id === id) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const cartTotal = cart.reduce(
    (sum, item) => sum + (item.is_on_sale && item.sale_price ? item.sale_price : item.price) * item.quantity,
    0
  );

  const orderSingleWhatsApp = (product) => {
    const finalPrice = product.is_on_sale && product.sale_price ? product.sale_price : product.price;
    const message = `¡Hola Ludika! Me interesa pedir este juguete:\n\n• *${product.name}* (${product.category})\n• Precio: *$${finalPrice} MXN*\n\n¿Tienen disponibilidad?`;
    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const checkoutCartWhatsApp = () => {
    let message = '¡Hola Ludika! Quiero hacer el siguiente pedido desde el catálogo:\n\n';
    cart.forEach((item) => {
      const price = item.is_on_sale && item.sale_price ? item.sale_price : item.price;
      message += `• ${item.quantity}x *${item.name}* — $${price * item.quantity} MXN\n`;
    });
    message += `\n*Total estimado: $${cartTotal} MXN*`;
    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    if (!hasSupabaseConfig) {
      setAuthError('Agrega primero VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en .env y reinicia el servidor.');
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setSubmitting(false);
    if (error) {
      setAuthError('Correo o contraseña incorrectos.');
    } else {
      setEmail('');
      setPassword('');
    }
  };

  const handleLogout = async () => {
    if (hasSupabaseConfig) {
      await supabase.auth.signOut();
    }
    setSession(null);
  };

  const uploadProductImage = async (file) => {
    const optimizedFile = await compressImage(file);
    const filePath = `toys/${Date.now()}-${Math.random().toString(36).slice(2)}.jpg`;
    const { error: uploadError } = await supabase.storage
      .from('product-images')
      .upload(filePath, optimizedFile, {
        cacheControl: '3600',
        contentType: 'image/jpeg',
        upsert: false
      });

    if (uploadError) throw uploadError;

    const { data } = supabase.storage.from('product-images').getPublicUrl(filePath);
    return data.publicUrl;
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.price) {
      alert('Completa nombre y precio regular.');
      return;
    }

    const parsedPrice = parseFloat(formData.price);
    const parsedSalePrice =
      formData.is_on_sale && formData.sale_price ? parseFloat(formData.sale_price) : null;

    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      alert('Ingresa un precio regular válido.');
      return;
    }

    if (formData.is_on_sale && (!parsedSalePrice || Number.isNaN(parsedSalePrice) || parsedSalePrice < 0)) {
      alert('Ingresa un precio de oferta válido.');
      return;
    }

    setSubmitting(true);
    try {
      let finalImageUrl =
        formData.image_url.trim() ||
        'https://images.unsplash.com/photo-1559454403-b8fb88521f11?w=600&auto=format&fit=crop&q=80';

      if (imageFile && hasSupabaseConfig) {
        finalImageUrl = await uploadProductImage(imageFile);
      }

      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim() || 'Juguete disponible en Ludika.',
        price: parsedPrice,
        sale_price: parsedSalePrice,
        is_on_sale: Boolean(formData.is_on_sale && parsedSalePrice),
        category: formData.category || categories[0] || 'General',
        image_url: finalImageUrl
      };

      if (hasSupabaseConfig) {
        if (editingId) {
          const { error } = await supabase.from('products').update(payload).eq('id', editingId);
          if (error) throw error;
        } else {
          const { error } = await supabase.from('products').insert([payload]);
          if (error) throw error;
        }
        await fetchProducts();
      } else {
        if (editingId) {
          setProducts((prev) => prev.map((p) => (p.id === editingId ? { ...p, ...payload } : p)));
        } else {
          setProducts((prev) => [{ id: `local-${Date.now()}`, ...payload }, ...prev]);
        }
      }

      resetFormAndCancelEdit();
    } catch (err) {
      console.error('Error al guardar producto:', err);
      const detail = err?.message || 'Revisa tus políticas RLS y el bucket product-images en Supabase.';
      alert(`No se pudo guardar el producto: ${detail}`);
    } finally {
      setSubmitting(false);
    }
  };

  const startEditProduct = (product) => {
    setEditingId(product.id);
    setImageFile(null);
    setFileInputKey((prev) => prev + 1);
    if (product.category && !categories.includes(product.category)) {
      setCategories((prev) => [...prev, product.category]);
    }
    setFormData({
      name: product.name,
      description: product.description || '',
      price: product.price,
      sale_price: product.sale_price || '',
      category: product.category || categories[0] || '',
      image_url: product.image_url || '',
      is_on_sale: Boolean(product.is_on_sale)
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteProduct = async (id) => {
    if (!window.confirm('¿Eliminar este producto?')) return;
    if (hasSupabaseConfig) {
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) {
        alert(`Error al eliminar producto: ${error.message}`);
        return;
      }
      await fetchProducts();
    } else {
      setProducts((prev) => prev.filter((p) => p.id !== id));
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0F19] text-white print:bg-white print:text-slate-900">
      <header className="sticky top-0 z-40 bg-[#0B0F19]/95 backdrop-blur-md border-b border-slate-800 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center justify-between">
            <div onClick={() => setCurrentView('catalog')} className="cursor-pointer">
              <h1 className="text-3xl font-black tracking-tight text-white leading-none">LUDIKA</h1>
              <p className="text-sm font-medium text-[#94A3B8] mt-0.5">Juguetería de Mari</p>
            </div>

            <button
              onClick={() => setCurrentView(currentView === 'catalog' ? 'admin' : 'catalog')}
              className="md:hidden p-2.5 rounded-full bg-[#161E2E]/70 border border-slate-800/80 text-slate-500 hover:text-[#FF6E40] hover:border-[#FF6E40]/50 transition-colors cursor-pointer"
              aria-label="Acceso"
              title="Acceso"
            >
              {currentView === 'catalog' ? (
                <ShieldCheck className="w-4 h-4" />
              ) : (
                <Store className="w-4 h-4 text-[#FF6E40]" />
              )}
            </button>
          </div>

          {currentView === 'catalog' && (
            <div className="relative w-full md:max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#94A3B8]" />
              <input
                type="text"
                placeholder="Buscar juguetes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-2.5 rounded-full bg-[#161E2E] border border-[#FF6E40]/60 focus:border-[#FF6E40] focus:outline-none text-white placeholder-[#94A3B8] text-sm"
              />
            </div>
          )}

          <div className="hidden md:flex items-center gap-3">
            {currentView === 'admin' && (
              <button
                onClick={() => setCurrentView('catalog')}
                className="px-4 py-2 rounded-full bg-[#161E2E] text-xs font-bold text-[#94A3B8] hover:text-white border border-slate-700 cursor-pointer"
              >
                Volver al Catálogo
              </button>
            )}
            <button
              onClick={() => setCurrentView(currentView === 'catalog' ? 'admin' : 'catalog')}
              className={`p-2.5 rounded-full border transition-all cursor-pointer ${
                currentView === 'admin'
                  ? 'bg-[#FF6E40]/20 border-[#FF6E40] text-[#FF6E40]'
                  : 'bg-[#161E2E]/50 border-slate-800/70 text-slate-500 hover:text-[#FF6E40] hover:border-[#FF6E40]/40 opacity-75 hover:opacity-100'
              }`}
              aria-label="Acceso"
              title="Acceso"
            >
              <ShieldCheck className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 print:p-0 print:max-w-none">
        {currentView === 'catalog' ? (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 print:hidden">
              <div className="flex items-center gap-2.5 overflow-x-auto pb-2 sm:pb-0">
                {filterBarCategories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-5 py-2 rounded-full text-sm font-bold whitespace-nowrap cursor-pointer ${
                      selectedCategory === cat
                        ? 'bg-[#FF6E40] text-white shadow-lg shadow-[#FF6E40]/25'
                        : 'bg-[#161E2E] text-[#94A3B8] hover:text-white border border-slate-800'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <button
                onClick={() => window.print()}
                className="self-start sm:self-auto px-4 py-2 rounded-full bg-[#161E2E] hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-[#94A3B8] hover:text-white flex items-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4 text-[#FF6E40]" />
                Exportar ({selectedCategory})
              </button>
            </div>

            {loadingProducts ? (
              <div className="text-center py-20 text-[#94A3B8] print:hidden">Cargando catálogo...</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 print:hidden">
                {filteredProducts.map((product) => {
                  const hasDiscount = Boolean(product.is_on_sale && product.sale_price);
                  const displayPrice = hasDiscount ? product.sale_price : product.price;
                  const discountPct = hasDiscount
                    ? Math.round(((product.price - product.sale_price) / product.price) * 100)
                    : 0;

                  return (
                    <div
                      key={product.id}
                      className="bg-[#161E2E] rounded-3xl border border-slate-800 hover:border-[#FF6E40]/60 p-4 flex flex-col shadow-xl"
                    >
                      <div className="relative h-52 w-full bg-white rounded-2xl overflow-hidden mb-4">
                        <img
                          src={product.image_url}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                        {hasDiscount && (
                          <div className="absolute top-3 left-3 bg-red-600 text-white text-sm font-black px-3.5 py-1.5 rounded-full shadow-lg flex items-center gap-1 uppercase">
                            <Tag className="w-4 h-4" />
                            -{discountPct}% OFERTA
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col flex-grow">
                        <h3 className="text-lg font-bold text-white line-clamp-1">{product.name}</h3>
                        <span className="text-xs font-medium text-[#94A3B8] mt-0.5 mb-2">
                          {product.category}
                        </span>
                        <p className="text-sm text-[#94A3B8] line-clamp-2 mb-4 flex-grow">
                          {product.description}
                        </p>

                        <div className="mb-4">
                          {hasDiscount ? (
                            <div className="flex items-baseline gap-2">
                              <span className="text-xl font-black text-white">${displayPrice} MXN</span>
                              <span className="text-xs text-[#94A3B8] line-through">${product.price} MXN</span>
                            </div>
                          ) : (
                            <span className="text-xl font-black text-white">${product.price} MXN</span>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => orderSingleWhatsApp(product)}
                            className="flex-1 py-2.5 px-3 bg-[#FF6E40] hover:bg-[#ff5722] text-white text-xs font-extrabold rounded-full shadow-lg shadow-[#FF6E40]/25 cursor-pointer"
                          >
                            PEDIR POR WHATSAPP
                          </button>
                          <button
                            onClick={() => addToCart(product)}
                            className="p-2.5 rounded-full bg-[#0B0F19] hover:bg-slate-800 border border-slate-700 hover:border-[#FF6E40] text-white cursor-pointer"
                            title="Agregar al carrito"
                          >
                            <Plus className="w-4 h-4 text-[#FF6E40]" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="hidden print:block w-full">
              {printablePages.map((pageItems, pageIndex) => (
                <div
                  key={pageIndex}
                  className="print-page-break flex flex-col justify-between min-h-[250mm] px-2"
                >
                  <div>
                    <div className="text-center pb-5 mb-6 border-b-2 border-[#FF6E40]">
                      <h2 className="text-3xl font-black tracking-tight text-[#0B0F19]">
                        Ludika | Catálogo de juguetes
                      </h2>
                      <p className="text-sm font-medium text-slate-600 mt-1">
                        {selectedCategory === 'Todo' ? 'Todos los juguetes' : `Categoría: ${selectedCategory}`}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                      {pageItems.map((product) => {
                        const hasDiscount = Boolean(product.is_on_sale && product.sale_price);
                        const displayPrice = hasDiscount ? product.sale_price : product.price;
                        const discountPct = hasDiscount
                          ? Math.round(((product.price - product.sale_price) / product.price) * 100)
                          : 0;

                        return (
                          <div
                            key={product.id}
                            className="rounded-3xl border border-slate-200 bg-slate-50 p-4 flex flex-col shadow-sm"
                          >
                            <div className="relative h-48 w-full bg-white rounded-2xl overflow-hidden mb-3 border border-slate-100">
                              <img
                                src={product.image_url}
                                alt={product.name}
                                className="w-full h-full object-cover"
                              />
                              {hasDiscount && (
                                <span className="absolute top-2.5 left-2.5 bg-red-600 text-white text-xs font-black px-3 py-1 rounded-full uppercase">
                                  -{discountPct}% OFERTA
                                </span>
                              )}
                            </div>

                            <h3 className="text-lg font-extrabold text-[#0B0F19] leading-snug">
                              {product.name}
                            </h3>
                            <span className="text-xs font-semibold text-[#FF6E40] mt-0.5 mb-1.5">
                              {product.category}
                            </span>
                            <p className="text-xs text-slate-600 line-clamp-2 mb-3 leading-relaxed">
                              {product.description}
                            </p>

                            <div className="mt-auto pt-2 border-t border-slate-200/80 flex items-baseline gap-2">
                              <span className="text-xl font-black text-[#0B0F19]">
                                ${displayPrice} MXN
                              </span>
                              {hasDiscount && (
                                <span className="text-xs text-slate-500 line-through">
                                  ${product.price} MXN
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-4 mt-6 border-t border-slate-200 flex items-center justify-between text-xs font-semibold text-slate-500">
                    <span>Ludika | Juguetería de Mari</span>
                    <span>
                      Página {pageIndex + 1} de {printablePages.length}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto">
            {!session ? (
              <div className="bg-[#161E2E] rounded-3xl border border-slate-800 p-8 max-w-md mx-auto mt-10 text-center">
                <ShieldCheck className="w-12 h-12 text-[#FF6E40] mx-auto mb-3" />
                <h2 className="text-2xl font-black text-white mb-2">Acceso Administrador</h2>
                <p className="text-sm text-[#94A3B8] mb-5">
                  Inicia sesión con el correo y contraseña creados en Supabase.
                </p>
                {authError && <p className="text-xs text-red-400 font-semibold mb-4">{authError}</p>}
                <form onSubmit={handleLogin} className="space-y-4 text-left">
                  <input
                    type="email"
                    required
                    placeholder="correo@ejemplo.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl bg-[#0B0F19] border border-slate-700 text-white text-sm"
                  />
                  <input
                    type="password"
                    required
                    placeholder="Contraseña"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl bg-[#0B0F19] border border-slate-700 text-white text-sm"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 bg-[#FF6E40] hover:bg-[#ff5722] disabled:opacity-60 text-white font-bold rounded-full cursor-pointer"
                  >
                    {submitting ? 'Ingresando...' : 'Iniciar Sesión'}
                  </button>
                </form>
              </div>
            ) : (
              <div className="space-y-8">
                <div className="flex justify-between items-center bg-[#161E2E] p-6 rounded-3xl border border-slate-800">
                  <div>
                    <h2 className="text-2xl font-black text-white">Gestión de Productos</h2>
                    <p className="text-sm text-[#94A3B8]">Sesión activa: {session.user.email}</p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="px-4 py-2 rounded-full bg-[#0B0F19] border border-slate-700 text-xs font-bold flex items-center gap-2 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" /> Salir
                  </button>
                </div>

                {/* Crear y borrar categorías */}
                <div className="bg-[#161E2E] p-6 rounded-3xl border border-slate-800 space-y-4">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <FolderPlus className="w-4 h-4 text-[#FF6E40]" />
                    Administrar Categorías
                  </h3>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      placeholder="Ej. Carros de control remoto, Juegos de Mesa, Bebés..."
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleAddCategory(e);
                      }}
                      className="flex-1 px-4 py-2.5 rounded-2xl bg-[#0B0F19] border border-slate-700 text-sm text-white"
                    />
                    <button
                      type="button"
                      onClick={handleAddCategory}
                      className="px-5 py-2.5 rounded-2xl bg-[#0B0F19] hover:bg-slate-800 border border-[#FF6E40]/60 text-sm font-bold text-[#FF6E40] cursor-pointer"
                    >
                      + Añadir Categoría
                    </button>
                  </div>

                  {categories.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {categories.map((cat) => (
                        <span
                          key={cat}
                          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0B0F19] border border-slate-700 text-xs font-semibold text-white"
                        >
                          {cat}
                          <button
                            type="button"
                            onClick={() => handleDeleteCategory(cat)}
                            className="text-red-400 hover:text-red-300 cursor-pointer"
                            title={`Borrar categoría ${cat}`}
                            aria-label={`Borrar categoría ${cat}`}
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Formulario Alta / Edición */}
                <div className="bg-[#161E2E] p-6 sm:p-8 rounded-3xl border border-slate-800">
                  <h3 className="text-lg font-bold text-white mb-5 flex items-center gap-2">
                    <PackagePlus className="w-5 h-5 text-[#FF6E40]" />
                    {editingId ? 'Editar Producto' : 'Nuevo Producto'}
                  </h3>

                  <form onSubmit={handleSaveProduct} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="Nombre del juguete *"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="px-4 py-2.5 rounded-2xl bg-[#0B0F19] border border-slate-700 text-sm text-white"
                    />
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="px-4 py-2.5 rounded-2xl bg-[#0B0F19] border border-slate-700 text-sm text-white"
                    >
                      {categories.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      step="any"
                      placeholder="Precio regular (MXN) *"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      className="px-4 py-2.5 rounded-2xl bg-[#0B0F19] border border-slate-700 text-sm text-white"
                    />
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <input
                          key={fileInputKey}
                          type="file"
                          accept="image/*"
                          onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                          className="w-full text-xs text-[#94A3B8] file:mr-3 file:py-2 file:px-3 file:rounded-full file:border-0 file:bg-[#0B0F19] file:text-white hover:file:bg-slate-800"
                        />
                        {imageFile && (
                          <button
                            type="button"
                            onClick={clearSelectedFile}
                            className="px-3 py-1.5 rounded-full bg-red-950/60 hover:bg-red-900/70 border border-red-700/60 text-red-300 text-xs font-bold flex items-center gap-1 shrink-0 cursor-pointer"
                            title="Quitar archivo seleccionado"
                          >
                            <X className="w-3.5 h-3.5" />
                            Quitar archivo
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        placeholder="O pega URL de imagen (opcional)"
                        value={formData.image_url}
                        onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                        className="w-full px-4 py-2 rounded-2xl bg-[#0B0F19] border border-slate-700 text-xs text-white"
                      />
                    </div>
                    <textarea
                      rows="2"
                      placeholder="Descripción breve"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="sm:col-span-2 px-4 py-2.5 rounded-2xl bg-[#0B0F19] border border-slate-700 text-sm text-white"
                    />
                    <label className="sm:col-span-2 flex items-center gap-3 bg-[#0B0F19] p-4 rounded-2xl border border-slate-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.is_on_sale}
                        onChange={(e) => setFormData({ ...formData, is_on_sale: e.target.checked })}
                        className="w-5 h-5 accent-[#FF6E40]"
                      />
                      <span className="text-sm font-semibold">Tiene oferta / descuento</span>
                    </label>
                    {formData.is_on_sale && (
                      <input
                        type="number"
                        step="any"
                        placeholder="Precio de oferta (MXN)"
                        value={formData.sale_price}
                        onChange={(e) => setFormData({ ...formData, sale_price: e.target.value })}
                        className="sm:col-span-2 px-4 py-2.5 rounded-2xl bg-[#0B0F19] border border-[#FF6E40] text-sm font-bold text-[#FF6E40]"
                      />
                    )}

                    {/* Botón Limpiar todo arriba de Agregar Producto / Botón Cancelar arriba de Guardar Cambios */}
                    {editingId ? (
                      <button
                        type="button"
                        onClick={resetFormAndCancelEdit}
                        className="sm:col-span-2 py-2.5 bg-[#0B0F19] hover:bg-slate-800 border border-slate-700 text-[#94A3B8] hover:text-white font-bold rounded-full cursor-pointer"
                      >
                        Cancelar
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={resetFormAndCancelEdit}
                        className="sm:col-span-2 py-2.5 bg-[#0B0F19] hover:bg-slate-800 border border-slate-700 text-[#94A3B8] hover:text-white font-bold rounded-full flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Eraser className="w-4 h-4" />
                        Limpiar todo
                      </button>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="sm:col-span-2 py-3 bg-[#FF6E40] hover:bg-[#ff5722] disabled:opacity-60 text-white font-bold rounded-full flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Check className="w-5 h-5" />
                      {submitting ? 'Guardando...' : editingId ? 'Guardar Cambios' : 'Agregar Producto'}
                    </button>
                  </form>
                </div>

                <div className="bg-[#161E2E] p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-3">
                  <h3 className="text-lg font-bold text-white mb-2">Lista ({products.length})</h3>
                  {products.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between p-3.5 bg-[#0B0F19] rounded-2xl border border-slate-800"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={p.image_url}
                          alt={p.name}
                          className="w-12 h-12 object-cover rounded-xl bg-white"
                        />
                        <div className="min-w-0">
                          <h4 className="font-bold text-sm text-white truncate">{p.name}</h4>
                          <p className="text-xs text-[#94A3B8]">
                            ${p.is_on_sale && p.sale_price ? p.sale_price : p.price} MXN • {p.category}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => startEditProduct(p)}
                          className="p-2 text-[#94A3B8] hover:text-white rounded-xl cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteProduct(p.id)}
                          className="p-2 text-red-400 hover:bg-red-950/40 rounded-xl cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {currentView === 'catalog' && (
        <button
          onClick={() => setIsCartOpen(true)}
          className="fixed bottom-6 right-6 z-40 w-16 h-16 rounded-full bg-[#161E2E] border-2 border-slate-700 hover:border-[#FF6E40] text-white shadow-2xl flex items-center justify-center cursor-pointer print:hidden"
        >
          <ShoppingCart className="w-7 h-7" />
          <span className="absolute -top-1 -right-1 bg-[#FF6E40] text-white text-xs font-black w-6 h-6 rounded-full flex items-center justify-center">
            {cart.reduce((sum, item) => sum + item.quantity, 0)}
          </span>
        </button>
      )}

      {isCartOpen && currentView === 'catalog' && (
        <div className="fixed inset-0 z-50 overflow-hidden print:hidden">
          <div className="absolute inset-0 bg-black/70" onClick={() => setIsCartOpen(false)} />
          <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-md bg-[#161E2E] border-l border-slate-800 flex flex-col">
              <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                <h2 className="text-xl font-black">Carrito</h2>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="p-2 rounded-full bg-[#0B0F19] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {cart.length === 0 ? (
                  <p className="text-center text-[#94A3B8] py-12">Tu carrito está vacío.</p>
                ) : (
                  cart.map((item) => {
                    const unitPrice = item.is_on_sale && item.sale_price ? item.sale_price : item.price;
                    return (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 bg-[#0B0F19] p-3 rounded-2xl border border-slate-800"
                      >
                        <img
                          src={item.image_url}
                          alt={item.name}
                          className="w-14 h-14 object-cover rounded-xl bg-white"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-sm truncate">{item.name}</h4>
                          <p className="text-sm font-black text-[#FF6E40]">${unitPrice} MXN</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => updateQuantity(item.id, -1)}
                            className="p-1.5 rounded-xl bg-[#161E2E] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-sm font-bold w-5 text-center">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, 1)}
                            className="p-1.5 rounded-xl bg-[#161E2E] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {cart.length > 0 && (
                <div className="p-6 border-t border-slate-800 bg-[#0B0F19]">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-sm text-[#94A3B8]">Total:</span>
                    <span className="text-2xl font-black">${cartTotal} MXN</span>
                  </div>
                  <button
                    onClick={checkoutCartWhatsApp}
                    className="w-full py-3.5 bg-[#FF6E40] hover:bg-[#ff5722] text-white font-extrabold rounded-full flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <MessageCircle className="w-5 h-5" />
                    Enviar Pedido por WhatsApp
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}