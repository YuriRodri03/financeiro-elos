import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

const IconArrowUpRight = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <line x1="7" y1="17" x2="17" y2="7" />
    <polyline points="7 7 17 7 17 17" />
  </svg>
);

export default function Portal() {
  const navigate = useNavigate();
  const [hoverLente, setHoverLente] = useState(null);
  const [animacaoEntrada, setAnimacaoEntrada] = useState(null);

  const [clienteLogado] = useState(() => {
    try { return JSON.parse(localStorage.getItem('clienteLogadoElos') || 'null'); } catch { return null; }
  });

  const parallaxRef = useRef(null);
  const timerNavegacaoRef = useRef(null);

  // Limpeza garantida do timer de navegação em qualquer dispositivo (mobile e desktop)
  useEffect(() => {
    return () => {
      if (timerNavegacaoRef.current) clearTimeout(timerNavegacaoRef.current);
    };
  }, []);

  // Parallax sutil apenas em dispositivos com mouse
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return;

    const handleMouseMove = (e) => {
      if (!parallaxRef.current) return;
      const x = (e.clientX / window.innerWidth - 0.5) * 14;
      const y = (e.clientY / window.innerHeight - 0.5) * 14;
      parallaxRef.current.style.transform = `scale(1.06) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const handleEntrar = (destino) => {
    if (animacaoEntrada) return;
    setHoverLente(destino);
    setAnimacaoEntrada(destino);

    const rota = destino === 'esquerda' ? '/loja' : '/login';
    const prefereMenosMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    timerNavegacaoRef.current = setTimeout(() => {
      navigate(rota);
    }, prefereMenosMovimento ? 100 : 520);
  };

  return (
    <div className="relative w-full h-dvh overflow-hidden bg-[#14231b] text-[#F7F4EE] flex flex-col justify-between font-sans selection:bg-[#c5a880] selection:text-[#14231b]">
      <style>{`
        @keyframes fadeUp {
          0% { opacity: 0; transform: translateY(18px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes floatSubtle {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-7px); }
        }
        @keyframes zoomLeft {
          0% { transform: scale(1) translate3d(0, 0, 0); opacity: 1; }
          100% { transform: scale(7.5) translate3d(22%, 4%, 0); opacity: 0; }
        }
        @keyframes zoomRight {
          0% { transform: scale(1) translate3d(0, 0, 0); opacity: 1; }
          100% { transform: scale(7.5) translate3d(-22%, 4%, 0); opacity: 0; }
        }

        .anim-fade-up { animation: fadeUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .anim-float { animation: floatSubtle 7s ease-in-out infinite; will-change: transform; }
        .zoom-left { animation: zoomLeft 0.55s cubic-bezier(0.7, 0, 0.2, 1) forwards; pointer-events: none; will-change: transform, opacity; }
        .zoom-right { animation: zoomRight 0.55s cubic-bezier(0.7, 0, 0.2, 1) forwards; pointer-events: none; will-change: transform, opacity; }

        @media (prefers-reduced-motion: reduce) {
          .anim-fade-up, .anim-float, .zoom-left, .zoom-right {
            animation: none !important;
          }
        }
      `}</style>

      {/* --- FUNDO EDITORIAL COM PARALLAX SUTIL --- */}
      <div ref={parallaxRef} className="absolute inset-0 z-0 will-change-transform" style={{ transform: 'scale(1.06)' }}>
        {/* Base Verde Elos */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#1d3026] via-[#14231b] to-[#0e1913]" />

        {/* Iluminação ambiente que reage à lente selecionada */}
        <div
          className={`absolute inset-0 transition-opacity duration-700 ${
            hoverLente === 'esquerda' ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ background: 'radial-gradient(circle at 38% 50%, rgba(197,168,128,0.22) 0%, transparent 58%)' }}
        />
        <div
          className={`absolute inset-0 transition-opacity duration-700 ${
            hoverLente === 'direita' ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ background: 'radial-gradient(circle at 62% 50%, rgba(197,168,128,0.16) 0%, transparent 58%)' }}
        />
        <div
          className={`absolute inset-0 transition-opacity duration-700 ${
            hoverLente === null ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ background: 'radial-gradient(circle at 50% 48%, rgba(197,168,128,0.10) 0%, transparent 55%)' }}
        />
      </div>

      {/* Moldura arquitetônica interna (hairline) */}
      <div className="pointer-events-none fixed inset-3 sm:inset-5 border border-[#c5a880]/15 rounded-xl z-10" />

      {/* Overlay de transição suave na saída */}
      <div className={`absolute inset-0 bg-[#14231b] z-40 pointer-events-none transition-opacity duration-500 ${animacaoEntrada ? 'opacity-100' : 'opacity-0'}`} />

      {/* --- BARRA SUPERIOR --- */}
      <header className={`relative z-20 w-full max-w-6xl mx-auto px-6 sm:px-10 pt-7 sm:pt-9 flex items-center justify-between anim-fade-up transition-all duration-500 ${animacaoEntrada ? '-translate-y-8 opacity-0' : 'opacity-100'}`}>
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-full border border-[#c5a880]/35 bg-[#1d3026] flex items-center justify-center">
            <img src="/favicon.png" alt="Logo Ótica Elos" className="w-4 h-4 object-contain" />
          </div>
          <span className="text-[10px] uppercase tracking-[0.24em] text-[#e6d0a7]/80 font-medium">
            Boutique Óptica
          </span>
        </div>

        <span className="text-[10px] uppercase tracking-[0.22em] text-[#F7F4EE]/50 hidden sm:inline">
          Bela Vista • Fortaleza, CE
        </span>
      </header>

      {/* --- CONTEÚDO CENTRAL: MARCA + ÓCULOS INTERATIVOS --- */}
      <main className="relative z-20 flex-1 flex flex-col items-center justify-center px-5 sm:px-8">
        <div className={`text-center mb-8 sm:mb-10 anim-fade-up transition-all duration-500 ${animacaoEntrada ? '-translate-y-10 opacity-0' : 'opacity-100'}`}>
          <h1 className="font-tradicional italic font-normal text-4xl sm:text-6xl md:text-[4.25rem] text-white leading-none tracking-tight">
            Ótica Elos
          </h1>
          <div className="h-px w-20 bg-gradient-to-r from-transparent via-[#c5a880]/70 to-transparent mx-auto mt-4" />
        </div>

        {/* ÓCULOS ESTRUTURAL E LENTES */}
        <div className="relative w-full max-w-[740px] anim-fade-up" style={{ animationDelay: '0.12s' }}>
          <div
            className={`relative w-full ${
              animacaoEntrada === 'esquerda'
                ? 'zoom-left'
                : animacaoEntrada === 'direita'
                  ? 'zoom-right'
                  : 'anim-float'
            }`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 1000 350"
              className="w-full drop-shadow-[0_24px_38px_rgba(0,0,0,0.65)] pointer-events-none relative z-30"
            >
              <defs>
                <linearGradient id="frameEditorial" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#35312c" />
                  <stop offset="45%" stopColor="#1b1a18" />
                  <stop offset="100%" stopColor="#0b0b0a" />
                </linearGradient>
                <linearGradient id="goldEditorial" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#a88c63" />
                  <stop offset="50%" stopColor="#e6d0a7" />
                  <stop offset="100%" stopColor="#8b7355" />
                </linearGradient>
              </defs>

              {/* Hastes e ponte dourada */}
              <path d="M 80 120 Q 40 115 0 92" fill="none" stroke="url(#goldEditorial)" strokeWidth="9" strokeLinecap="round" />
              <path d="M 920 120 Q 960 115 1000 92" fill="none" stroke="url(#goldEditorial)" strokeWidth="9" strokeLinecap="round" />
              <path d="M 450 140 Q 500 114 550 140" fill="none" stroke="url(#goldEditorial)" strokeWidth="12" strokeLinecap="round" />

              {/* Aros externos */}
              <rect x="80" y="50" width="370" height="250" rx="58" fill="none" stroke="url(#frameEditorial)" strokeWidth="20" />
              <rect x="550" y="50" width="370" height="250" rx="58" fill="none" stroke="url(#frameEditorial)" strokeWidth="20" />

              {/* Filete dourado interno sutil */}
              <rect x="92" y="62" width="346" height="226" rx="48" fill="none" stroke="url(#goldEditorial)" strokeWidth="1.5" strokeOpacity="0.45" />
              <rect x="562" y="62" width="346" height="226" rx="48" fill="none" stroke="url(#goldEditorial)" strokeWidth="1.5" strokeOpacity="0.45" />
            </svg>

            {/* LENTE ESQUERDA: Loja Online (Ação Principal) */}
            <button
              type="button"
              aria-label="Acessar Loja Online"
              onMouseEnter={() => !animacaoEntrada && setHoverLente('esquerda')}
              onMouseLeave={() => !animacaoEntrada && setHoverLente(null)}
              onFocus={() => !animacaoEntrada && setHoverLente('esquerda')}
              onBlur={() => !animacaoEntrada && setHoverLente(null)}
              onTouchStart={() => !animacaoEntrada && setHoverLente('esquerda')}
              onClick={() => handleEntrar('esquerda')}
              className={`absolute top-[14.2%] left-[8%] w-[37%] h-[71.4%] border-0 p-2 cursor-pointer transition-all duration-500 flex flex-col items-center justify-center z-10 overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-[#c5a880] ${
                hoverLente === 'esquerda'
                  ? 'bg-[#c5a880]/30 backdrop-blur-md'
                  : 'bg-[#F7F4EE]/[0.07] backdrop-blur-sm'
              }`}
              style={{ borderRadius: '15.8% / 23.5%' }}
            >
              <span className="font-tradicional italic text-[11px] sm:text-xs text-[#e6d0a7]/80 mb-0.5 sm:mb-1">
                01
              </span>
              <span className={`text-white font-medium tracking-[0.22em] text-xs sm:text-base uppercase transition-transform duration-300 ${hoverLente === 'esquerda' ? 'scale-105' : 'scale-100'}`}>
                Loja
              </span>
              <span className="text-[8px] sm:text-[10px] text-[#F7F4EE]/75 tracking-[0.14em] uppercase mt-1 hidden sm:block">
                Catálogo e Ofertas
              </span>
            </button>

            {/* LENTE DIREITA: Login / Minha Conta */}
            <button
              type="button"
              aria-label={clienteLogado ? 'Acessar Minha Conta' : 'Acessar Página de Login'}
              onMouseEnter={() => !animacaoEntrada && setHoverLente('direita')}
              onMouseLeave={() => !animacaoEntrada && setHoverLente(null)}
              onFocus={() => !animacaoEntrada && setHoverLente('direita')}
              onBlur={() => !animacaoEntrada && setHoverLente(null)}
              onTouchStart={() => !animacaoEntrada && setHoverLente('direita')}
              onClick={() => handleEntrar('direita')}
              className={`absolute top-[14.2%] right-[8%] w-[37%] h-[71.4%] border-0 p-2 cursor-pointer transition-all duration-500 flex flex-col items-center justify-center z-10 overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-[#c5a880] ${
                hoverLente === 'direita'
                  ? 'bg-[#0e1913]/75 backdrop-blur-md'
                  : 'bg-[#0e1913]/35 backdrop-blur-sm'
              }`}
              style={{ borderRadius: '15.8% / 23.5%' }}
            >
              <span className="font-tradicional italic text-[11px] sm:text-xs text-[#c5a880]/75 mb-0.5 sm:mb-1">
                02
              </span>
              <span className={`text-[#e6d0a7] font-medium tracking-[0.22em] text-xs sm:text-base uppercase transition-transform duration-300 ${hoverLente === 'direita' ? 'scale-105' : 'scale-100'}`}>
                {clienteLogado ? 'Conta' : 'Login'}
              </span>
              <span className="text-[8px] sm:text-[10px] text-[#c5a880]/75 tracking-[0.14em] uppercase mt-1 hidden sm:block">
                {clienteLogado ? `Olá, ${clienteLogado.nome?.split(' ')[0]}` : 'Pedidos e Cadastro'}
              </span>
            </button>
          </div>
        </div>

        {/* Legenda dinâmica logo abaixo dos óculos */}
        <p className={`mt-8 sm:mt-10 text-[#e6d0a7] text-[10px] sm:text-xs tracking-[0.24em] uppercase transition-all duration-300 text-center ${animacaoEntrada ? 'opacity-0 translate-y-4' : hoverLente ? 'opacity-100' : 'opacity-65'}`}>
          {hoverLente === 'esquerda'
            ? 'Explorar armações, solares e ofertas'
            : hoverLente === 'direita'
              ? (clienteLogado ? 'Acompanhar seus pedidos' : 'Entrar ou criar sua conta')
              : 'Selecione uma lente para entrar'}
        </p>
      </main>

      {/* --- RODAPÉ EDITORIAL DISCRETO --- */}
      <footer className={`relative z-20 w-full max-w-6xl mx-auto px-6 sm:px-10 pb-7 sm:pb-9 flex flex-col sm:flex-row items-center justify-between gap-2 text-[10px] uppercase tracking-[0.18em] text-[#F7F4EE]/50 transition-all duration-500 ${animacaoEntrada ? 'translate-y-8 opacity-0' : 'opacity-100'}`}>
        <span>Rua Viriato Ribeiro, 321A — Bela Vista</span>
        <a
          href="https://wa.me/5585985506571"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#e6d0a7]/80 hover:text-white transition-colors inline-flex items-center gap-1"
        >
          Atendimento WhatsApp
          <IconArrowUpRight className="w-3 h-3" />
        </a>
      </footer>
    </div>
  );
}