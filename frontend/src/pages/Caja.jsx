import { useState, useEffect } from 'react';
import { 
  DollarSign, 
  Inbox, 
  Scissors, 
  ShoppingBag, 
  Sparkles, 
  ArrowDownRight, 
  ArrowUpRight,
  Calculator,
  Search,
  CheckCircle,
  Plus,
  Minus,
  X,
  Package,
  AlertCircle,
  Loader2,
  Calendar,
  Filter,
  FileDown
} from 'lucide-react';

export default function Caja() {
  const [activeMobileView, setActiveMobileView] = useState('form'); // 'form' | 'history'
  const [transactions, setTransactions] = useState([]);
  const [clients, setClients] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [productQuantity, setProductQuantity] = useState(1);
  const [showExtraVitrina, setShowExtraVitrina] = useState(false);
  const [extraProductId, setExtraProductId] = useState('');
  const [extraQuantity, setExtraQuantity] = useState(1);
  const [formError, setFormError] = useState('');
  const [formData, setFormData] = useState({
    type: 'CORTE',
    amount: '15000',
    clientCategory: 'NUEVO',
    description: 'Corte de cabello',
    clientId: '',
    clientName: '',
    seasonTag: 'Ninguna'
  });
  
  const [searchTerm, setSearchTerm] = useState('');
  const [historySearch, setHistorySearch] = useState('');
  const [historyFilter, setHistoryFilter] = useState('ALL'); // 'ALL' | 'INCOME' | 'EXPENSE'
  const [cashReceived, setCashReceived] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isExportingPDF, setIsExportingPDF] = useState(false);

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatCOP = (amount) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const fetchTransactions = async () => {
    try {
      const res = await fetch('https://davesapp.onrender.com/api/transactions');
      const result = await res.json();
      if (result.success && result.data) {
        setTransactions(result.data);
      }
    } catch (error) {
      console.error('Error fetching transactions:', error);
    }
  };

  const fetchClients = async () => {
    try {
      const res = await fetch('https://davesapp.onrender.com/api/clients');
      const result = await res.json();
      if (result.success && result.data) {
        setClients(result.data);
      }
    } catch (error) {
      console.error('Error fetching clients:', error);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await fetch('https://davesapp.onrender.com/api/inventory');
      const result = await res.json();
      if (result.success && result.data) {
        setProducts(result.data);
      }
    } catch (error) {
      console.error('Error fetching inventory products:', error);
    }
  };

  useEffect(() => {
    fetchTransactions();
    fetchClients();
    fetchProducts();
  }, []);

  const isServiceType = formData.type === 'CORTE' || formData.type === 'TRENZA_PEINADO';
  const selectedProduct = products.find(p => p.id === selectedProductId) || null;
  const extraProduct = isServiceType && showExtraVitrina
    ? (products.find(p => p.id === extraProductId) || null)
    : null;
  const sortedProducts = [...products].sort((a, b) => {
    const aAvail = (Number(a.stock) || 0) > 0 ? 0 : 1;
    const bAvail = (Number(b.stock) || 0) > 0 ? 0 : 1;
    if (aAvail !== bAvail) return aAvail - bAvail;
    return a.name.localeCompare(b.name);
  });

  const handleClearExtraVitrina = () => {
    setShowExtraVitrina(false);
    setExtraProductId('');
    setExtraQuantity(1);
    setFormError('');
  };

  const handleSelectExtraProduct = (productId) => {
    setFormError('');
    setExtraProductId(productId);
    setExtraQuantity(1);
  };

  const handleExtraQuantityChange = (delta) => {
    if (!extraProduct) return;
    setFormError('');
    const maxStock = Math.max(1, Number(extraProduct.stock) || 1);
    const nextQty = Math.min(Math.max(1, extraQuantity + delta), maxStock);
    setExtraQuantity(nextQty);
  };

  const handleSelectProduct = (productId) => {
    setFormError('');
    setSelectedProductId(productId);
    setProductQuantity(1);

    const product = products.find(p => p.id === productId);
    if (product) {
      setFormData(prev => ({
        ...prev,
        amount: String(Number(product.salePrice) || 0),
        description: `Venta vitrina: ${product.name} (x1)`
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        amount: '',
        description: 'Venta artículo de vitrina'
      }));
    }
  };

  const handleQuantityChange = (delta) => {
    if (!selectedProduct) return;
    setFormError('');
    const maxStock = Math.max(1, Number(selectedProduct.stock) || 1);
    const nextQty = Math.min(Math.max(1, productQuantity + delta), maxStock);
    setProductQuantity(nextQty);
    setFormData(prev => ({
      ...prev,
      amount: String((Number(selectedProduct.salePrice) || 0) * nextQty),
      description: `Venta vitrina: ${selectedProduct.name} (x${nextQty})`
    }));
  };

  const handleTypeChange = (typeId) => {
    let defaultAmount = formData.amount;
    let defaultDesc = formData.description;
    setFormError('');

    // Limpiar selección de producto (principal y opcional) al cambiar de tipo de operación
    setSelectedProductId('');
    setProductQuantity(1);
    setShowExtraVitrina(false);
    setExtraProductId('');
    setExtraQuantity(1);

    if (typeId === 'CORTE') {
      defaultAmount = '15000';
      defaultDesc = 'Corte de cabello';
    } else if (typeId === 'VITRINA') {
      defaultAmount = '';
      defaultDesc = 'Venta artículo de vitrina';
    } else if (typeId === 'TRENZA_PEINADO') {
      defaultAmount = '';
      defaultDesc = 'Servicio de trenzas y peinado';
    } else if (typeId === 'GASTO_LOCAL') {
      defaultAmount = '';
      defaultDesc = 'Gasto operativo del local';
      setCashReceived('');
    }

    setFormData({
      ...formData,
      type: typeId,
      amount: defaultAmount,
      description: defaultDesc
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (formData.type === 'VITRINA') {
      if (!selectedProductId || !selectedProduct) {
        setFormError('Selecciona un producto de vitrina para registrar la venta.');
        return;
      }
      if (selectedProduct.stock <= 0 || productQuantity > selectedProduct.stock) {
        setFormError(`Stock insuficiente para ${selectedProduct.name} (disponibles: ${selectedProduct.stock}).`);
        return;
      }
    }

    if (isServiceType && showExtraVitrina && extraProductId) {
      if (!extraProduct) {
        setFormError('El producto de vitrina seleccionado no está disponible.');
        return;
      }
      if (extraProduct.stock <= 0 || extraQuantity > extraProduct.stock) {
        setFormError(`Stock insuficiente para ${extraProduct.name} (disponibles: ${extraProduct.stock}).`);
        return;
      }
    }

    setIsLoading(true);

    let submitData = { ...formData };
    if (formData.type === 'VITRINA' && selectedProductId) {
      submitData.productId = selectedProductId;
      submitData.quantity = productQuantity;
    }
    if (formData.clientCategory === 'HABITUAL' && formData.clientId) {
      const selectedClient = clients.find(c => c.id === formData.clientId);
      if (selectedClient) submitData.clientName = selectedClient.name;
    }

    try {
      const res = await fetch('https://davesapp.onrender.com/api/transactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(submitData),
      });
      const result = await res.json();
      
      if (result.success) {
        const createdTransactions = [result.data];
        let shouldRefreshProducts = submitData.type === 'VITRINA';

        // Si se incluyó un producto opcional de vitrina junto al servicio, registrarlo como transacción VITRINA separada sin duplicar visitas
        if (isServiceType && showExtraVitrina && extraProduct) {
          const extraSubtotal = (Number(extraProduct.salePrice) || 0) * extraQuantity;
          const extraDesc = submitData.clientName
            ? `Venta vitrina: ${extraProduct.name} (x${extraQuantity}) (Atención a: ${submitData.clientName})`
            : `Venta vitrina: ${extraProduct.name} (x${extraQuantity})`;

          const extraRes = await fetch('https://davesapp.onrender.com/api/transactions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              type: 'VITRINA',
              amount: extraSubtotal,
              clientCategory: null,
              clientId: null,
              clientName: '',
              description: extraDesc,
              productId: extraProduct.id,
              quantity: extraQuantity,
            }),
          });
          const extraResult = await extraRes.json();

          if (extraResult.success) {
            createdTransactions.unshift(extraResult.data);
            shouldRefreshProducts = true;
          } else {
            setFormError(
              `Servicio registrado, pero no se pudo descontar ${extraProduct.name}: ${extraResult.message || 'Error de inventario.'}`
            );
          }
        }

        setTransactions([...createdTransactions, ...transactions]);
        setFormData({
          type: 'CORTE',
          amount: '15000',
          clientCategory: 'NUEVO',
          description: 'Corte de cabello',
          clientId: '',
          clientName: '',
          seasonTag: 'Ninguna'
        });
        setSelectedProductId('');
        setProductQuantity(1);
        setShowExtraVitrina(false);
        setExtraProductId('');
        setExtraQuantity(1);
        setCashReceived('');
        if (submitData.clientCategory === 'HABITUAL') {
          fetchClients();
        }
        if (shouldRefreshProducts) {
          fetchProducts();
        }
      } else {
        setFormError(result.message || 'No se pudo registrar el movimiento.');
      }
    } catch (error) {
      console.error('Error posting transaction:', error);
      setFormError('Error de conexión al registrar el movimiento.');
    } finally {
      setIsLoading(false);
    }
  };

  // Cálculos del día
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const todaysTransactions = transactions.filter(tx => 
    new Date(tx.createdAt).getTime() >= todayStart.getTime()
  );

  const totalIngresosHoy = todaysTransactions
    .filter(tx => tx.type !== 'GASTO_LOCAL')
    .reduce((acc, tx) => acc + Number(tx.amount), 0);

  const totalGastosHoy = todaysTransactions
    .filter(tx => tx.type === 'GASTO_LOCAL')
    .reduce((acc, tx) => acc + Number(tx.amount), 0);

  const balanceNetoHoy = totalIngresosHoy - totalGastosHoy;

  const handleExportCierrePDF = async () => {
    if (isExportingPDF) return;
    setIsExportingPDF(true);
    try {
      const { generarCierreCajaPDF } = await import('../utils/generarCierreCajaPDF');
      generarCierreCajaPDF({
        transactions: todaysTransactions,
        reportDate: new Date(),
        responsable: localStorage.getItem('salon_name') || '',
      });
    } catch (error) {
      console.error('Error generando Cierre de Caja PDF:', error);
    } finally {
      setIsExportingPDF(false);
    }
  };

  // Cálculo combinado y vuelto
  const serviceAmount = parseFloat(formData.amount) || 0;
  const extraVitrinaSubtotal = extraProduct ? (Number(extraProduct.salePrice) || 0) * extraQuantity : 0;
  const amountToPay = serviceAmount + extraVitrinaSubtotal;
  const amountGiven = parseFloat(cashReceived) || 0;
  const changeToReturn = amountGiven - amountToPay;

  const typeOptions = [
    { id: 'CORTE', label: 'Corte ($15k)', icon: Scissors },
    { id: 'VITRINA', label: 'Vitrina', icon: ShoppingBag },
    { id: 'TRENZA_PEINADO', label: 'Peinado', icon: Sparkles },
    { id: 'GASTO_LOCAL', label: 'Gasto / Salida', icon: ArrowDownRight },
  ];

  // Filtrado de historial
  const filteredTransactions = transactions.filter(tx => {
    const matchesSearch = tx.description.toLowerCase().includes(historySearch.toLowerCase()) ||
      (tx.amount && String(tx.amount).includes(historySearch));
    if (!matchesSearch) return false;

    if (historyFilter === 'INCOME') return tx.type !== 'GASTO_LOCAL';
    if (historyFilter === 'EXPENSE') return tx.type === 'GASTO_LOCAL';
    return true;
  });

  return (
    <div className="w-full max-w-7xl mx-auto p-3.5 sm:p-5 md:p-8 space-y-6 animate-fade-in pb-24 md:pb-8">
      
      {/* HEADER PRINCIPAL */}
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Caja y Movimientos
          </h1>
          <p className="text-stone-400 text-xs sm:text-sm mt-0.5">
            Registro instantáneo de ingresos, cobros y gastos operativos
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
          <button
            type="button"
            onClick={handleExportCierrePDF}
            disabled={isExportingPDF}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#2C1E16] hover:bg-[#3A2A1E] text-white border border-[#E29547]/50 hover:border-[#E29547] text-xs sm:text-sm font-bold shadow-md shadow-black/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#E29547]/20 active:scale-95 disabled:opacity-50"
          >
            {isExportingPDF ? (
              <Loader2 className="w-4 h-4 text-[#E29547] animate-spin shrink-0" />
            ) : (
              <FileDown className="w-4 h-4 text-[#E29547] shrink-0" />
            )}
            <span>{isExportingPDF ? 'Generando PDF...' : 'Descargar Cierre PDF'}</span>
          </button>

          {/* SELECTOR SEGMENTADO MÓVIL */}
          <div className="flex lg:hidden w-full sm:w-auto p-1 bg-[#2C1E16] rounded-xl border border-[#3A2A1E]">
            <button
              onClick={() => setActiveMobileView('form')}
              className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                activeMobileView === 'form' 
                  ? 'bg-[#E29547] text-white shadow' 
                  : 'text-stone-400 hover:text-white'
              }`}
            >
              Registrar Movimiento
            </button>
            <button
              onClick={() => setActiveMobileView('history')}
              className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                activeMobileView === 'history' 
                  ? 'bg-[#E29547] text-white shadow' 
                  : 'text-stone-400 hover:text-white'
              }`}
            >
              Historial ({transactions.length})
            </button>
          </div>
        </div>
      </header>

      {/* MÉTRICAS FINANCIERAS RESUMEN */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
        <div className="bg-[#2C1E16] p-4 rounded-xl border border-[#3A2A1E] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider block">
              Entradas de Hoy
            </span>
            <p className="text-2xl font-black text-emerald-400 mt-0.5">
              +{formatCOP(totalIngresosHoy)}
            </p>
            <p className="text-[10px] text-stone-500 mt-0.5">Cortes y ventas</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-950/60 text-emerald-400 border border-emerald-500/20 flex items-center justify-center">
            <ArrowUpRight className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-[#2C1E16] p-4 rounded-xl border border-[#3A2A1E] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider block">
              Salidas / Gastos Hoy
            </span>
            <p className="text-2xl font-black text-rose-400 mt-0.5">
              -{formatCOP(totalGastosHoy)}
            </p>
            <p className="text-[10px] text-stone-500 mt-0.5">Compras e insumos</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-950/60 text-rose-400 border border-rose-500/20 flex items-center justify-center">
            <ArrowDownRight className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-[#2C1E16] p-4 rounded-xl border border-[#3A2A1E] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider block">
              Balance Neto en Caja
            </span>
            <p className={`text-2xl font-black mt-0.5 ${balanceNetoHoy >= 0 ? 'text-[#E29547]' : 'text-rose-400'}`}>
              {formatCOP(balanceNetoHoy)}
            </p>
            <p className="text-[10px] text-stone-500 mt-0.5">Dinero real del turno</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#E29547]/15 text-[#E29547] border border-[#E29547]/30 flex items-center justify-center">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>
      </section>

      {/* CONTENEDOR SPLIT: FORMULARIO + HISTORIAL */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
        
        {/* PANEL IZQUIERDO: FORMULARIO DE REGISTRO RÁPIDO */}
        <div className={`lg:col-span-5 bg-[#2C1E16] rounded-2xl shadow-xl border border-[#3A2A1E] p-4 sm:p-6 ${
          activeMobileView === 'form' ? 'block' : 'hidden lg:block'
        }`}>
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#3A2A1E]">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#E29547]/15 text-[#E29547] flex items-center justify-center shrink-0">
                <Plus className="w-5 h-5" />
              </div>
              <h2 className="text-base sm:text-lg font-bold text-white">
                Registrar Movimiento
              </h2>
            </div>
            <span className="text-xs text-stone-400">Paso rápido</span>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* TIPO DE OPERACIÓN EN BOTONES VISUALES */}
            <div>
              <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-2">
                Tipo de Operación
              </label>
              <div className="grid grid-cols-2 gap-2">
                {typeOptions.map(opt => {
                  const Icon = opt.icon;
                  const isSelected = formData.type === opt.id;
                  const isExpense = opt.id === 'GASTO_LOCAL';
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleTypeChange(opt.id)}
                      className={`p-3 rounded-xl border flex items-center gap-2 text-xs font-bold transition-all active:scale-95 ${
                        isSelected
                          ? isExpense
                            ? 'bg-rose-950/60 border-rose-500/50 text-rose-300 shadow'
                            : 'bg-[#E29547] border-[#E29547] text-white shadow-md shadow-[#E29547]/20'
                          : 'bg-[#1A120D] border-[#3A2A1E] text-stone-400 hover:text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ALERTA DE VALIDACIÓN */}
            {formError && (
              <div className="p-3 bg-rose-950/50 border border-rose-500/40 text-rose-300 rounded-xl text-xs font-semibold flex items-center gap-2 animate-fade-in">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {/* SELECTOR DINÁMICO DE PRODUCTO DE VITRINA */}
            {formData.type === 'VITRINA' && (
              <div className="p-3.5 sm:p-4 bg-[#1A120D] rounded-xl border border-[#3A2A1E] space-y-3 animate-fade-in">
                <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Package className="w-4 h-4 text-[#E29547] shrink-0" />
                  <span>Seleccionar Producto de Vitrina</span>
                </label>

                <select
                  required
                  value={selectedProductId}
                  onChange={e => handleSelectProduct(e.target.value)}
                  className="w-full bg-[#2C1E16] text-white text-xs sm:text-sm border border-[#3A2A1E] focus:border-[#E29547] rounded-xl p-2.5 outline-none transition-all"
                >
                  <option value="">Selecciona un producto de vitrina...</option>
                  {sortedProducts.map(prod => {
                    const isOut = (Number(prod.stock) || 0) <= 0;
                    return (
                      <option key={prod.id} value={prod.id} disabled={isOut}>
                        {prod.name} — {formatCOP(prod.salePrice)} {isOut ? '(Agotado)' : `(${prod.stock} disp.)`}
                      </option>
                    );
                  })}
                </select>

                {selectedProduct && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#3A2A1E]/70">
                    <div className="text-xs text-stone-400">
                      <span className="block text-stone-300 font-semibold">Cantidad</span>
                      <span className="text-[11px] text-[#E29547] font-bold">
                        {formatCOP(selectedProduct.salePrice)} c/u · {selectedProduct.stock} disp.
                      </span>
                    </div>

                    <div className="inline-flex items-center gap-1.5 bg-[#2C1E16] p-1 rounded-xl border border-[#3A2A1E]">
                      <button
                        type="button"
                        onClick={() => handleQuantityChange(-1)}
                        disabled={productQuantity <= 1}
                        aria-label="Disminuir cantidad"
                        className="w-8 h-8 rounded-lg bg-[#1A120D] hover:bg-[#3A2A1E] text-white flex items-center justify-center transition-colors active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-8 text-center text-sm font-black text-white">
                        {productQuantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleQuantityChange(1)}
                        disabled={productQuantity >= selectedProduct.stock}
                        aria-label="Aumentar cantidad"
                        className="w-8 h-8 rounded-lg bg-[#1A120D] hover:bg-[#3A2A1E] text-white flex items-center justify-center transition-colors active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* MONTO */}
            <div>
              <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1.5">
                Monto ($ COP)
              </label>
              <input 
                type="number" 
                step="100"
                min="0"
                required
                value={formData.amount}
                onChange={e => setFormData({ ...formData, amount: e.target.value })}
                placeholder="Ej. 15000"
                className="w-full bg-[#1A120D] text-white text-lg font-black border border-[#3A2A1E] focus:border-[#E29547] rounded-xl p-3 placeholder:text-stone-600 outline-none transition-all"
              />
            </div>

            {/* BLOQUE OPCIONAL: AÑADIR PRODUCTO DE VITRINA JUNTO AL SERVICIO */}
            {isServiceType && (
              <div>
                {!showExtraVitrina ? (
                  <button
                    type="button"
                    onClick={() => setShowExtraVitrina(true)}
                    className="w-full py-2.5 px-3.5 rounded-xl bg-zinc-900/70 hover:bg-zinc-800/80 border border-dashed border-zinc-700 hover:border-[#E29547]/60 text-zinc-300 hover:text-white text-xs font-bold flex items-center justify-center gap-2 transition-all active:scale-95"
                  >
                    <ShoppingBag className="w-4 h-4 text-[#E29547] shrink-0" />
                    <span>+ Añadir producto de vitrina (opcional)</span>
                  </button>
                ) : (
                  <div className="p-3.5 bg-zinc-900/80 rounded-xl border border-zinc-700/80 space-y-3 animate-fade-in">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-zinc-200 uppercase tracking-wider flex items-center gap-1.5">
                        <ShoppingBag className="w-4 h-4 text-[#E29547] shrink-0" />
                        <span>Producto de Vitrina (Opcional)</span>
                      </span>
                      <button
                        type="button"
                        onClick={handleClearExtraVitrina}
                        className="inline-flex items-center gap-1 text-xs font-bold text-zinc-400 hover:text-rose-400 transition-colors"
                      >
                        <X className="w-4 h-4 shrink-0" />
                        <span>Quitar</span>
                      </button>
                    </div>

                    <select
                      value={extraProductId}
                      onChange={e => handleSelectExtraProduct(e.target.value)}
                      className="w-full bg-zinc-950/80 text-white text-xs sm:text-sm border border-zinc-700 focus:border-[#E29547] rounded-xl p-2.5 outline-none transition-all"
                    >
                      <option value="">Selecciona un producto de vitrina...</option>
                      {sortedProducts.map(prod => {
                        const isOut = (Number(prod.stock) || 0) <= 0;
                        return (
                          <option key={prod.id} value={prod.id} disabled={isOut}>
                            {prod.name} — {formatCOP(prod.salePrice)} {isOut ? '(Agotado)' : `(${prod.stock} disp.)`}
                          </option>
                        );
                      })}
                    </select>

                    {extraProduct && (
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-800">
                        <div className="text-xs text-zinc-400">
                          <span className="block text-zinc-200 font-semibold">Cantidad</span>
                          <span className="text-[11px] text-[#E29547] font-bold">
                            {formatCOP(extraProduct.salePrice)} c/u · {extraProduct.stock} disp.
                          </span>
                        </div>

                        <div className="inline-flex items-center gap-1.5 bg-zinc-950/80 p-1 rounded-xl border border-zinc-700">
                          <button
                            type="button"
                            onClick={() => handleExtraQuantityChange(-1)}
                            disabled={extraQuantity <= 1}
                            aria-label="Disminuir cantidad del producto"
                            className="w-8 h-8 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white flex items-center justify-center transition-colors active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-8 text-center text-sm font-black text-white">
                            {extraQuantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleExtraQuantityChange(1)}
                            disabled={extraQuantity >= extraProduct.stock}
                            aria-label="Aumentar cantidad del producto"
                            className="w-8 h-8 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white flex items-center justify-center transition-colors active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* DESGLOSE COMBINADO (SERVICIO + VITRINA = TOTAL A COBRAR) */}
                {extraProduct && (
                  <div className="mt-3 p-3.5 bg-[#1A120D] rounded-xl border border-[#E29547]/40 space-y-1.5 animate-fade-in">
                    <div className="flex items-center justify-between text-xs text-zinc-400">
                      <span>Servicio ({formData.type === 'CORTE' ? 'Corte' : 'Peinado'})</span>
                      <span className="font-bold text-zinc-200">{formatCOP(serviceAmount)}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-zinc-400">
                      <span className="truncate pr-2">
                        Producto Vitrina ({extraProduct.name} x{extraQuantity})
                      </span>
                      <span className="font-bold text-zinc-200 shrink-0">{formatCOP(extraVitrinaSubtotal)}</span>
                    </div>
                    <div className="pt-2 mt-1 border-t border-[#3A2A1E] flex items-center justify-between">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-white">
                        Total a Cobrar
                      </span>
                      <span className="text-lg font-black text-[#E29547]">
                        {formatCOP(amountToPay)}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* CALCULADORA DE VUELTO TÁCTIL */}
            {formData.type !== 'GASTO_LOCAL' && (
              <div className="p-3.5 sm:p-4 bg-[#1A120D] rounded-xl border border-[#3A2A1E] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-stone-300 flex items-center gap-1.5 uppercase tracking-wider">
                    <Calculator className="w-4 h-4 text-[#E29547] shrink-0" />
                    Calculadora de Vuelto
                  </span>
                  {amountToPay > 0 && (
                    <button
                      type="button"
                      onClick={() => setCashReceived(String(amountToPay))}
                      className="text-xs font-bold text-[#E29547] hover:underline"
                    >
                      Pago exacto
                    </button>
                  )}
                </div>

                <input 
                  type="number" 
                  step="100"
                  min="0"
                  value={cashReceived}
                  onChange={e => setCashReceived(e.target.value)}
                  placeholder="Efectivo recibido del cliente..."
                  className="w-full bg-[#2C1E16] text-white text-sm border border-[#3A2A1E] focus:border-[#E29547] rounded-xl p-2.5 placeholder:text-stone-600 outline-none transition-all"
                />

                {/* BOTONES RÁPIDOS DE BILLETES */}
                {amountToPay > 0 && (
                  <div className="flex items-center gap-1.5">
                    {[20000, 50000, 100000].map(val => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setCashReceived(String(val))}
                        className="text-xs bg-[#2C1E16] hover:bg-[#3A2A1E] text-stone-300 border border-[#3A2A1E] px-3 py-1.5 rounded-lg font-bold transition-colors"
                      >
                        ${val / 1000}k
                      </button>
                    ))}
                  </div>
                )}
                
                {cashReceived && amountGiven > 0 && (
                  <div className={`p-3 rounded-xl border text-center transition-all ${
                    amountGiven >= amountToPay 
                      ? 'bg-emerald-950/40 border-emerald-500/40' 
                      : 'bg-rose-950/40 border-rose-500/40'
                  }`}>
                    {amountGiven >= amountToPay ? (
                      <>
                        <p className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">
                          Devolver al cliente
                        </p>
                        <p className="text-2xl font-black text-emerald-300 mt-0.5">
                          {formatCOP(changeToReturn)}
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="text-[11px] font-bold text-rose-400 uppercase tracking-wider">
                          Faltan por cobrar
                        </p>
                        <p className="text-xl font-black text-rose-300 mt-0.5">
                          {formatCOP(Math.abs(changeToReturn))}
                        </p>
                      </>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* CATEGORÍA Y ASIGNACIÓN CLIENTE */}
            {formData.type !== 'GASTO_LOCAL' && (
              <div className="space-y-3 pt-1">
                <div>
                  <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1.5">
                    Fidelización del Cliente
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, clientCategory: 'NUEVO', clientId: '', clientName: '' })}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                        formData.clientCategory === 'NUEVO'
                          ? 'bg-[#E29547]/20 border-[#E29547] text-[#E29547]'
                          : 'bg-[#1A120D] border-[#3A2A1E] text-stone-400'
                      }`}
                    >
                      Cliente Nuevo
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, clientCategory: 'HABITUAL', clientName: '' })}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                        formData.clientCategory === 'HABITUAL'
                          ? 'bg-[#E29547]/20 border-[#E29547] text-[#E29547]'
                          : 'bg-[#1A120D] border-[#3A2A1E] text-stone-400'
                      }`}
                    >
                      Cliente Habitual
                    </button>
                  </div>
                </div>

                {formData.clientCategory === 'NUEVO' && (
                  <div className="space-y-3 bg-[#1A120D] p-3 rounded-xl border border-[#3A2A1E] animate-fade-in">
                    <div>
                      <label className="block text-xs text-stone-300 font-semibold mb-1">
                        Nombre Completo
                      </label>
                      <input 
                        type="text" 
                        required
                        value={formData.clientName}
                        onChange={e => setFormData({ ...formData, clientName: e.target.value })}
                        placeholder="Ej. María Gómez"
                        className="w-full bg-[#2C1E16] text-white text-sm border border-[#3A2A1E] focus:border-[#E29547] rounded-xl p-2.5 placeholder:text-stone-600 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-stone-300 font-semibold mb-1">
                        Temporada
                      </label>
                      <select 
                        value={formData.seasonTag || 'Ninguna'}
                        onChange={e => setFormData({ ...formData, seasonTag: e.target.value })}
                        className="w-full bg-[#2C1E16] text-white text-sm border border-[#3A2A1E] focus:border-[#E29547] rounded-xl p-2.5 outline-none"
                      >
                        <option value="Ninguna">Ninguna</option>
                        <option value="Amor y Amistad">Amor y Amistad</option>
                        <option value="Maratón Diciembre">Maratón Diciembre</option>
                        <option value="Fiestas de Empresa">Fiestas de Empresa</option>
                        <option value="Día de la Madre">Día de la Madre</option>
                      </select>
                    </div>
                  </div>
                )}

                {formData.clientCategory === 'HABITUAL' && (
                  <div className="space-y-2.5 bg-[#1A120D] p-3 rounded-xl border border-[#3A2A1E] animate-fade-in">
                    <div className="relative">
                      <Search className="w-4 h-4 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input 
                        type="text" 
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        placeholder="Buscar en directorio..."
                        className="w-full bg-[#2C1E16] text-white text-xs pl-9 pr-3 py-2 rounded-xl border border-[#3A2A1E] focus:border-[#E29547] outline-none placeholder:text-stone-600"
                      />
                    </div>
                    <select 
                      required
                      value={formData.clientId}
                      onChange={e => setFormData({ ...formData, clientId: e.target.value })}
                      className="w-full bg-[#2C1E16] text-white text-xs sm:text-sm border border-[#3A2A1E] focus:border-[#E29547] rounded-xl p-2.5 outline-none"
                    >
                      <option value="">Seleccione cliente habitual...</option>
                      {filteredClients.map(client => (
                        <option key={client.id} value={client.id}>
                          {client.name} ({client.visitCount || 1} visitas)
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            )}

            {/* DETALLE O DESCRIPCIÓN */}
            <div>
              <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1.5">
                Detalle o Descripción
              </label>
              <input 
                type="text" 
                required
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
                placeholder="Ej. Corte degradado o Compra de insumos"
                className="w-full bg-[#1A120D] text-white text-sm border border-[#3A2A1E] focus:border-[#E29547] rounded-xl p-3 placeholder:text-stone-600 outline-none"
              />
            </div>

            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full mt-2 bg-[#E29547] hover:bg-[#F2A65A] text-white py-3.5 rounded-xl font-bold text-sm sm:text-base transition-all shadow-lg shadow-[#E29547]/20 active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{isLoading ? 'Guardando...' : 'Asentar en Caja'}</span>
            </button>
          </form>
        </div>

        {/* PANEL DERECHO: HISTORIAL DE TRANSACCIONES */}
        <div className={`lg:col-span-7 bg-[#2C1E16] rounded-2xl shadow-xl border border-[#3A2A1E] p-4 sm:p-6 flex flex-col max-h-[750px] ${
          activeMobileView === 'history' ? 'block' : 'hidden lg:block'
        }`}>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4 pb-3 border-b border-[#3A2A1E]">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white">
                Movimientos del Negocio
              </h2>
              <p className="text-xs text-stone-400">
                Historial cronológico de entradas y salidas
              </p>
            </div>

            {/* Filtros Rápidos Historial */}
            <div className="flex items-center gap-1.5 self-stretch sm:self-auto">
              <button
                type="button"
                onClick={() => setHistoryFilter('ALL')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                  historyFilter === 'ALL'
                    ? 'bg-[#E29547] text-white'
                    : 'bg-[#1A120D] text-stone-400 hover:text-white border border-[#3A2A1E]'
                }`}
              >
                Todos
              </button>
              <button
                type="button"
                onClick={() => setHistoryFilter('INCOME')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                  historyFilter === 'INCOME'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#1A120D] text-stone-400 hover:text-white border border-[#3A2A1E]'
                }`}
              >
                Entradas
              </button>
              <button
                type="button"
                onClick={() => setHistoryFilter('EXPENSE')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                  historyFilter === 'EXPENSE'
                    ? 'bg-rose-600 text-white'
                    : 'bg-[#1A120D] text-stone-400 hover:text-white border border-[#3A2A1E]'
                }`}
              >
                Gastos
              </button>
            </div>
          </div>

          {/* Buscador de Movimientos */}
          <div className="relative mb-3">
            <Search className="w-4 h-4 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input 
              type="text" 
              placeholder="Buscar movimiento por concepto o monto..."
              value={historySearch}
              onChange={e => setHistorySearch(e.target.value)}
              className="w-full bg-[#1A120D] text-white text-xs pl-9 pr-3 py-2.5 rounded-xl border border-[#3A2A1E] focus:border-[#E29547] outline-none placeholder:text-stone-600"
            />
          </div>
          
          <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 custom-scrollbar">
            {filteredTransactions.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-10 border border-dashed border-[#3A2A1E] rounded-xl text-center my-auto">
                <Inbox className="w-10 h-10 text-stone-600 mb-2" />
                <p className="text-stone-400 text-xs font-medium">
                  {transactions.length === 0 ? 'No hay transacciones registradas todavía.' : 'No hay movimientos con ese filtro.'}
                </p>
              </div>
            ) : (
              filteredTransactions.map(tx => {
                const isExpense = tx.type === 'GASTO_LOCAL';
                return (
                  <div 
                    key={tx.id} 
                    className="flex justify-between items-center p-3.5 bg-[#1A120D] rounded-xl border border-[#3A2A1E] hover:border-[#E29547]/40 transition-colors shadow-sm"
                  >
                    <div className="min-w-0 pr-3">
                      <p className="font-bold text-white text-sm truncate">
                        {tx.description}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-stone-400 mt-0.5">
                        <span className="text-[#E29547] font-semibold bg-[#E29547]/10 px-1.5 py-0.5 rounded text-[10px]">
                          {tx.type.replace('_', ' ')}
                        </span>
                        <span>•</span>
                        <span>
                          {new Date(tx.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        <span>•</span>
                        <span>
                          {new Date(tx.createdAt).toLocaleDateString('es-CO', { day: '2-digit', month: 'short' })}
                        </span>
                      </div>
                    </div>

                    <div className={`text-sm sm:text-base font-black shrink-0 ${isExpense ? 'text-rose-400' : 'text-emerald-400'}`}>
                      {isExpense ? '-' : '+'}{formatCOP(Number(tx.amount))}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
