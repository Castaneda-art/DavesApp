import { useState, useEffect } from 'react';
import { 
  ShoppingBag, 
  Plus, 
  Search, 
  AlertTriangle, 
  CheckCircle2, 
  Package, 
  X, 
  Loader2, 
  TrendingUp, 
  Layers, 
  DollarSign,
  AlertCircle
} from 'lucide-react';

export default function Vitrina() {
  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState({ name: '', price: '', stock: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [sellingId, setSellingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStock, setFilterStock] = useState('ALL'); // 'ALL' | 'LOW' | 'OUT' | 'AVAILABLE'
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [actionMessage, setActionMessage] = useState({ type: '', text: '' });

  const formatCOP = (amount) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const fetchInventory = async () => {
    try {
      const res = await fetch('https://davesapp.onrender.com/api/inventory');
      const result = await res.json();
      if (result.success) {
        setProducts(result.data);
      }
    } catch (error) {
      console.error('Error fetching inventory:', error);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const handleAddProduct = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setActionMessage({ type: '', text: '' });
    try {
      const res = await fetch('https://davesapp.onrender.com/api/inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const result = await res.json();
      if (result.success) {
        await fetchInventory();
        setFormData({ name: '', price: '', stock: '' });
        setIsFormOpen(false);
        setActionMessage({ type: 'success', text: 'Producto registrado exitosamente en vitrina' });
        setTimeout(() => setActionMessage({ type: '', text: '' }), 4000);
      } else {
        setActionMessage({ type: 'error', text: result.message || 'Error al registrar producto' });
      }
    } catch (error) {
      console.error('Error adding product:', error);
      setActionMessage({ type: 'error', text: 'Error de conexion con el servidor' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSell = async (id, productName) => {
    setSellingId(id);
    setActionMessage({ type: '', text: '' });
    try {
      const res = await fetch(`https://davesapp.onrender.com/api/inventory/${id}/sell`, {
        method: 'PUT'
      });
      const result = await res.json();
      if (result.success) {
        await fetchInventory();
        setActionMessage({ type: 'success', text: `Venta registrada: 1 unidad de ${productName}` });
        setTimeout(() => setActionMessage({ type: '', text: '' }), 3500);
      } else {
        setActionMessage({ type: 'error', text: result.message || 'Error al procesar la venta' });
      }
    } catch (error) {
      console.error('Error selling product:', error);
      setActionMessage({ type: 'error', text: 'Error de conexion al procesar venta' });
    } finally {
      setSellingId(null);
    }
  };

  // Filtrado de productos
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    if (!matchesSearch) return false;

    if (filterStock === 'LOW') return p.stock > 0 && p.stock <= 2;
    if (filterStock === 'OUT') return p.stock <= 0;
    if (filterStock === 'AVAILABLE') return p.stock > 0;
    return true;
  });

  // Metricas de inventario
  const totalProducts = products.length;
  const totalUnits = products.reduce((acc, p) => acc + (Number(p.stock) || 0), 0);
  const lowStockCount = products.filter(p => p.stock > 0 && p.stock <= 2).length;
  const outOfStockCount = products.filter(p => p.stock <= 0).length;

  return (
    <div className="min-h-screen w-full bg-[#150E08] text-gray-100 p-3 sm:p-6 lg:p-8 font-sans pb-24 md:pb-8">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Cabecera Principal */}
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#2C1E16] p-4 sm:p-6 rounded-2xl border border-[#3A2A1E] shadow-xl">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 bg-[#E29547]/15 rounded-xl border border-[#E29547]/30 text-[#E29547]">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  Control de Vitrina
                </h1>
                <p className="text-xs sm:text-sm text-stone-400 mt-0.5">
                  Inventario en exhibicion y punto de venta rapida
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={() => setIsFormOpen(!isFormOpen)}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#E29547] hover:bg-[#F2A65A] text-white px-5 py-3 rounded-xl font-bold text-sm shadow-lg shadow-[#E29547]/20 transition-all duration-300 hover:-translate-y-0.5 active:scale-95"
          >
            {isFormOpen ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            <span>{isFormOpen ? 'Cerrar Formulario' : 'Nuevo Producto'}</span>
          </button>
        </header>

        {/* Mensajes de accion */}
        {actionMessage.text && (
          <div className={`p-4 rounded-xl flex items-center gap-3 border shadow-md transition-all ${
            actionMessage.type === 'error'
              ? 'bg-red-950/40 border-red-500/40 text-red-300'
              : 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
          }`}>
            {actionMessage.type === 'error' ? (
              <AlertCircle className="w-5 h-5 shrink-0" />
            ) : (
              <CheckCircle2 className="w-5 h-5 shrink-0" />
            )}
            <span className="text-sm font-medium">{actionMessage.text}</span>
          </div>
        )}

        {/* Metricas de Inventario (KPIs) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-[#2C1E16] p-4 rounded-xl border border-[#3A2A1E]">
            <div className="flex items-center justify-between text-stone-400 mb-1">
              <span className="text-xs font-semibold uppercase tracking-wider">Productos</span>
              <Package className="w-4 h-4 text-[#E29547]" />
            </div>
            <p className="text-2xl font-bold text-white">{totalProducts}</p>
            <p className="text-[11px] text-stone-400 mt-0.5">Referencias en sistema</p>
          </div>

          <div className="bg-[#2C1E16] p-4 rounded-xl border border-[#3A2A1E]">
            <div className="flex items-center justify-between text-stone-400 mb-1">
              <span className="text-xs font-semibold uppercase tracking-wider">Total Unidades</span>
              <Layers className="w-4 h-4 text-[#E29547]" />
            </div>
            <p className="text-2xl font-bold text-white">{totalUnits}</p>
            <p className="text-[11px] text-stone-400 mt-0.5">Articulos fisicos</p>
          </div>

          <div className="bg-[#2C1E16] p-4 rounded-xl border border-[#3A2A1E]">
            <div className="flex items-center justify-between text-stone-400 mb-1">
              <span className="text-xs font-semibold uppercase tracking-wider">Stock Bajo</span>
              <AlertTriangle className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-2xl font-bold text-amber-400">{lowStockCount}</p>
            <p className="text-[11px] text-stone-400 mt-0.5">2 o menos unidades</p>
          </div>

          <div className="bg-[#2C1E16] p-4 rounded-xl border border-[#3A2A1E]">
            <div className="flex items-center justify-between text-stone-400 mb-1">
              <span className="text-xs font-semibold uppercase tracking-wider">Agotados</span>
              <X className="w-4 h-4 text-red-400" />
            </div>
            <p className="text-2xl font-bold text-red-400">{outOfStockCount}</p>
            <p className="text-[11px] text-stone-400 mt-0.5">Requieren reposicion</p>
          </div>
        </div>

        {/* Formulario Desplegable de Registro */}
        {isFormOpen && (
          <div className="bg-[#2C1E16] p-5 sm:p-7 rounded-2xl border border-[#E29547]/40 shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#3A2A1E]">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Plus className="w-5 h-5 text-[#E29547]" />
                Registrar Nuevo Producto para Vitrina
              </h2>
              <span className="text-xs text-stone-400">Paso unico</span>
            </div>

            <form onSubmit={handleAddProduct} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-1">
                <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1.5">
                  Nombre del Producto
                </label>
                <div className="relative">
                  <Package className="w-4 h-4 text-stone-500 absolute left-3 top-3.5" />
                  <input 
                    type="text" 
                    required 
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Ej. Cera Moldeadora Mate"
                    className="w-full bg-[#1A120D] text-white border border-[#3A2A1E] focus:border-[#E29547] focus:ring-1 focus:ring-[#E29547] rounded-xl pl-9 pr-3 py-3 text-sm placeholder:text-stone-600 transition-all outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1.5">
                  Precio de Venta (COP)
                </label>
                <div className="relative">
                  <DollarSign className="w-4 h-4 text-stone-500 absolute left-3 top-3.5" />
                  <input 
                    type="number" 
                    step="100" 
                    required 
                    value={formData.price}
                    onChange={e => setFormData({ ...formData, price: e.target.value })}
                    placeholder="Ej. 25000"
                    className="w-full bg-[#1A120D] text-white border border-[#3A2A1E] focus:border-[#E29547] focus:ring-1 focus:ring-[#E29547] rounded-xl pl-9 pr-3 py-3 text-sm placeholder:text-stone-600 transition-all outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1.5">
                  Stock Inicial (Unidades)
                </label>
                <div className="relative">
                  <Layers className="w-4 h-4 text-stone-500 absolute left-3 top-3.5" />
                  <input 
                    type="number" 
                    required 
                    min="0" 
                    value={formData.stock}
                    onChange={e => setFormData({ ...formData, stock: e.target.value })}
                    placeholder="Ej. 10"
                    className="w-full bg-[#1A120D] text-white border border-[#3A2A1E] focus:border-[#E29547] focus:ring-1 focus:ring-[#E29547] rounded-xl pl-9 pr-3 py-3 text-sm placeholder:text-stone-600 transition-all outline-none"
                  />
                </div>
              </div>

              <div className="sm:col-span-3 flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-[#3A2A1E] text-stone-400 hover:text-white hover:bg-[#3A2A1E] text-sm font-semibold transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex items-center gap-2 bg-[#E29547] hover:bg-[#F2A65A] text-white px-6 py-2.5 rounded-xl font-bold text-sm transition-all disabled:opacity-50 shadow-md shadow-[#E29547]/20"
                >
                  {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{isLoading ? 'Guardando...' : 'Registrar en Vitrina'}</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Barra de Filtros y Busqueda Rapida */}
        <div className="bg-[#2C1E16] p-4 rounded-2xl border border-[#3A2A1E] flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          {/* Campo de Busqueda */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-500 absolute left-3.5 top-3.5" />
            <input 
              type="text"
              placeholder="Buscar producto por nombre..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full bg-[#1A120D] text-white border border-[#3A2A1E] focus:border-[#E29547] rounded-xl pl-10 pr-4 py-2.5 text-sm placeholder:text-stone-600 transition-all outline-none"
            />
          </div>

          {/* Filtros Rapidos por Estado de Stock */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 custom-scrollbar">
            <button
              onClick={() => setFilterStock('ALL')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                filterStock === 'ALL'
                  ? 'bg-[#E29547] text-white shadow-md'
                  : 'bg-[#1A120D] text-stone-400 hover:text-white border border-[#3A2A1E]'
              }`}
            >
              Todos ({products.length})
            </button>
            <button
              onClick={() => setFilterStock('AVAILABLE')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                filterStock === 'AVAILABLE'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'bg-[#1A120D] text-stone-400 hover:text-white border border-[#3A2A1E]'
              }`}
            >
              En Stock ({products.filter(p => p.stock > 0).length})
            </button>
            <button
              onClick={() => setFilterStock('LOW')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                filterStock === 'LOW'
                  ? 'bg-amber-600 text-white shadow-md'
                  : 'bg-[#1A120D] text-stone-400 hover:text-white border border-[#3A2A1E]'
              }`}
            >
              Stock Bajo ({lowStockCount})
            </button>
            <button
              onClick={() => setFilterStock('OUT')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                filterStock === 'OUT'
                  ? 'bg-red-600 text-white shadow-md'
                  : 'bg-[#1A120D] text-stone-400 hover:text-white border border-[#3A2A1E]'
              }`}
            >
              Agotados ({outOfStockCount})
            </button>
          </div>
        </div>

        {/* Cuadricula de Productos */}
        <div>
          {filteredProducts.length === 0 ? (
            <div className="bg-[#2C1E16] p-12 rounded-2xl border border-dashed border-[#3A2A1E] text-center">
              <Package className="w-12 h-12 text-stone-600 mx-auto mb-3" />
              <h3 className="text-base font-bold text-white mb-1">
                No se encontraron productos
              </h3>
              <p className="text-xs text-stone-400 max-w-sm mx-auto mb-4">
                {products.length === 0 
                  ? 'No hay productos cargados en la vitrina. Registra el primero con el boton superior.'
                  : 'No hay articulos que coincidan con la busqueda o el filtro seleccionado.'}
              </p>
              {products.length === 0 && (
                <button
                  onClick={() => setIsFormOpen(true)}
                  className="bg-[#E29547] text-white text-xs font-bold px-4 py-2.5 rounded-xl hover:bg-[#F2A65A] transition-all"
                >
                  Registrar Primer Producto
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredProducts.map(product => {
                const isOut = product.stock <= 0;
                const isLow = product.stock > 0 && product.stock <= 2;
                const isItemSelling = sellingId === product.id;

                // Barra de stock visual relativa (maximo 10 para 100%)
                const stockPercent = Math.min(100, Math.max(0, (product.stock / 10) * 100));

                return (
                  <div 
                    key={product.id}
                    className={`bg-[#2C1E16] rounded-2xl border p-4 sm:p-5 flex flex-col justify-between transition-all duration-300 shadow-md hover:shadow-xl hover:-translate-y-0.5 ${
                      isOut 
                        ? 'border-red-900/40 opacity-75' 
                        : isLow 
                        ? 'border-amber-600/40' 
                        : 'border-[#3A2A1E] hover:border-[#E29547]/50'
                    }`}
                  >
                    <div>
                      {/* Estado de stock & Nombre */}
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div className="flex-1">
                          <h3 className="font-bold text-white text-base leading-snug line-clamp-2">
                            {product.name}
                          </h3>
                        </div>

                        {isOut ? (
                          <span className="bg-red-950/70 text-red-400 border border-red-500/30 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" />
                            Agotado
                          </span>
                        ) : isLow ? (
                          <span className="bg-amber-950/70 text-amber-400 border border-amber-500/30 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0 flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" />
                            Stock Bajo
                          </span>
                        ) : (
                          <span className="bg-emerald-950/70 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            Disponible
                          </span>
                        )}
                      </div>

                      {/* Precio Destacado */}
                      <div className="bg-[#1A120D] p-3 rounded-xl border border-[#3A2A1E] mb-3">
                        <p className="text-[11px] text-stone-400 font-semibold uppercase tracking-wider">
                          Precio de Venta
                        </p>
                        <p className="text-2xl font-black text-[#E29547] tracking-tight mt-0.5">
                          {formatCOP(product.salePrice)}
                        </p>
                      </div>

                      {/* Indicador de Unidades & Barra visual */}
                      <div className="space-y-1.5 mb-4">
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-stone-400">Unidades en vitrina:</span>
                          <span className={`font-extrabold ${
                            isOut ? 'text-red-400' : isLow ? 'text-amber-400' : 'text-white'
                          }`}>
                            {product.stock} {product.stock === 1 ? 'unidad' : 'unidades'}
                          </span>
                        </div>
                        <div className="w-full bg-[#1A120D] h-1.5 rounded-full overflow-hidden border border-[#3A2A1E]/50">
                          <div 
                            className={`h-full transition-all duration-500 ${
                              isOut 
                                ? 'bg-red-500' 
                                : isLow 
                                ? 'bg-amber-500' 
                                : 'bg-[#E29547]'
                            }`}
                            style={{ width: `${isOut ? 0 : stockPercent}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Boton de Venta Rapida (1-Tap Thumb-Friendly) */}
                    <button
                      onClick={() => handleSell(product.id, product.name)}
                      disabled={isItemSelling || isOut}
                      className={`w-full py-3 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all duration-200 active:scale-95 ${
                        isOut
                          ? 'bg-[#1A120D] text-stone-500 border border-[#3A2A1E] cursor-not-allowed'
                          : 'bg-[#E29547] hover:bg-[#F2A65A] text-white shadow-md shadow-[#E29547]/20 hover:shadow-lg'
                      }`}
                    >
                      {isItemSelling ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Procesando Venta...</span>
                        </>
                      ) : isOut ? (
                        <span>Sin Inventario</span>
                      ) : (
                        <>
                          <TrendingUp className="w-4 h-4" />
                          <span>Vender 1 Unidad</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
