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
  Eraser,
  Share2,
  Eye,
  Boxes,
  Sparkles,
  Palette,
  FileSpreadsheet,
  Images,
  Lock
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
    categories: ['Figuras de Acción', 'Educativos'],
    stock: 6,
    colors: [
      { name: 'Rojo', hex: '#EF4444' },
      { name: 'Azul', hex: '#3B82F6' }
    ],
    image_url: 'https://images.unsplash.com/photo-1535378917042-10a22c95931a?w=600&auto=format&fit=crop&q=80',
    secondary_image_url: ''
  },
  {
    id: 'demo-2',
    name: 'Bloques Creativos Castle',
    description: 'Set de 350 piezas de construcción en colores vivos para estimular la imaginación.',
    price: 899,
    sale_price: null,
    is_on_sale: false,
    category: 'Construcción',
    categories: ['Construcción'],
    stock: 2,
    colors: [],
    image_url: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=600&auto=format&fit=crop&q=80',
    secondary_image_url: ''
  },
  {
    id: 'demo-3',
    name: 'Oso de Peluche Clásico',
    description: 'Peluche hipoalergénico ultra suave de 45 cm, ideal para regalo.',
    price: 650,
    sale_price: 499,
    is_on_sale: true,
    category: 'Peluches',
    categories: ['Peluches'],
    stock: 0,
    colors: [
      { name: 'Café', hex: '#92400E' },
      { name: 'Rosa', hex: '#EC4899' }
    ],
    image_url: 'https://images.unsplash.com/photo-1559454403-b8fb88521f11?w=600&auto=format&fit=crop&q=80',
    secondary_image_url: ''
  },
  {
    id: 'demo-4',
    name: 'Kit Científico Solar',
    description: 'Arma 6 modelos distintos impulsados 100% por energía solar sin baterías.',
    price: 780,
    sale_price: null,
    is_on_sale: false,
    category: 'Educativos',
    categories: ['Educativos'],
    stock: 8,
    colors: [{ name: 'Verde', hex: '#22C55E' }],
    image_url: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=600&auto=format&fit=crop&q=80',
    secondary_image_url: ''
  }
];

const WHATSAPP_NUMBERS = ['5215585074261', '5215625967702'];
const DEFAULT_CATEGORIES = ['Figuras de Acción', 'Construcción', 'Educativos', 'Peluches'];

const COLOR_MAP = {
  rojo: '#EF4444',
  azul: '#3B82F6',
  verde: '#22C55E',
  amarillo: '#EAB308',
  rosa: '#EC4899',
  morado: '#A855F7',
  lila: '#C084FC',
  naranja: '#F97316',
  negro: '#111827',
  blanco: '#F8FAFC',
  gris: '#94A3B8',
  cafe: '#92400E',
  café: '#92400E',
  marron: '#92400E',
  marrón: '#92400E',
  dorado: '#EAB308',
  oro: '#EAB308',
  plateado: '#CBD5E1',
  plata: '#CBD5E1',
  celeste: '#38BDF8',
  turquesa: '#14B8A6',
  coral: '#FB7185',
  vino: '#881337'
};

function guessColorHex(colorName, fallbackHex = '#FF6E40') {
  const key = String(colorName || '').trim().toLowerCase();
  if (COLOR_MAP[key]) return COLOR_MAP[key];
  for (const [name, hex] of Object.entries(COLOR_MAP)) {
    if (key.includes(name)) return hex;
  }
  return fallbackHex;
}

function normalizeColors(rawColors) {
  if (!Array.isArray(rawColors)) return [];
  return rawColors
    .map((item) => {
      if (typeof item === 'string') {
        const name = item.trim();
        return name ? { name, hex: guessColorHex(name) } : null;
      }
      if (item && typeof item === 'object' && item.name) {
        const name = String(item.name).trim();
        return name ? { name, hex: item.hex || guessColorHex(name) } : null;
      }
      return null;
    })
    .filter(Boolean);
}

function getProductCategories(product) {
  const list = [];
  if (Array.isArray(product?.categories)) {
    product.categories.forEach((c) => {
      const clean = String(c || '').trim();
      if (clean && !list.includes(clean)) list.push(clean);
    });
  }
  const primary = String(product?.category || '').trim();
  if (primary && !list.includes(primary)) {
    list.unshift(primary);
  }
  return list;
}

function getAssignedWhatsAppNumber() {
  const STORAGE_KEY = 'ludika_wa_assignee';
  const TURN_KEY = 'ludika_wa_turn';
  try {
    const existing = localStorage.getItem(STORAGE_KEY);
    if (existing && WHATSAPP_NUMBERS.includes(existing)) {
      return existing;
    }
    const prevTurn = Number(localStorage.getItem(TURN_KEY) || '0');
    const nextTurn = (prevTurn + 1) % WHATSAPP_NUMBERS.length;
    const chosen = WHATSAPP_NUMBERS[nextTurn];
    localStorage.setItem(TURN_KEY, String(nextTurn));
    localStorage.setItem(STORAGE_KEY, chosen);
    return chosen;
  } catch {
    return WHATSAPP_NUMBERS[Math.floor(Math.random() * WHATSAPP_NUMBERS.length)];
  }
}

function getShareUrl(productId) {
  const baseUrl = `${window.location.origin}${window.location.pathname}`;
  return `${baseUrl}?producto=${encodeURIComponent(productId)}`;
}

function chunkProducts(items, size = 4) {
  const chunks = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}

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
  categories: ['Figuras de Acción'],
  stock: '10',
  colors: [],
  image_url: '',
  secondary_image_url: '',
  is_on_sale: false
};

