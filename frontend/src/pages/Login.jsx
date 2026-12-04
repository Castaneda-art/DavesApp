import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, User, Eye, EyeOff, Loader2, Sparkles, ExternalLink } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const res = await fetch('https://davesapp.onrender.com/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const result = await res.json();
      
      if (result.success) {
        localStorage.setItem('salon_token', result.data.token);
        localStorage.setItem('salon_role', result.data.role);
        localStorage.setItem('salon_name', result.data.name);
        if (result.data.role === 'COLABORADORA') {
          navigate('/colaboradora');
        } else {
          navigate('/');
        }
      } else {
        setError(result.message || 'Credenciales inválidas');
      }
    } catch (err) {
      setError('Error de conexión con el servidor.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div 
      className="relative min-h-screen w-full flex items-center justify-center bg-cover bg-center font-sans p-4" 
      style={{ backgroundImage: "url('https://pub-f33fcc608cb6407cb590042f167dab55.r2.dev/barber-shop-attributes-doodle-seamless-pattern_1284-11894.avif')" }}
    >
      {/* Overlay oscuro premium para alto contraste */}
      <div className="absolute inset-0 bg-[#150E08]/92 backdrop-blur-sm z-0" />

      {/* Tarjeta de Autenticación */}
      <div className="relative z-10 bg-[#2C1E16] p-6 sm:p-10 rounded-3xl shadow-2xl border border-[#3A2A1E] max-w-md w-full mx-auto animate-fade-in my-auto">
        
        {/* Encabezado con Icono de Marca */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-[#E29547]/15 rounded-2xl border border-[#E29547]/30 flex items-center justify-center mx-auto mb-3 shadow-inner">
            <Sparkles className="w-7 h-7 text-[#E29547]" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            DavesApp
          </h1>
          <p className="text-xs sm:text-sm text-stone-400 mt-1">
            Portal administrativo y de colaboradoras
          </p>
        </div>

        {/* Alerta de Error */}
        {error && (
          <div className="bg-rose-950/40 border border-rose-500/40 text-rose-300 p-3.5 rounded-xl text-xs sm:text-sm text-center mb-6 font-semibold animate-fade-in">
            {error}
          </div>
        )}

        {/* Formulario */}
        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <User className="w-4 h-4 text-[#E29547] shrink-0" />
              Usuario o Correo
            </label>
            <input 
              type="text" 
              required 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#1A120D] text-white border border-[#3A2A1E] focus:border-[#E29547] focus:ring-2 focus:ring-[#E29547]/20 rounded-xl p-3.5 text-sm placeholder:text-stone-600 transition-all outline-none"
              placeholder="admin@davesapp.com"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <Lock className="w-4 h-4 text-[#E29547] shrink-0" />
              Contraseña
            </label>
            <div className="relative">
              <input 
                type={showPassword ? 'text' : 'password'} 
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#1A120D] text-white border border-[#3A2A1E] focus:border-[#E29547] focus:ring-2 focus:ring-[#E29547]/20 rounded-xl p-3.5 pr-11 text-sm placeholder:text-stone-600 transition-all outline-none"
                placeholder="********"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3.5 text-stone-500 hover:text-white transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full bg-[#E29547] hover:bg-[#F2A65A] text-white font-bold rounded-xl py-3.5 text-sm sm:text-base shadow-lg shadow-[#E29547]/20 transition-all duration-300 hover:-translate-y-0.5 active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
          >
            {isLoading && <Loader2 className="w-5 h-5 animate-spin" />}
            <span>{isLoading ? 'Autenticando...' : 'Iniciar Sesión'}</span>
          </button>
        </form>

        {/* Acceso Rápido a Vista Cliente */}
        <div className="mt-8 pt-5 border-t border-[#3A2A1E] text-center">
          <Link 
            to="/cliente"
            className="inline-flex items-center gap-1.5 text-xs text-stone-400 hover:text-[#E29547] transition-colors font-medium"
          >
            <span>Ir al Kiosko Público (Vista Cliente)</span>
            <ExternalLink className="w-4 h-4 shrink-0" />
          </Link>
        </div>
        
      </div>
    </div>
  );
}