export default function App() {
  const [currentView, setCurrentView] = useState('catalog');
  const [adminTab, setAdminTab] = useState('products'); // 'products' | 'inventory'
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingCategoryName, setEditingCategoryName] = useState(null);
  const [editingCategoryDraft, setEditingCategoryDraft] = useState('');

  const [loadingProducts, setLoadingProducts] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todo');

  // Selección de color, foto activa (0 o 1) y vista rápida
  const [selectedColorsByProduct, setSelectedColorsByProduct] = useState({});
  const [activePhotoIndexByProduct, setActivePhotoIndexByProduct] = useState({});
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  // Carrito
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
  const [secondaryImageFile, setSecondaryImageFile] = useState(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [newColorName, setNewColorName] = useState('');
  const [newColorHex, setNewColorHex] = useState('#FF6E40');

  // Filtro de inventario en panel admin
  const [stockFilter, setStockFilter] = useState('all'); // 'all' | 'low3' | 'low5' | 'out'

  const hasSupabaseConfig =
    Boolean(import.meta.env.VITE_SUPABASE_URL) &&
    Boolean(import.meta.env.VITE_SUPABASE_ANON_KEY) &&
    !String(import.meta.env.VITE_SUPABASE_URL).includes('tu-proyecto');

  const filterBarCategories = ['Todo', 'Ofertas', ...categories];

  const notify = (msg) => {
    setToastMessage(msg);
    window.clearTimeout(window.__ludikaToastTimer);
    window.__ludikaToastTimer = window.setTimeout(() => {
      setToastMessage('');
    }, 2600);
  };

  const sanitizeProduct = (raw) => {
    const normalizedCats = getProductCategories(raw);
    return {
      ...raw,
      category: normalizedCats[0] || raw.category || 'General',
      categories: normalizedCats,
      secondary_image_url: raw.secondary_image_url || '',
      stock: Math.max(0, Number.isFinite(Number(raw.stock)) ? parseInt(raw.stock, 10) : 10),
      colors: normalizeColors(raw.colors)
    };
  };

  const fetchProducts = async () => {
    setLoadingProducts(true);
    if (!hasSupabaseConfig) {
      setProducts(FALLBACK_PRODUCTS.map(sanitizeProduct));
      setLoadingProducts(false);
      return;
    }

    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error al cargar productos:', error.message);
      setProducts(FALLBACK_PRODUCTS.map(sanitizeProduct));
    } else {
      const loaded = (data || []).map(sanitizeProduct);
      setProducts(loaded);
      const fromProducts = loaded.flatMap((p) => getProductCategories(p));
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

  useEffect(() => {
    if (!products.length) return;
    const params = new URLSearchParams(window.location.search);
    const sharedId = params.get('producto');
    if (sharedId) {
      const found = products.find((p) => String(p.id) === String(sharedId));
      if (found) {
        setQuickViewProduct(found);
      }
    }
  }, [products]);

  const getProductPhotos = (product) => {
    const photos = [];
    if (product?.image_url) photos.push(product.image_url);
    if (product?.secondary_image_url && product.secondary_image_url !== product.image_url) {
      photos.push(product.secondary_image_url);
    }
    return photos;
  };

  const getActivePhoto = (product) => {
    const photos = getProductPhotos(product);
    const idx = activePhotoIndexByProduct[product.id] || 0;
    return photos[idx] || photos[0] || '';
  };

  const countProductsInCategory = (catName) =>
    products.filter((p) => getProductCategories(p).includes(catName)).length;

  const getActiveColor = (product) => {
    const colors = normalizeColors(product.colors);
    if (!colors.length) return null;
    const chosenName = selectedColorsByProduct[product.id];
    return colors.find((c) => c.name === chosenName) || colors[0];
  };

  const handleSelectColor = (productId, colorName) => {
    setSelectedColorsByProduct((prev) => ({
      ...prev,
      [productId]: colorName
    }));
  };

  const handleShareProduct = async (product) => {
    const url = getShareUrl(product.id);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const tempInput = document.createElement('input');
        tempInput.value = url;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);
      }
      setCopiedId(product.id);
      notify(`Enlace copiado: ${product.name}`);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      window.prompt('Copia el enlace del juguete:', url);
    }
  };

  const handleAddCategory = (e) => {
    if (e) e.preventDefault();
    const clean = newCategoryName.trim();
    if (!clean) return;
    if (!categories.some((c) => c.toLowerCase() === clean.toLowerCase())) {
      setCategories((prev) => [...prev, clean]);
    }
    setFormData((prev) => ({
      ...prev,
      categories: prev.categories.includes(clean) ? prev.categories : [...prev.categories, clean]
    }));
    setNewCategoryName('');
  };

  const startRenameCategory = (cat) => {
    setEditingCategoryName(cat);
    setEditingCategoryDraft(cat);
  };

  const handleSaveCategoryRename = async (oldName) => {
    const nextName = editingCategoryDraft.trim();
    if (!nextName || nextName === oldName) {
      setEditingCategoryName(null);
      return;
    }

    const duplicate = categories.some(
      (c) => c !== oldName && c.toLowerCase() === nextName.toLowerCase()
    );
    if (duplicate) {
      alert('Ya existe una categoría con ese nombre.');
      return;
    }

    setSubmitting(true);
    try {
      const affected = products.filter((p) => getProductCategories(p).includes(oldName));

      for (const prod of affected) {
        const updatedCats = getProductCategories(prod).map((c) => (c === oldName ? nextName : c));
        const updatedPrimary = prod.category === oldName ? nextName : prod.category;
        if (hasSupabaseConfig) {
          const { error } = await supabase
            .from('products')
            .update({ category: updatedPrimary, categories: updatedCats })
            .eq('id', prod.id);
          if (error) throw error;
        }
      }

      setCategories((prev) => prev.map((c) => (c === oldName ? nextName : c)));
      setFormData((prev) => ({
        ...prev,
        categories: prev.categories.map((c) => (c === oldName ? nextName : c))
      }));
      if (selectedCategory === oldName) {
        setSelectedCategory(nextName);
      }

      if (hasSupabaseConfig && affected.length > 0) {
        await fetchProducts();
      } else if (affected.length > 0) {
        setProducts((prev) =>
          prev.map((prod) => {
            const updatedCats = getProductCategories(prod).map((c) => (c === oldName ? nextName : c));
            return {
              ...prod,
              category: prod.category === oldName ? nextName : prod.category,
              categories: updatedCats
            };
          })
        );
      }

      setEditingCategoryName(null);
      notify(`Categoría renombrada a "${nextName}".`);
    } catch (err) {
      alert(`No se pudo renombrar la categoría: ${err?.message || 'Error desconocido'}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCategory = (catToDelete) => {
    const usedCount = countProductsInCategory(catToDelete);
    if (usedCount > 0) {
      alert(
        `No puedes borrar "${catToDelete}" porque ${usedCount === 1 ? 'tiene 1 juguete asignado' : `tiene ${usedCount} juguetes asignados`}.`
      );
      return;
    }

    if (!window.confirm(`¿Borrar la categoría "${catToDelete}"?`)) return;
    const remaining = categories.filter((c) => c !== catToDelete);
    setCategories(remaining);

    if (selectedCategory === catToDelete) {
      setSelectedCategory('Todo');
    }
    setFormData((prev) => {
      const nextCats = prev.categories.filter((c) => c !== catToDelete);
      return {
        ...prev,
        categories: nextCats.length ? nextCats : remaining.slice(0, 1)
      };
    });
  };

  const toggleFormCategory = (cat) => {
    setFormData((prev) => {
      const exists = prev.categories.includes(cat);
      if (exists) {
        if (prev.categories.length === 1) return prev;
        return { ...prev, categories: prev.categories.filter((c) => c !== cat) };
      }
      return { ...prev, categories: [...prev.categories, cat] };
    });
  };

  const handleAddColorToForm = () => {
    const cleanName = newColorName.trim();
    if (!cleanName) return;
    const hex = guessColorHex(cleanName, newColorHex);
    setFormData((prev) => {
      const exists = prev.colors.some((c) => c.name.toLowerCase() === cleanName.toLowerCase());
      if (exists) return prev;
      return {
        ...prev,
        colors: [...prev.colors, { name: cleanName, hex }]
      };
    });
    setNewColorName('');
  };

  const handleRemoveColorFromForm = (colorNameToRemove) => {
    setFormData((prev) => ({
      ...prev,
      colors: prev.colors.filter((c) => c.name !== colorNameToRemove)
    }));
  };

  const clearSelectedFiles = () => {
    setImageFile(null);
    setSecondaryImageFile(null);
    setFileInputKey((prev) => prev + 1);
  };

  const resetFormAndCancelEdit = () => {
    setEditingId(null);
    setImageFile(null);
    setSecondaryImageFile(null);
    setFileInputKey((prev) => prev + 1);
    setNewColorName('');
    setNewColorHex('#FF6E40');
    setFormData({
      ...EMPTY_FORM,
      categories: categories[0] ? [categories[0]] : []
    });
  };

  const filteredProducts = products
    .filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (product.description || '').toLowerCase().includes(searchTerm.toLowerCase());

      if (!matchesSearch) return false;
      if (selectedCategory === 'Todo') return true;
      if (selectedCategory === 'Ofertas') {
        return Boolean(product.is_on_sale && product.sale_price);
      }
      return getProductCategories(product).includes(selectedCategory);
    })
    .sort((a, b) => {
      const aOnSale = a.is_on_sale && a.sale_price ? 1 : 0;
      const bOnSale = b.is_on_sale && b.sale_price ? 1 : 0;
      return bOnSale - aOnSale;
    });

  const printablePages = chunkProducts(filteredProducts, 4);

  const inventoryProducts = [...products]
    .filter((p) => {
      if (stockFilter === 'out') return p.stock === 0;
      if (stockFilter === 'low3') return p.stock > 0 && p.stock <= 3;
      if (stockFilter === 'low5') return p.stock <= 5;
      return true;
    })
    .sort((a, b) => a.stock - b.stock);

  const exportInventoryExcel = () => {
    if (!inventoryProducts.length) {
      notify('No hay productos para exportar en este filtro.');
      return;
    }

    const headers = [
      'Juguete',
      'Categorías',
      'Precio Regular (MXN)',
      'Precio Oferta (MXN)',
      'Colores',
      'Piezas en Existencia',
      'Estado'
    ];

    const escapeCell = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

    const rows = inventoryProducts.map((item) => {
      const catsText = getProductCategories(item).join(' / ') || 'General';
      const colorsText =
        normalizeColors(item.colors)
          .map((c) => c.name)
          .join(', ') || 'Único';
      const status =
        item.stock === 0 ? 'Agotado' : item.stock <= 3 ? 'Por agotarse' : 'Disponible';
      return [
        item.name,
        catsText,
        item.price,
        item.is_on_sale && item.sale_price ? item.sale_price : '',
        colorsText,
        item.stock,
        status
      ]
        .map(escapeCell)
        .join(',');
    });

    const csvContent = '\uFEFF' + [headers.map(escapeCell).join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStr = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `inventario-ludika-${stockFilter}-${dateStr}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    notify('Inventario exportado para Excel.');
  };

  const addToCart = (product, explicitColor = null) => {
    const maxStock = Math.max(0, Number(product.stock ?? 0));
    if (maxStock <= 0) {
      notify('Este juguete está agotado.');
      return;
    }

    const activeColorObj = explicitColor || getActiveColor(product);
    const chosenColorName = activeColorObj ? activeColorObj.name : '';
    const cartItemKey = `${product.id}__${chosenColorName || 'unico'}`;

    const totalForProductInCart = cart
      .filter((item) => item.productId === product.id)
      .reduce((sum, item) => sum + item.quantity, 0);

    if (totalForProductInCart >= maxStock) {
      notify(`Solo hay ${maxStock} ${maxStock === 1 ? 'pieza disponible' : 'piezas disponibles'}.`);
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.cartKey === cartItemKey);
      if (existing) {
        return prev.map((item) =>
          item.cartKey === cartItemKey ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        ...prev,
        {
          ...product,
          productId: product.id,
          cartKey: cartItemKey,
          selectedColor: chosenColorName,
          selectedColorHex: activeColorObj ? activeColorObj.hex : null,
          quantity: 1
        }
      ];
    });

    notify(
      chosenColorName
        ? `Agregado: ${product.name} (${chosenColorName})`
        : `Agregado: ${product.name}`
    );
  };

  const updateQuantity = (cartKey, delta) => {
    setCart((prev) => {
      const target = prev.find((item) => item.cartKey === cartKey);
      if (!target) return prev;

      const maxStock = Math.max(0, Number(target.stock ?? 0));
      const otherQtySameProduct = prev
        .filter((item) => item.productId === target.productId && item.cartKey !== cartKey)
        .reduce((sum, item) => sum + item.quantity, 0);

      if (delta > 0 && otherQtySameProduct + target.quantity + delta > maxStock) {
        notify(`Máximo ${maxStock} ${maxStock === 1 ? 'pieza' : 'piezas'} en existencia.`);
        return prev;
      }

      return prev
        .map((item) => {
          if (item.cartKey === cartKey) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean);
    });
  };

  const cartTotal = cart.reduce(
    (sum, item) => sum + (item.is_on_sale && item.sale_price ? item.sale_price : item.price) * item.quantity,
    0
  );

  const openWhatsAppWithMessage = (message) => {
    const phone = getAssignedWhatsAppNumber();
    window.open(
      `https://wa.me/${phone}?text=${encodeURIComponent(message)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const orderSingleWhatsApp = (product, explicitColor = null) => {
    if ((product.stock ?? 0) <= 0) {
      notify('Este juguete está agotado.');
      return;
    }
    const activeColor = explicitColor || getActiveColor(product);
    const finalPrice = product.is_on_sale && product.sale_price ? product.sale_price : product.price;
    const colorLine = activeColor ? `\nColor: ${activeColor.name}` : '';
    const message = `Hola Ludika, quiero pedir:\n• ${product.name}${colorLine}\n• Cantidad: 1\n• Precio: $${finalPrice} MXN`;
    openWhatsAppWithMessage(message);
  };

  const checkoutCartWhatsApp = () => {
    if (!cart.length) return;
    let message = 'Hola Ludika, quiero hacer este pedido:\n\n';
    cart.forEach((item) => {
      const unitPrice = item.is_on_sale && item.sale_price ? item.sale_price : item.price;
      const colorPart = item.selectedColor ? ` (${item.selectedColor})` : '';
      message += `• ${item.quantity}x ${item.name}${colorPart} — $${unitPrice * item.quantity} MXN\n`;
    });
    message += `\nTotal: $${cartTotal} MXN`;
    openWhatsAppWithMessage(message);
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
    const parsedStock = Math.max(0, parseInt(formData.stock || '0', 10));

    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      alert('Ingresa un precio regular válido.');
      return;
    }

    if (formData.is_on_sale && (!parsedSalePrice || Number.isNaN(parsedSalePrice) || parsedSalePrice < 0)) {
      alert('Ingresa un precio de oferta válido.');
      return;
    }

    if (Number.isNaN(parsedStock)) {
      alert('Ingresa una cantidad de piezas válida.');
      return;
    }

    const chosenCategories =
      formData.categories.length > 0
        ? formData.categories
        : [categories[0] || 'General'];

    setSubmitting(true);
    try {
      let finalImageUrl =
        formData.image_url.trim() ||
        'https://images.unsplash.com/photo-1559454403-b8fb88521f11?w=600&auto=format&fit=crop&q=80';
      let finalSecondaryImageUrl = formData.secondary_image_url.trim() || '';

      if (imageFile && hasSupabaseConfig) {
        finalImageUrl = await uploadProductImage(imageFile);
      }
      if (secondaryImageFile && hasSupabaseConfig) {
        finalSecondaryImageUrl = await uploadProductImage(secondaryImageFile);
      }

      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim() || 'Juguete disponible en Ludika.',
        price: parsedPrice,
        sale_price: parsedSalePrice,
        is_on_sale: Boolean(formData.is_on_sale && parsedSalePrice),
        category: chosenCategories[0],
        categories: chosenCategories,
        stock: parsedStock,
        colors: normalizeColors(formData.colors),
        image_url: finalImageUrl,
        secondary_image_url: finalSecondaryImageUrl || null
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

      notify(editingId ? 'Producto actualizado.' : 'Producto agregado.');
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
    setAdminTab('products');
    setEditingId(product.id);
    setImageFile(null);
    setSecondaryImageFile(null);
    setFileInputKey((prev) => prev + 1);
    setNewColorName('');
    const prodCats = getProductCategories(product);
    if (prodCats.length > 0) {
      setCategories((prev) => Array.from(new Set([...prev, ...prodCats])));
    }
    setFormData({
      name: product.name,
      description: product.description || '',
      price: product.price,
      sale_price: product.sale_price || '',
      categories: prodCats.length > 0 ? prodCats : categories.slice(0, 1),
      stock: String(product.stock ?? 0),
      colors: normalizeColors(product.colors),
      image_url: product.image_url || '',
      secondary_image_url: product.secondary_image_url || '',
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
    notify('Producto eliminado.');
  };

  const renderStockBadge = (stock) => {
    if (stock <= 0) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-red-950/80 text-red-300 border border-red-700/60">
          Agotado
        </span>
      );
    }
    if (stock <= 3) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-950/70 text-amber-300 border border-amber-600/50">
          ¡Últimas {stock} {stock === 1 ? 'pieza' : 'piezas'}!
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#0B0F19] text-[#94A3B8] border border-slate-800">
        {stock} piezas en existencia
      </span>
    );
  };

  const quickViewPhotos = quickViewProduct ? getProductPhotos(quickViewProduct) : [];
  const quickViewPhotoIndex = quickViewProduct
    ? activePhotoIndexByProduct[quickViewProduct.id] || 0
    : 0;

  return (
    <div className="min-h-screen bg-[#0B0F19] text-white print:bg-white print:text-slate-900">
      {toastMessage && (
        <div className="fixed top-20 right-5 z-[60] bg-[#161E2E] border border-[#FF6E40] text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-2xl print:hidden">
          {toastMessage}
        </div>
      )}

      <header className="sticky top-0 z-40 bg-[#0B0F19]/95 backdrop-blur-md border-b border-slate-800 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center justify-between">
            <div
              onClick={() => {
                setCurrentView('catalog');
                setSelectedCategory('Todo');
              }}
              className="cursor-pointer"
            >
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
                {filterBarCategories.map((cat) => {
                  const isOffersTab = cat === 'Ofertas';
                  return (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-5 py-2 rounded-full text-sm font-bold whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                        selectedCategory === cat
                          ? 'bg-[#FF6E40] text-white shadow-lg shadow-[#FF6E40]/25'
                          : isOffersTab
                          ? 'bg-[#161E2E] text-[#FF6E40] hover:text-white border border-[#FF6E40]/50'
                          : 'bg-[#161E2E] text-[#94A3B8] hover:text-white border border-slate-800'
                      }`}
                    >
                      {isOffersTab && <Sparkles className="w-3.5 h-3.5" />}
                      {cat}
                    </button>
                  );
                })}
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
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-20 bg-[#161E2E] rounded-3xl border border-slate-800 print:hidden">
                <p className="text-[#94A3B8] text-sm">No se encontraron juguetes con ese filtro.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 print:hidden">
                {filteredProducts.map((product) => {
                  const hasDiscount = Boolean(product.is_on_sale && product.sale_price);
                  const displayPrice = hasDiscount ? product.sale_price : product.price;
                  const discountPct = hasDiscount
                    ? Math.round(((product.price - product.sale_price) / product.price) * 100)
                    : 0;
                  const productColors = normalizeColors(product.colors);
                  const activeColor = getActiveColor(product);
                  const isOutOfStock = (product.stock ?? 0) <= 0;
                  const photos = getProductPhotos(product);
                  const activePhotoIdx = activePhotoIndexByProduct[product.id] || 0;
                  const currentPhoto = photos[activePhotoIdx] || product.image_url;
                  const prodCats = getProductCategories(product);

                  return (
                    <div
                      key={product.id}
                      className={`bg-[#161E2E] rounded-3xl border p-4 flex flex-col shadow-xl transition-colors ${
                        isOutOfStock
                          ? 'border-slate-800/70 opacity-85'
                          : 'border-slate-800 hover:border-[#FF6E40]/60'
                      }`}
                    >
                      <div
                        onClick={() => setQuickViewProduct(product)}
                        className="relative h-52 w-full bg-white rounded-2xl overflow-hidden mb-4 cursor-pointer group"
                        title="Ver vista rápida"
                      >
                        <img
                          src={currentPhoto}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        {hasDiscount && (
                          <div className="absolute top-3 left-3 bg-red-600 text-white text-xs font-black px-3 py-1.5 rounded-full shadow-lg flex items-center gap-1 uppercase">
                            <Tag className="w-3.5 h-3.5" />
                            -{discountPct}% OFERTA
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleShareProduct(product);
                          }}
                          className="absolute top-3 right-3 p-2 rounded-full bg-[#0B0F19]/85 hover:bg-[#0B0F19] text-white border border-slate-700 shadow-md cursor-pointer"
                          title="Copiar enlace del juguete"
                          aria-label="Copiar enlace del juguete"
                        >
                          {copiedId === product.id ? (
                            <Check className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <Share2 className="w-4 h-4 text-[#FF6E40]" />
                          )}
                        </button>

                        {photos.length > 1 && (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-[#0B0F19]/80 px-2.5 py-1 rounded-full border border-slate-700"
                          >
                            {photos.map((_src, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() =>
                                  setActivePhotoIndexByProduct((prev) => ({
                                    ...prev,
                                    [product.id]: idx
                                  }))
                                }
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold cursor-pointer ${
                                  activePhotoIdx === idx
                                    ? 'bg-[#FF6E40] text-white'
                                    : 'text-[#94A3B8] hover:text-white'
                                }`}
                              >
                                Foto {idx + 1}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col flex-grow">
                        <div className="flex items-start justify-between gap-2">
                          <h3
                            onClick={() => setQuickViewProduct(product)}
                            className="text-lg font-bold text-white line-clamp-1 cursor-pointer hover:text-[#FF6E40]"
                          >
                            {product.name}
                          </h3>
                          <button
                            type="button"
                            onClick={() => setQuickViewProduct(product)}
                            className="p-1 text-[#94A3B8] hover:text-white shrink-0 cursor-pointer"
                            title="Vista rápida"
                            aria-label="Vista rápida"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-1.5 mt-1 mb-2">
                          <span className="text-xs font-medium text-[#94A3B8] truncate">
                            {prodCats.join(' • ')}
                          </span>
                          {renderStockBadge(product.stock ?? 0)}
                        </div>

                        <p className="text-sm text-[#94A3B8] line-clamp-2 mb-3 flex-grow">
                          {product.description}
                        </p>

                        {productColors.length > 0 && (
                          <div className="mb-3">
                            <p className="text-[11px] text-[#94A3B8] mb-1.5">
                              Color:{' '}
                              <span className="font-bold text-white">
                                {activeColor ? activeColor.name : ''}
                              </span>
                            </p>
                            <div className="flex flex-wrap items-center gap-1.5">
                              {productColors.map((c) => {
                                const selected = activeColor && activeColor.name === c.name;
                                return (
                                  <button
                                    key={c.name}
                                    type="button"
                                    onClick={() => handleSelectColor(product.id, c.name)}
                                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                                      selected
                                        ? 'bg-[#0B0F19] border-[#FF6E40] text-white'
                                        : 'bg-[#0B0F19]/60 border-slate-700 text-[#94A3B8] hover:text-white'
                                    }`}
                                    title={c.name}
                                  >
                                    <span
                                      className="w-3 h-3 rounded-full border border-white/30 shrink-0"
                                      style={{ backgroundColor: c.hex }}
                                    />
                                    <span>{c.name}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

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
                            type="button"
                            disabled={isOutOfStock}
                            onClick={() => orderSingleWhatsApp(product, activeColor)}
                            className={`flex-1 py-2.5 px-3 text-xs font-extrabold rounded-full transition-colors ${
                              isOutOfStock
                                ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                                : 'bg-[#FF6E40] hover:bg-[#ff5722] text-white shadow-lg shadow-[#FF6E40]/25 cursor-pointer'
                            }`}
                          >
                            {isOutOfStock ? 'AGOTADO' : 'PEDIR POR WHATSAPP'}
                          </button>
                          <button
                            type="button"
                            disabled={isOutOfStock}
                            onClick={() => addToCart(product, activeColor)}
                            className={`p-2.5 rounded-full border ${
                              isOutOfStock
                                ? 'bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed'
                                : 'bg-[#0B0F19] hover:bg-slate-800 border-slate-700 hover:border-[#FF6E40] text-white cursor-pointer'
                            }`}
                            title={isOutOfStock ? 'Agotado' : 'Agregar al carrito'}
                          >
                            <Plus className={`w-4 h-4 ${isOutOfStock ? 'text-slate-600' : 'text-[#FF6E40]'}`} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Vista imprimible / PDF (4 juguetes por hoja) */}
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
                        const productColors = normalizeColors(product.colors);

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
                            <span className="text-xs font-semibold text-[#FF6E40] mt-0.5 mb-1">
                              {getProductCategories(product).join(' • ')} •{' '}
                              {(product.stock ?? 0) <= 0 ? 'Agotado' : `${product.stock} disponibles`}
                            </span>
                            {productColors.length > 0 && (
                              <p className="text-[11px] text-slate-600 mb-1">
                                Colores: {productColors.map((c) => c.name).join(', ')}
                              </p>
                            )}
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
          <div className="max-w-5xl mx-auto">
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
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 bg-[#161E2E] p-6 rounded-3xl border border-slate-800">
                  <div>
                    <h2 className="text-2xl font-black text-white">Panel de Administración</h2>
                    <p className="text-sm text-[#94A3B8]">Sesión activa: {session.user.email}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setAdminTab('products')}
                      className={`px-4 py-2 rounded-full text-xs font-bold border cursor-pointer ${
                        adminTab === 'products'
                          ? 'bg-[#FF6E40] text-white border-[#FF6E40]'
                          : 'bg-[#0B0F19] text-[#94A3B8] border-slate-700 hover:text-white'
                      }`}
                    >
                      Productos
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdminTab('inventory')}
                      className={`px-4 py-2 rounded-full text-xs font-bold border flex items-center gap-1.5 cursor-pointer ${
                        adminTab === 'inventory'
                          ? 'bg-[#FF6E40] text-white border-[#FF6E40]'
                          : 'bg-[#0B0F19] text-[#94A3B8] border-slate-700 hover:text-white'
                      }`}
                    >
                      <Boxes className="w-3.5 h-3.5" />
                      Inventario
                    </button>
                    <button
                      onClick={handleLogout}
                      className="px-4 py-2 rounded-full bg-[#0B0F19] border border-slate-700 text-xs font-bold flex items-center gap-2 cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" /> Salir
                    </button>
                  </div>
                </div>

                {adminTab === 'inventory' ? (
                  <div className="bg-[#161E2E] p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <h3 className="text-xl font-black text-white">Control de Existencias</h3>
                        <p className="text-xs text-[#94A3B8] mt-0.5">
                          Ordenado de menor a mayor existencia para detectar qué se está terminando.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 self-start">
                        <button
                          type="button"
                          onClick={exportInventoryExcel}
                          className="px-4 py-2 rounded-full bg-emerald-950/70 hover:bg-emerald-900/70 border border-emerald-600/60 text-xs font-bold text-emerald-300 flex items-center gap-2 cursor-pointer"
                        >
                          <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                          Exportar Excel
                        </button>
                        <button
                          type="button"
                          onClick={() => window.print()}
                          className="px-4 py-2 rounded-full bg-[#0B0F19] hover:bg-slate-800 border border-slate-700 text-xs font-bold text-white flex items-center gap-2 cursor-pointer"
                        >
                          <Printer className="w-4 h-4 text-[#FF6E40]" />
                          Imprimir / Exportar Inventario
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {[
                        { id: 'all', label: `Todos (${products.length})` },
                        { id: 'low5', label: '5 piezas o menos' },
                        { id: 'low3', label: 'Por agotarse (1 a 3)' },
                        { id: 'out', label: 'Agotados (0)' }
                      ].map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setStockFilter(f.id)}
                          className={`px-4 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${
                            stockFilter === f.id
                              ? 'bg-[#FF6E40] text-white border-[#FF6E40]'
                              : 'bg-[#0B0F19] text-[#94A3B8] border-slate-700 hover:text-white'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>

                    {inventoryProducts.length === 0 ? (
                      <p className="text-sm text-[#94A3B8] py-8 text-center">
                        No hay productos en este filtro de existencia.
                      </p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-slate-800 text-xs text-[#94A3B8]">
                              <th className="py-3 px-3">Juguete</th>
                              <th className="py-3 px-3">Categorías</th>
                              <th className="py-3 px-3">Existencia</th>
                              <th className="py-3 px-3 text-right">Acción</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/70 text-sm">
                            {inventoryProducts.map((item) => (
                              <tr key={item.id} className="hover:bg-[#0B0F19]/60">
                                <td className="py-3 px-3 font-bold text-white">{item.name}</td>
                                <td className="py-3 px-3 text-xs text-[#94A3B8]">
                                  {getProductCategories(item).join(' • ')}
                                </td>
                                <td className="py-3 px-3">
                                  <span
                                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
                                      item.stock === 0
                                        ? 'bg-red-950/80 text-red-300 border border-red-700/60'
                                        : item.stock <= 3
                                        ? 'bg-amber-950/70 text-amber-300 border border-amber-600/50'
                                        : 'bg-[#0B0F19] text-white border border-slate-700'
                                    }`}
                                  >
                                    {item.stock === 0 ? '0 (Agotado)' : `${item.stock} piezas`}
                                  </span>
                                </td>
                                <td className="py-3 px-3 text-right">
                                  <button
                                    type="button"
                                    onClick={() => startEditProduct(item)}
                                    className="px-3 py-1.5 rounded-full bg-[#0B0F19] hover:bg-slate-800 border border-slate-700 text-xs font-bold text-[#FF6E40] cursor-pointer"
                                  >
                                    Ajustar stock
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                ) : (
                  <>
                    {/* Crear, renombrar y borrar categorías (con bloqueo si tienen juguetes) */}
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
                          {categories.map((cat) => {
                            const usedCount = countProductsInCategory(cat);
                            const isEditingThis = editingCategoryName === cat;

                            if (isEditingThis) {
                              return (
                                <div
                                  key={cat}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0B0F19] border border-[#FF6E40]"
                                >
                                  <input
                                    type="text"
                                    value={editingCategoryDraft}
                                    onChange={(e) => setEditingCategoryDraft(e.target.value)}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') handleSaveCategoryRename(cat);
                                      if (e.key === 'Escape') setEditingCategoryName(null);
                                    }}
                                    className="bg-transparent text-xs text-white focus:outline-none w-36"
                                    autoFocus
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleSaveCategoryRename(cat)}
                                    className="text-emerald-400 hover:text-emerald-300 cursor-pointer"
                                    title="Guardar nombre"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingCategoryName(null)}
                                    className="text-[#94A3B8] hover:text-white cursor-pointer"
                                    title="Cancelar"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              );
                            }

                            return (
                              <span
                                key={cat}
                                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0B0F19] border border-slate-700 text-xs font-semibold text-white"
                              >
                                <span>{cat}</span>
                                {usedCount > 0 && (
                                  <span className="text-[10px] text-[#94A3B8]">({usedCount})</span>
                                )}
                                <button
                                  type="button"
                                  onClick={() => startRenameCategory(cat)}
                                  className="text-[#94A3B8] hover:text-[#FF6E40] cursor-pointer"
                                  title={`Editar nombre de ${cat}`}
                                  aria-label={`Editar nombre de ${cat}`}
                                >
                                  <Edit3 className="w-3 h-3" />
                                </button>
                                {usedCount > 0 ? (
                                  <span
                                    className="text-slate-600 inline-flex items-center"
                                    title={`En uso por ${usedCount} ${usedCount === 1 ? 'juguete' : 'juguetes'}`}
                                  >
                                    <Lock className="w-3 h-3" />
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteCategory(cat)}
                                    className="text-red-400 hover:text-red-300 cursor-pointer"
                                    title={`Borrar categoría ${cat}`}
                                    aria-label={`Borrar categoría ${cat}`}
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </span>
                            );
                          })}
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

                        <input
                          type="number"
                          step="any"
                          placeholder="Precio regular (MXN) *"
                          value={formData.price}
                          onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                          className="px-4 py-2.5 rounded-2xl bg-[#0B0F19] border border-slate-700 text-sm text-white"
                        />

                        {/* Múltiples categorías */}
                        <div className="sm:col-span-2 bg-[#0B0F19] p-4 rounded-2xl border border-slate-800 space-y-2.5">
                          <label className="text-xs font-bold text-[#94A3B8] block">
                            Categorías del juguete (puedes elegir 1 o más)
                          </label>
                          <div className="flex flex-wrap gap-2">
                            {categories.map((cat) => {
                              const checked = formData.categories.includes(cat);
                              return (
                                <button
                                  key={cat}
                                  type="button"
                                  onClick={() => toggleFormCategory(cat)}
                                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${
                                    checked
                                      ? 'bg-[#FF6E40] text-white border-[#FF6E40]'
                                      : 'bg-[#161E2E] text-[#94A3B8] border-slate-700 hover:text-white'
                                  }`}
                                >
                                  {checked ? '✓ ' : ''}
                                  {cat}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <input
                          type="number"
                          min="0"
                          step="1"
                          placeholder="Piezas en existencia (0 = Agotado)"
                          value={formData.stock}
                          onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                          className="px-4 py-2.5 rounded-2xl bg-[#0B0F19] border border-slate-700 text-sm text-white"
                        />

                        {/* Hasta 2 fotos */}
                        <div className="bg-[#0B0F19] p-4 rounded-2xl border border-slate-800 space-y-3">
                          <div className="flex items-center justify-between">
                            <label className="text-xs font-bold text-[#94A3B8] flex items-center gap-1.5">
                              <Images className="w-4 h-4 text-[#FF6E40]" />
                              Fotos del juguete (máximo 2)
                            </label>
                            {(imageFile || secondaryImageFile) && (
                              <button
                                type="button"
                                onClick={clearSelectedFiles}
                                className="text-[11px] font-bold text-red-400 hover:text-red-300 cursor-pointer"
                              >
                                Quitar archivos
                              </button>
                            )}
                          </div>

                          <div className="space-y-1.5">
                            <span className="text-[11px] text-[#94A3B8] block">Foto 1 (principal)</span>
                            <input
                              key={`main-${fileInputKey}`}
                              type="file"
                              accept="image/*"
                              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                              className="w-full text-xs text-[#94A3B8] file:mr-2 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:bg-[#161E2E] file:text-white"
                            />
                            <input
                              type="text"
                              placeholder="O URL foto 1"
                              value={formData.image_url}
                              onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                              className="w-full px-3 py-1.5 rounded-xl bg-[#161E2E] border border-slate-700 text-xs text-white"
                            />
                          </div>

                          <div className="space-y-1.5 pt-2 border-t border-slate-800">
                            <span className="text-[11px] text-[#94A3B8] block">Foto 2 (opcional)</span>
                            <input
                              key={`sec-${fileInputKey}`}
                              type="file"
                              accept="image/*"
                              onChange={(e) => setSecondaryImageFile(e.target.files?.[0] || null)}
                              className="w-full text-xs text-[#94A3B8] file:mr-2 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:bg-[#161E2E] file:text-white"
                            />
                            <input
                              type="text"
                              placeholder="O URL foto 2 (opcional)"
                              value={formData.secondary_image_url}
                              onChange={(e) =>
                                setFormData({ ...formData, secondary_image_url: e.target.value })
                              }
                              className="w-full px-3 py-1.5 rounded-xl bg-[#161E2E] border border-slate-700 text-xs text-white"
                            />
                          </div>
                        </div>

                        {/* Colores disponibles */}
                        <div className="bg-[#0B0F19] p-4 rounded-2xl border border-slate-800 space-y-3">
                          <label className="text-xs font-bold text-[#94A3B8] flex items-center gap-1.5">
                            <Palette className="w-4 h-4 text-[#FF6E40]" />
                            Colores disponibles (opcional)
                          </label>
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              placeholder="Escribe el color (ej. Rojo, Azul...)"
                              value={newColorName}
                              onChange={(e) => {
                                const val = e.target.value;
                                setNewColorName(val);
                                setNewColorHex(guessColorHex(val, newColorHex));
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  handleAddColorToForm();
                                }
                              }}
                              className="flex-1 px-3 py-2 rounded-xl bg-[#161E2E] border border-slate-700 text-xs text-white"
                            />
                            <input
                              type="color"
                              value={newColorHex}
                              onChange={(e) => setNewColorHex(e.target.value)}
                              className="w-9 h-9 rounded-lg bg-transparent border border-slate-700 cursor-pointer"
                              title="Tono de color"
                            />
                            <button
                              type="button"
                              onClick={handleAddColorToForm}
                              className="px-3 py-2 rounded-xl bg-[#161E2E] hover:bg-slate-800 border border-[#FF6E40]/60 text-xs font-bold text-[#FF6E40] cursor-pointer"
                            >
                              + Color
                            </button>
                          </div>

                          {formData.colors.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {formData.colors.map((c) => (
                                <span
                                  key={c.name}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#161E2E] border border-slate-700 text-xs font-semibold text-white"
                                >
                                  <span
                                    className="w-3 h-3 rounded-full border border-white/30"
                                    style={{ backgroundColor: c.hex }}
                                  />
                                  {c.name}
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveColorFromForm(c.name)}
                                    className="text-red-400 hover:text-red-300 cursor-pointer"
                                    aria-label={`Quitar color ${c.name}`}
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </span>
                              ))}
                            </div>
                          )}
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
                                ${p.is_on_sale && p.sale_price ? p.sale_price : p.price} MXN •{' '}
                                {getProductCategories(p).join(' / ')} •{' '}
                                {(p.stock ?? 0) <= 0 ? 'Agotado' : `${p.stock} pzas`}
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
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Modal de Vista Rápida del Juguete */}
      {quickViewProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 print:hidden">
          <div
            className="absolute inset-0 bg-black/75 backdrop-blur-xs"
            onClick={() => setQuickViewProduct(null)}
          />
          <div className="relative z-10 w-full max-w-2xl bg-[#161E2E] border border-slate-700 rounded-3xl overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2">
            <button
              type="button"
              onClick={() => setQuickViewProduct(null)}
              className="absolute top-4 right-4 z-20 p-2 rounded-full bg-[#0B0F19]/90 text-white hover:text-[#FF6E40] border border-slate-700 cursor-pointer"
              aria-label="Cerrar vista rápida"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="relative h-64 md:h-auto bg-white flex items-center justify-center">
              <img
                src={quickViewPhotos[quickViewPhotoIndex] || quickViewProduct.image_url}
                alt={quickViewProduct.name}
                className="w-full h-full object-cover"
              />
              {quickViewPhotos.length > 1 && (
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-[#0B0F19]/85 px-3 py-1 rounded-full border border-slate-700">
                  {quickViewPhotos.map((_src, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() =>
                        setActivePhotoIndexByProduct((prev) => ({
                          ...prev,
                          [quickViewProduct.id]: idx
                        }))
                      }
                      className={`px-2.5 py-0.5 rounded-full text-xs font-bold cursor-pointer ${
                        quickViewPhotoIndex === idx
                          ? 'bg-[#FF6E40] text-white'
                          : 'text-[#94A3B8] hover:text-white'
                      }`}
                    >
                      Foto {idx + 1}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="p-6 flex flex-col">
              <span className="text-xs font-bold text-[#FF6E40]">
                {getProductCategories(quickViewProduct).join(' • ')}
              </span>
              <h2 className="text-2xl font-black text-white mt-1">{quickViewProduct.name}</h2>
              <div className="mt-2 mb-3">{renderStockBadge(quickViewProduct.stock ?? 0)}</div>

              <p className="text-sm text-[#94A3B8] leading-relaxed mb-4">
                {quickViewProduct.description}
              </p>

              {normalizeColors(quickViewProduct.colors).length > 0 && (
                <div className="mb-4">
                  <p className="text-xs text-[#94A3B8] mb-1.5">
                    Color seleccionado:{' '}
                    <span className="font-bold text-white">
                      {getActiveColor(quickViewProduct)?.name}
                    </span>
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {normalizeColors(quickViewProduct.colors).map((c) => {
                      const active = getActiveColor(quickViewProduct)?.name === c.name;
                      return (
                        <button
                          key={c.name}
                          type="button"
                          onClick={() => handleSelectColor(quickViewProduct.id, c.name)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border cursor-pointer ${
                            active
                              ? 'bg-[#0B0F19] border-[#FF6E40] text-white'
                              : 'bg-[#0B0F19]/60 border-slate-700 text-[#94A3B8]'
                          }`}
                        >
                          <span
                            className="w-3 h-3 rounded-full border border-white/30"
                            style={{ backgroundColor: c.hex }}
                          />
                          {c.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="mt-auto pt-3 border-t border-slate-800">
                <div className="mb-4">
                  {quickViewProduct.is_on_sale && quickViewProduct.sale_price ? (
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-black text-white">
                        ${quickViewProduct.sale_price} MXN
                      </span>
                      <span className="text-xs text-[#94A3B8] line-through">
                        ${quickViewProduct.price} MXN
                      </span>
                    </div>
                  ) : (
                    <span className="text-2xl font-black text-white">${quickViewProduct.price} MXN</span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={(quickViewProduct.stock ?? 0) <= 0}
                    onClick={() => orderSingleWhatsApp(quickViewProduct, getActiveColor(quickViewProduct))}
                    className={`flex-1 py-2.5 px-4 text-xs font-extrabold rounded-full ${
                      (quickViewProduct.stock ?? 0) <= 0
                        ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                        : 'bg-[#FF6E40] hover:bg-[#ff5722] text-white cursor-pointer'
                    }`}
                  >
                    {(quickViewProduct.stock ?? 0) <= 0 ? 'AGOTADO' : 'PEDIR POR WHATSAPP'}
                  </button>

                  <button
                    type="button"
                    disabled={(quickViewProduct.stock ?? 0) <= 0}
                    onClick={() => addToCart(quickViewProduct, getActiveColor(quickViewProduct))}
                    className={`p-2.5 rounded-full border ${
                      (quickViewProduct.stock ?? 0) <= 0
                        ? 'bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed'
                        : 'bg-[#0B0F19] hover:bg-slate-800 border-slate-700 text-white cursor-pointer'
                    }`}
                    title="Agregar al carrito"
                  >
                    <Plus className="w-4 h-4 text-[#FF6E40]" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleShareProduct(quickViewProduct)}
                    className="p-2.5 rounded-full bg-[#0B0F19] hover:bg-slate-800 border border-slate-700 text-white cursor-pointer"
                    title="Copiar enlace limpio"
                  >
                    {copiedId === quickViewProduct.id ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Share2 className="w-4 h-4 text-[#FF6E40]" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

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
                        key={item.cartKey}
                        className="flex items-center gap-3 bg-[#0B0F19] p-3 rounded-2xl border border-slate-800"
                      >
                        <img
                          src={item.image_url}
                          alt={item.name}
                          className="w-14 h-14 object-cover rounded-xl bg-white"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-sm truncate">{item.name}</h4>
                          {item.selectedColor && (
                            <p className="text-[11px] text-[#94A3B8] flex items-center gap-1">
                              {item.selectedColorHex && (
                                <span
                                  className="w-2.5 h-2.5 rounded-full inline-block border border-white/20"
                                  style={{ backgroundColor: item.selectedColorHex }}
                                />
                              )}
                              Color: {item.selectedColor}
                            </p>
                          )}
                          <p className="text-sm font-black text-[#FF6E40]">${unitPrice} MXN</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => updateQuantity(item.cartKey, -1)}
                            className="p-1.5 rounded-xl bg-[#161E2E] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-sm font-bold w-5 text-center">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.cartKey, 1)}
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