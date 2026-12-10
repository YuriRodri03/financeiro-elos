import React, { useState, useEffect, useMemo, useCallback, useDeferredValue, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProdutos } from '../../hooks/useProdutos';

const OPCAO_RETIRADA_FIXA = {
  id: 'retirada',
  nome: 'Retirar na Loja (Bela Vista)',
  valor: 0.00,
  prazo: 'Disponível para retirada'
};

const CATEGORIAS = [
  { id: 'TODAS', label: 'Todo o Catálogo' },
  { id: 'ARMAÇÃO', label: 'Armações' },
  { id: 'LENTE', label: 'Lentes' },
  { id: 'ÓCULOS DE SOL', label: 'Solar' },
  { id: 'ACESSÓRIOS', label: 'Acessórios' }
];

const LINK_GOOGLE_MAPS =
  'https://www.google.com/maps/search/?api=1&query=Rua+Viriato+Ribeiro,+321A+-+Bela+Vista,+Fortaleza+-+CE';

const LINK_WHATSAPP_RETIRADA =
  'https://wa.me/5585985506571?text=' +
  encodeURIComponent('Olá! Gostaria de saber mais sobre a retirada gratuita na loja da Bela Vista.');

// =======================================================
// HELPER ÚNICO DE IMAGEM (Cache compartilhado em toda a loja)
// =======================================================
function montarUrlFoto(foto, { apiUrl, productId, altaResolucao = false }) {
  if (!foto) return '';
  if (foto.startsWith('http')) {
    const urlLimpa = foto.replace(/^https?:\/\//, '');
    return altaResolucao
      ? `https://wsrv.nl/?url=${urlLimpa}&w=1200&output=webp&q=85`
      : `https://wsrv.nl/?url=${urlLimpa}&w=600&output=webp&q=80`;
  }
  if (foto.startsWith('data:')) return foto;
  return `${apiUrl.replace(/\/$/, '')}/produtos/${productId}/foto?v=1`;
}

// Normaliza status do pedido vindo do banco
function normalizarStatusPedido(status) {
  const s = String(status || '').trim().toUpperCase();
  if (!s || s === 'PENDENTE' || s === 'AGUARDANDO' || s === 'AGUARDANDO_PAGAMENTO') {
    return 'AGUARDANDO_PAGAMENTO';
  }
  if (s === 'PAGO' || s === 'APROVADO' || s === 'CONFIRMADO') {
    return 'PAGO';
  }
  if (s === 'CONCLUIDO' || s === 'ENTREGUE' || s === 'FINALIZADO') {
    return 'CONCLUIDO';
  }
  if (s === 'CANCELADO') {
    return 'CANCELADO';
  }
  return s;
}

// =======================================================
// ÍCONES VETORIAIS FINOS (Sem emojis na interface)
// =======================================================
const IconBag = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
    <line x1="3" y1="6" x2="21" y2="6" />
    <path d="M16 10a4 4 0 0 1-8 0" />
  </svg>
);

const IconSearch = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const IconUser = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const IconClose = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const IconChevronLeft = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polyline points="15 18 9 12 15 6" />
  </svg>
);

const IconChevronRight = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polyline points="9 18 15 12 9 6" />
  </svg>
);

const IconArrowRight = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
);

const IconArrowUpRight = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <line x1="7" y1="17" x2="17" y2="7" />
    <polyline points="7 7 17 7 17 17" />
  </svg>
);

const IconCheck = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const IconGlasses = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="6" cy="14" r="4" />
    <circle cx="18" cy="14" r="4" />
    <path d="M10 14h4" />
    <path d="M2 14V11a2 2 0 0 1 2-2h1" />
    <path d="M22 14V11a2 2 0 0 0-2-2h-1" />
  </svg>
);

const IconStore = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);

const IconTruck = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="1" y="3" width="15" height="13" />
    <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
    <circle cx="5.5" cy="18.5" r="2.5" />
    <circle cx="18.5" cy="18.5" r="2.5" />
  </svg>
);

const IconTag = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
    <line x1="7" y1="7" x2="7.01" y2="7" />
  </svg>
);

const IconMessage = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
  </svg>
);

const IconCreditCard = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
    <line x1="1" y1="10" x2="23" y2="10" />
  </svg>
);

const IconMapPin = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const IconZoom = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
    <line x1="11" y1="8" x2="11" y2="14" />
    <line x1="8" y1="11" x2="14" y2="11" />
  </svg>
);

const IconPackage = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <line x1="16.5" y1="9.4" x2="7.5" y2="4.21" />
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
    <line x1="12" y1="22.08" x2="12" y2="12" />
  </svg>
);

const IconShield = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <polyline points="9 12 11 14 15 10" />
  </svg>
);

const IconEdit = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);

const IconSpinner = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={`animate-spin ${className}`}>
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2.5" strokeOpacity="0.25" />
    <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);

// =======================================================
// SKELETON LOADING EDITORIAL
// =======================================================
function SkeletonLoja() {
  return (
    <div className="min-h-screen bg-[#F7F4EE]">
      <div className="h-[68px] bg-[#F7F4EE] border-b border-[#1d3026]/10 px-6 flex items-center justify-between max-w-7xl mx-auto">
        <div className="h-6 w-32 bg-[#1d3026]/10 rounded animate-pulse" />
        <div className="flex gap-4">
          <div className="h-8 w-20 bg-[#1d3026]/10 rounded animate-pulse" />
          <div className="h-8 w-8 bg-[#1d3026]/10 rounded-full animate-pulse" />
        </div>
      </div>

      <div className="bg-[#1d3026] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="h-14 w-3/4 bg-white/10 rounded animate-pulse" />
            <div className="h-4 w-2/3 bg-white/10 rounded animate-pulse" />
            <div className="flex gap-3 pt-4">
              <div className="h-12 w-40 bg-[#c5a880]/40 rounded-lg animate-pulse" />
              <div className="h-12 w-36 bg-white/10 rounded-lg animate-pulse" />
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="aspect-[4/3] bg-white/10 rounded-xl animate-pulse" />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 md:gap-7">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} className="bg-white rounded-xl border border-[#1d3026]/10 overflow-hidden">
              <div className="aspect-square bg-[#EFECE5] animate-pulse" />
              <div className="p-4 space-y-3">
                <div className="h-2.5 w-16 bg-[#1d3026]/10 rounded animate-pulse" />
                <div className="h-4 w-4/5 bg-[#1d3026]/10 rounded animate-pulse" />
                <div className="h-5 w-24 bg-[#1d3026]/10 rounded animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// =======================================================
// TOAST FLUTUANTE
// =======================================================
function ToastNotificacao({ toast, onClose }) {
  if (!toast) return null;

  const estilos = {
    sucesso: 'bg-[#1d3026] text-[#F7F4EE] border-[#c5a880]/50',
    aviso: 'bg-[#5c4018] text-[#F7F4EE] border-[#c5a880]/40',
    erro: 'bg-[#8B2635] text-white border-white/20',
    info: 'bg-[#1d3026] text-[#F7F4EE] border-white/15'
  };

  return (
    <div className="fixed bottom-6 right-6 z-[150] max-w-sm w-[calc(100%-3rem)] animate-[fadeUp_0.25s_ease_forwards]">
      <div className={`px-5 py-3.5 rounded-xl shadow-2xl border flex items-center justify-between gap-4 ${estilos[toast.tipo] || estilos.info}`}>
        <p className="text-xs font-medium tracking-wide leading-snug">{toast.mensagem}</p>
        <button onClick={onClose} aria-label="Fechar aviso" className="text-white/70 hover:text-white transition-colors flex-shrink-0">
          <IconClose className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

// =======================================================
// MODAL DE TERMOS DE SERVIÇO
// =======================================================
function ModalTermos({ onClose }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6" style={{ animation: 'fadeUp 0.25s ease forwards' }}>
      <div className="absolute inset-0 bg-[#14231b]/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-[#F7F4EE] w-full max-w-2xl max-h-[85vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-[#1d3026]/15">
        <div className="px-6 py-5 md:px-8 md:py-6 flex justify-between items-center bg-[#1d3026] text-[#F7F4EE]">
          <div>
            <p className="text-[10px] tracking-[0.22em] uppercase text-[#c5a880] font-semibold">Ótica Elos</p>
            <h2 className="text-2xl md:text-3xl font-tradicional italic font-medium mt-0.5">Termos de Serviço</h2>
          </div>
          <button onClick={onClose} aria-label="Fechar" className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center text-white/80 hover:bg-white/10 hover:text-white transition-colors">
            <IconClose className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 md:p-8 overflow-y-auto flex-1 text-sm text-[#3c4540] space-y-5 leading-relaxed custom-scrollbar">
          {[
            {
              titulo: '1. Introdução',
              texto: 'Bem-vindo ao e-commerce da Ótica Elos. Ao utilizar nossa loja virtual e finalizar uma compra, você concorda automaticamente com as diretrizes e regras estabelecidas neste documento.'
            },
            {
              titulo: '2. Lentes de Grau e Receituário',
              texto: 'A confecção de lentes oftálmicas com grau requer o envio de uma receita oftalmológica atualizada (emitida há no máximo 1 ano) através do nosso canal oficial de WhatsApp logo após a compra. A Ótica Elos garante a fidelidade da lente em relação à receita enviada, mas não se responsabiliza por eventuais erros médicos na prescrição.'
            },
            {
              titulo: '3. Prazos, Entregas e Frete',
              texto: 'O prazo de produção e entrega começa a ser contabilizado apenas após a confirmação do pagamento e o envio da receita médica (quando aplicável). Você pode optar por retirar gratuitamente em nossa loja física ou calcular o frete de entrega.'
            },
            {
              titulo: '4. Trocas e Devoluções',
              texto: 'Aceitamos a devolução de armações (sem grau) no prazo de até 7 dias corridos após o recebimento, desde que o produto retorne na embalagem original e sem marcas de uso. Lentes de grau são produtos personalizados e fabricados sob medida, portanto, não possuem direito a devolução, exceto em casos de defeitos.'
            }
          ].map((sec) => (
            <div key={sec.titulo} className="bg-white p-5 rounded-xl border border-[#1d3026]/10">
              <h3 className="text-[#1d3026] font-semibold text-xs uppercase tracking-[0.14em] mb-2">{sec.titulo}</h3>
              <p className="text-xs md:text-sm text-gray-600 leading-relaxed">{sec.texto}</p>
            </div>
          ))}
        </div>

        <div className="px-6 py-4 bg-white border-t border-[#1d3026]/10 flex justify-end">
          <button onClick={onClose} className="px-7 py-3 bg-[#1d3026] text-[#F7F4EE] font-medium rounded-lg text-xs uppercase tracking-[0.18em] hover:bg-[#2a4336] transition-colors">
            Estou de Acordo
          </button>
        </div>
      </div>
    </div>
  );
}

// =======================================================
// MODAL DE DETALHES E ZOOM DO PRODUTO
// =======================================================
function ModalDetalhesProduto({ produto, precoPromocional, noCarrinho, adicionarAoCarrinho, apiUrl, onClose }) {
  const [imgIndex, setImgIndex] = useState(0);
  const [superZoom, setSuperZoom] = useState(false);

  const productId = produto?._id || produto?.id;

  const fotos = useMemo(() => {
    if (!produto) return [];
    if (produto.fotos && produto.fotos.length > 0) return produto.fotos;
    return produto.foto ? [produto.foto] : [];
  }, [produto]);

  if (!produto) return null;

  const temDesconto = Boolean(precoPromocional && precoPromocional < produto.preco);
  const percentualOff = temDesconto ? Math.round(((produto.preco - precoPromocional) / produto.preco) * 100) : 0;

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6 bg-[#14231b]/80 backdrop-blur-sm"
      style={{ animation: 'fadeUp 0.25s ease forwards' }}
      onClick={onClose}
    >
      <div
        className="relative bg-white w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row max-h-[90vh] border border-[#1d3026]/15"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Fechar detalhes"
          className="absolute top-4 right-4 z-30 w-9 h-9 bg-white/95 hover:bg-[#1d3026] hover:text-white text-[#1d3026] rounded-full flex items-center justify-center border border-[#1d3026]/15 transition-colors"
        >
          <IconClose className="w-4 h-4" />
        </button>

        {/* GALERIA */}
        <div className="md:w-1/2 bg-[#EFECE5] flex flex-col justify-between p-6 relative">
          {temDesconto && (
            <span className="absolute top-5 left-5 z-20 bg-[#8B2635] text-white text-[10px] font-semibold uppercase tracking-[0.14em] px-3 py-1 rounded">
              -{percentualOff}% OFF
            </span>
          )}

          <div className="relative flex-1 min-h-[260px] max-h-[400px] overflow-auto flex items-center justify-center rounded-xl">
            {fotos[imgIndex] ? (
              <img
                src={montarUrlFoto(fotos[imgIndex], { apiUrl, productId, altaResolucao: superZoom })}
                alt={produto.nome}
                decoding="async"
                onClick={() => setSuperZoom(!superZoom)}
                className={`transition-transform duration-300 object-contain ${
                  superZoom ? 'scale-[2] cursor-zoom-out m-auto' : 'w-full h-full max-h-[340px] cursor-zoom-in drop-shadow-md'
                }`}
              />
            ) : (
              <IconGlasses className="w-16 h-16 text-[#1d3026]/20" />
            )}

            <button
              type="button"
              onClick={() => setSuperZoom(!superZoom)}
              className="absolute bottom-2 right-2 bg-white/95 text-[#1d3026] px-3 py-1.5 rounded-lg text-[10px] font-semibold uppercase tracking-wider border border-[#1d3026]/15 hover:bg-[#1d3026] hover:text-white transition-colors flex items-center gap-1.5"
            >
              <IconZoom className="w-3.5 h-3.5" />
              {superZoom ? 'Reduzir 1x' : 'Ampliar 2x'}
            </button>
          </div>

          {fotos.length > 1 && (
            <div className="flex gap-2.5 justify-center mt-5 overflow-x-auto pb-1">
              {fotos.map((f, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => { setSuperZoom(false); setImgIndex(idx); }}
                  className={`w-14 h-14 rounded-lg overflow-hidden border bg-white flex-shrink-0 transition-all ${
                    idx === imgIndex ? 'border-[#1d3026] ring-1 ring-[#1d3026]' : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <img
                    src={montarUrlFoto(f, { apiUrl, productId })}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-contain p-1"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* INFORMAÇÕES */}
        <div className="md:w-1/2 p-6 md:p-9 flex flex-col justify-between overflow-y-auto bg-white">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-[#8b7355] font-semibold">
              <span>{produto.categoria}</span>
              {produto.referencia && (
                <>
                  <span className="text-gray-300">/</span>
                  <span>Ref. {produto.referencia}</span>
                </>
              )}
            </div>

            <h2 className="font-tradicional text-2xl md:text-3xl italic font-medium text-[#1d3026] leading-snug">
              {produto.nome}
            </h2>

            <div className="pb-4 border-b border-[#1d3026]/10">
              {temDesconto ? (
                <div className="space-y-1">
                  <div className="flex items-baseline gap-3">
                    <span className="font-tradicional italic font-semibold text-[#8B2635] text-3xl">
                      {Number(precoPromocional).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </span>
                    <span className="text-sm text-gray-400 line-through">
                      {Number(produto.preco).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-[#1d3026]">
                    Economia de {(Number(produto.preco) - Number(precoPromocional)).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </p>
                </div>
              ) : (
                <span className="font-tradicional italic font-semibold text-[#1d3026] text-3xl">
                  {Number(produto.preco).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                </span>
              )}
              <p className="text-xs text-gray-500 mt-2">
                PIX ou Cartão • Retirada gratuita na Bela Vista
              </p>
            </div>

            {produto.descricao ? (
              <div className="space-y-1.5">
                <h4 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8b7355]">
                  Especificações
                </h4>
                <p className="text-xs md:text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">
                  {produto.descricao}
                </p>
              </div>
            ) : (
              <p className="text-xs text-gray-500 leading-relaxed">
                Armação selecionada com garantia Ótica Elos. Compatível com lentes de grau sob medida mediante envio de receita após a compra.
              </p>
            )}
          </div>

          <div className="pt-6 mt-6 border-t border-[#1d3026]/10 space-y-3">
            <button
              onClick={() => {
                const produtoParaCarrinho = temDesconto ? { ...produto, preco: precoPromocional, precoOriginal: produto.preco } : produto;
                adicionarAoCarrinho(produtoParaCarrinho);
                onClose();
              }}
              disabled={noCarrinho}
              className={`w-full py-4 rounded-lg font-medium text-xs uppercase tracking-[0.2em] transition-colors flex items-center justify-center gap-2.5 ${
                noCarrinho
                  ? 'bg-[#EFECE5] text-gray-500 cursor-not-allowed'
                  : 'bg-[#1d3026] text-[#F7F4EE] hover:bg-[#2b4537]'
              }`}
            >
              {noCarrinho ? (
                <>
                  <IconCheck className="w-4 h-4" />
                  Na sua sacola
                </>
              ) : (
                <>
                  <IconBag className="w-4 h-4" />
                  Adicionar à Sacola
                </>
              )}
            </button>

            <div className="flex items-center justify-center gap-2 text-[11px] text-gray-500">
              <IconShield className="w-3.5 h-3.5 text-[#8b7355]" />
              <span>Troca facilitada em até 7 dias para armações sem grau</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// =======================================================
// CARD DE PRODUTO EDITORIAL (Limpo e memoizado)
// =======================================================
const ProdutoCard = React.memo(function ProdutoCard({
  produto,
  noCarrinho,
  adicionarAoCarrinho,
  abrirDetalhes,
  apiUrl,
  precoPromocional
}) {
  const [imgIndex, setImgIndex] = useState(0);
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);
  const [imgCarregada, setImgCarregada] = useState(false);

  const productId = produto._id || produto.id;
  const fotos = useMemo(
    () => (produto.fotos && produto.fotos.length > 0 ? produto.fotos : produto.foto ? [produto.foto] : []),
    [produto.fotos, produto.foto]
  );
  const fotoAtual = fotos[imgIndex];

  const temDesconto = Boolean(precoPromocional && precoPromocional < produto.preco);
  const percentualOff = temDesconto
    ? Math.round(((produto.preco - precoPromocional) / produto.preco) * 100)
    : 0;

  const nextImg = (e) => {
    if (e) e.stopPropagation();
    if (fotos.length <= 1) return;
    setImgCarregada(false);
    setImgIndex((prev) => (prev + 1) % fotos.length);
  };

  const prevImg = (e) => {
    if (e) e.stopPropagation();
    if (fotos.length <= 1) return;
    setImgCarregada(false);
    setImgIndex((prev) => (prev === 0 ? fotos.length - 1 : prev - 1));
  };

  const handleTouchStart = (e) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };
  const handleTouchMove = (e) => { setTouchEnd(e.targetTouches[0].clientX); };
  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    if (distance > 50) nextImg();
    if (distance < -50) prevImg();
  };

  return (
    <article className="group bg-white rounded-xl overflow-hidden border border-[#1d3026]/10 hover:border-[#c5a880] transition-all duration-300 flex flex-col">
      {/* ÁREA DE ESTÚDIO */}
      <div
        onClick={() => abrirDetalhes(produto)}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="aspect-[4/4] bg-[#EFECE5] relative overflow-hidden flex items-center justify-center p-5 md:p-8 cursor-pointer group/galeria"
      >
        {temDesconto && (
          <span className="absolute top-3 left-3 z-20 bg-[#8B2635] text-white text-[10px] font-semibold uppercase tracking-[0.12em] px-2.5 py-1 rounded">
            -{percentualOff}%
          </span>
        )}

        {!imgCarregada && fotoAtual && (
          <div className="absolute inset-0 bg-[#E8E3D9] animate-pulse z-0" />
        )}

        {fotoAtual ? (
          <img
            src={montarUrlFoto(fotoAtual, { apiUrl, productId })}
            alt={produto.nome}
            loading="lazy"
            decoding="async"
            onLoad={() => setImgCarregada(true)}
            onError={(e) => {
              e.target.style.display = 'none';
              if (e.target.nextSibling) e.target.nextSibling.style.display = 'flex';
              setImgCarregada(true);
            }}
            className={`w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 relative z-10 ${imgCarregada ? 'opacity-100' : 'opacity-0'}`}
          />
        ) : null}

        <div className={`items-center justify-center text-[#1d3026]/20 absolute inset-0 pointer-events-none z-0 ${fotoAtual && imgCarregada ? 'hidden' : (!fotoAtual ? 'flex' : 'hidden')}`}>
          <IconGlasses className="w-12 h-12" />
        </div>

        {fotos.length > 1 && (
          <>
            <button
              onClick={prevImg}
              aria-label="Foto anterior"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-[#1d3026] w-7 h-7 rounded-full flex items-center justify-center shadow-sm opacity-75 md:opacity-0 md:group-hover/galeria:opacity-100 transition-opacity z-20"
            >
              <IconChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={nextImg}
              aria-label="Próxima foto"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-[#1d3026] w-7 h-7 rounded-full flex items-center justify-center shadow-sm opacity-75 md:opacity-0 md:group-hover/galeria:opacity-100 transition-opacity z-20"
            >
              <IconChevronRight className="w-3.5 h-3.5" />
            </button>
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-20">
              {fotos.map((_, idx) => (
                <span
                  key={idx}
                  className={`h-1 rounded-full transition-all duration-300 ${idx === imgIndex ? 'bg-[#1d3026] w-4' : 'bg-[#1d3026]/25 w-1.5'}`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* INFORMAÇÕES */}
      <div className="p-4 md:p-5 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.14em] text-[#8b7355] font-medium">
          <span className="truncate">{produto.categoria}</span>
          {produto.referencia && <span className="text-gray-400 flex-shrink-0">{produto.referencia}</span>}
        </div>

        <h3
          onClick={() => abrirDetalhes(produto)}
          className="font-medium text-[#1d3026] text-xs md:text-sm leading-snug line-clamp-2 mt-1.5 group-hover:text-[#8b7355] transition-colors cursor-pointer"
        >
          {produto.nome}
        </h3>

        <div className="mt-3 mb-4">
          {temDesconto ? (
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="font-tradicional italic font-semibold text-[#8B2635] text-lg md:text-xl">
                {Number(precoPromocional).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
              </span>
              <span className="text-[11px] text-gray-400 line-through">
                {Number(produto.preco).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
              </span>
            </div>
          ) : (
            <span className="font-tradicional italic font-semibold text-[#1d3026] text-lg md:text-xl">
              {Number(produto.preco).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            const produtoParaCarrinho = temDesconto
              ? { ...produto, preco: precoPromocional, precoOriginal: produto.preco }
              : produto;
            adicionarAoCarrinho(produtoParaCarrinho);
          }}
          disabled={noCarrinho}
          className={`mt-auto w-full py-2.5 px-3 rounded-lg text-[10px] md:text-[11px] font-medium uppercase tracking-[0.16em] transition-colors flex items-center justify-center gap-2 ${
            noCarrinho
              ? 'bg-[#EFECE5] text-gray-500 cursor-not-allowed'
              : 'bg-[#1d3026] text-[#F7F4EE] hover:bg-[#c5a880] hover:text-[#1d3026]'
          }`}
        >
          {noCarrinho ? (
            <>
              <IconCheck className="w-3.5 h-3.5" />
              Na sacola
            </>
          ) : (
            <>
              <IconBag className="w-3.5 h-3.5" />
              Adicionar
            </>
          )}
        </button>
      </div>
    </article>
  );
});

// =======================================================
// HERO EDITORIAL 50/50
// =======================================================
function HeroEditorial({
  produtosDestaque = [],
  totalPromos,
  obterPrecoPromocional,
  onAbrirDetalhes,
  onExplorar,
  onVerPromos,
  apiUrl
}) {
  const [indiceAtual, setIndiceAtual] = useState(0);
  const [pausado, setPausado] = useState(false);
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);

  useEffect(() => {
    if (pausado || produtosDestaque.length <= 1) return;
    const timer = setInterval(() => {
      setIndiceAtual((prev) => (prev + 1) % produtosDestaque.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [pausado, produtosDestaque.length]);

  const irProximo = () => {
    if (produtosDestaque.length <= 1) return;
    setIndiceAtual((prev) => (prev + 1) % produtosDestaque.length);
  };

  const irAnterior = () => {
    if (produtosDestaque.length <= 1) return;
    setIndiceAtual((prev) => (prev === 0 ? produtosDestaque.length - 1 : prev - 1));
  };

  const handleTouchStart = (e) => {
    setPausado(true);
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };
  const handleTouchMove = (e) => { setTouchEnd(e.targetTouches[0].clientX); };
  const handleTouchEnd = () => {
    setPausado(false);
    if (!touchStart || !touchEnd) return;
    const distancia = touchStart - touchEnd;
    if (distancia > 45) irProximo();
    if (distancia < -45) irAnterior();
  };

  const indiceSeguro = produtosDestaque.length > 0 ? indiceAtual % produtosDestaque.length : 0;
  const produtoAtual = produtosDestaque[indiceSeguro];
  const precoPromo = produtoAtual ? obterPrecoPromocional(produtoAtual) : null;
  const temDesconto = Boolean(produtoAtual && precoPromo && precoPromo < produtoAtual.preco);
  const percentualOff = temDesconto
    ? Math.round(((produtoAtual.preco - precoPromo) / produtoAtual.preco) * 100)
    : 0;

  const fotoHero = produtoAtual
    ? (produtoAtual.fotos?.length > 0 ? produtoAtual.fotos[0] : produtoAtual.foto)
    : '';

  const numeroAtual = String(indiceSeguro + 1).padStart(2, '0');
  const numeroTotal = String(produtosDestaque.length).padStart(2, '0');

  return (
    <section className="bg-[#1d3026] text-[#F7F4EE] border-b border-[#c5a880]/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* COLUNA EDITORIAL ESQUERDA */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
            <h1 className="font-tradicional text-4xl sm:text-5xl lg:text-6xl italic font-normal leading-[1.08] text-white">
              Mais que óculos, <br className="hidden sm:block" />
              <span className="text-[#e6d0a7]">criando um elo com você.</span>
            </h1>

            <p className="text-sm md:text-base text-[#F7F4EE]/75 max-w-lg mx-auto lg:mx-0 leading-relaxed">
              Armações selecionadas com acabamento preciso e lentes de grau sob medida. Finalize online e envie sua receita diretamente para nossos consultores.
            </p>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
              <button
                onClick={onExplorar}
                className="px-7 py-3.5 bg-[#c5a880] hover:bg-[#d6bc97] text-[#1d3026] font-semibold text-xs uppercase tracking-[0.18em] rounded-lg transition-colors inline-flex items-center gap-2.5"
              >
                Explorar Coleção
                <IconArrowRight className="w-4 h-4" />
              </button>

              {totalPromos > 0 && (
                <button
                  onClick={onVerPromos}
                  className="px-6 py-3.5 border border-[#F7F4EE]/25 hover:border-[#c5a880] text-[#F7F4EE] hover:text-[#e6d0a7] font-medium text-xs uppercase tracking-[0.18em] rounded-lg transition-colors"
                >
                  Ofertas ({totalPromos})
                </button>
              )}
            </div>

            <div className="grid grid-cols-3 gap-4 pt-6 mt-6 border-t border-white/10 max-w-lg mx-auto lg:mx-0 text-left">
              <div>
                <p className="text-xs font-semibold text-[#e6d0a7]">Retirada Grátis</p>
                <p className="text-[11px] text-white/60 mt-0.5">Bela Vista, Fortaleza - CE</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-[#e6d0a7]">Lentes Sob Medida</p>
                <p className="text-[11px] text-white/60 mt-0.5">Receita via WhatsApp</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-[#e6d0a7]">Pagamento Seguro</p>
                <p className="text-[11px] text-white/60 mt-0.5">PIX ou Cartão</p>
              </div>
            </div>
          </div>

          {/* COLUNA VITRINE DIREITA */}
          {produtoAtual && (
            <div
              className="lg:col-span-6 w-full"
              onMouseEnter={() => setPausado(true)}
              onMouseLeave={() => setPausado(false)}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
            >
              <div className="bg-[#F7F4EE] text-[#1d3026] rounded-xl overflow-hidden border border-[#c5a880]/30 shadow-2xl">
                <div
                  onClick={() => onAbrirDetalhes(produtoAtual)}
                  className="aspect-[16/11] bg-[#EFECE5] relative flex items-center justify-center p-8 cursor-pointer group"
                >
                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-20">
                    <span className="text-[10px] uppercase tracking-[0.18em] text-[#1d3026]/70 font-semibold bg-white/85 px-3 py-1 rounded">
                      {produtoAtual.categoria}
                    </span>
                    {temDesconto && (
                      <span className="bg-[#8B2635] text-white text-[10px] font-semibold uppercase tracking-[0.14em] px-2.5 py-1 rounded">
                        -{percentualOff}% OFF
                      </span>
                    )}
                  </div>

                  <img
                    key={produtoAtual._id || produtoAtual.id}
                    src={montarUrlFoto(fotoHero, { apiUrl, productId: produtoAtual._id || produtoAtual.id })}
                    alt={produtoAtual.nome}
                    fetchPriority="high"
                    decoding="async"
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 animate-[fadeUp_0.3s_ease_forwards]"
                  />
                </div>

                {/* RODAPÉ ARQUITETÔNICO DO SLIDE */}
                <div className="px-5 py-4 sm:px-6 sm:py-5 bg-white flex items-center justify-between gap-4 border-t border-[#1d3026]/10">
                  <div
                    onClick={() => onAbrirDetalhes(produtoAtual)}
                    className="min-w-0 cursor-pointer"
                  >
                    <h3 className="text-sm font-medium text-[#1d3026] truncate hover:text-[#8b7355] transition-colors">
                      {produtoAtual.nome}
                    </h3>
                    <div className="flex items-baseline gap-2.5 mt-1">
                      {temDesconto ? (
                        <>
                          <span className="font-tradicional italic font-semibold text-[#8B2635] text-xl">
                            {Number(precoPromo).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                          </span>
                          <span className="text-xs text-gray-400 line-through">
                            {Number(produtoAtual.preco).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                          </span>
                        </>
                      ) : (
                        <span className="font-tradicional italic font-semibold text-[#1d3026] text-xl">
                          {Number(produtoAtual.preco).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 flex-shrink-0">
                    {produtosDestaque.length > 1 && (
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] font-medium text-gray-400 mr-1 tabular-nums hidden sm:inline">
                          {numeroAtual} / {numeroTotal}
                        </span>
                        <button
                          type="button"
                          aria-label="Peça anterior"
                          onClick={irAnterior}
                          className="w-8 h-8 rounded-lg border border-[#1d3026]/15 hover:bg-[#1d3026] hover:text-white text-[#1d3026] flex items-center justify-center transition-colors"
                        >
                          <IconChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          aria-label="Próxima peça"
                          onClick={irProximo}
                          className="w-8 h-8 rounded-lg border border-[#1d3026]/15 hover:bg-[#1d3026] hover:text-white text-[#1d3026] flex items-center justify-center transition-colors"
                        >
                          <IconChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => onAbrirDetalhes(produtoAtual)}
                      className="px-4 py-2 bg-[#1d3026] hover:bg-[#2a4336] text-[#F7F4EE] text-[10px] font-medium uppercase tracking-[0.16em] rounded-lg transition-colors"
                    >
                      Detalhes
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// =======================================================
// SEÇÃO EDITORIAL: COMO COMPRAR COM GRAU EM 3 PASSOS
// =======================================================
function SecaoComoFunciona() {
  const passos = [
    {
      numero: '01',
      titulo: 'Escolha sua armação',
      descricao: 'Explore nossa curadoria de modelos oftálmicos e solares. Clique em qualquer peça para ver fotos ampliadas e medidas.'
    },
    {
      numero: '02',
      titulo: 'Finalize com segurança',
      descricao: 'Informe na sacola se o óculos será com grau ou apenas para descanso, escolha entrega ou retirada grátis e pague via PIX ou cartão.'
    },
    {
      numero: '03',
      titulo: 'Envie sua receita no WhatsApp',
      descricao: 'Após a reserva, envie uma foto da sua receita oftalmológica pelo nosso WhatsApp oficial. Nossa equipe acompanha cada etapa da montagem.'
    }
  ];

  return (
    <section className="bg-white border-y border-[#1d3026]/10 py-16 md:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#8b7355] font-semibold">
            Lentes Sob Medida
          </p>
          <h2 className="font-tradicional text-3xl md:text-4xl italic text-[#1d3026] mt-2">
            Como comprar seus óculos com grau online
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {passos.map((passo) => (
            <div key={passo.numero} className="pt-6 border-t border-[#1d3026]/15 space-y-3">
              <span className="font-tradicional italic text-3xl text-[#c5a880]">{passo.numero}</span>
              <h3 className="text-base font-semibold text-[#1d3026]">{passo.titulo}</h3>
              <p className="text-xs md:text-sm text-gray-600 leading-relaxed">{passo.descricao}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// =======================================================
// SEÇÃO EDITORIAL: LOJA FÍSICA NA BELA VISTA
// =======================================================
function SecaoLojaFisica() {
  return (
    <section className="bg-[#EFECE5] py-16 md:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#1d3026] text-[#F7F4EE] rounded-2xl p-8 md:p-12 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#c5a880] font-semibold">
              Atendimento Presencial & Consultoria
            </p>
            <h2 className="font-tradicional text-3xl md:text-4xl italic font-normal text-white leading-snug">
              Visite nossa loja física na Bela Vista ou converse por vídeo.
            </h2>
            <p className="text-sm text-[#F7F4EE]/75 leading-relaxed max-w-xl">
              Prefere provar as armações pessoalmente ou tirar dúvidas sobre o formato ideal para o seu rosto? Você pode retirar seu pedido gratuitamente em nossa unidade ou solicitar uma consultoria óptica pelo WhatsApp.
            </p>
          </div>

          <div className="lg:col-span-5 bg-white/5 border border-white/15 rounded-xl p-6 space-y-3">
            <a
              href={LINK_GOOGLE_MAPS}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-start justify-between gap-3 p-3 -m-1 rounded-lg hover:bg-white/10 transition-colors"
            >
              <div className="flex items-start gap-3">
                <IconMapPin className="w-4 h-4 text-[#c5a880] mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-white group-hover:text-[#e6d0a7] transition-colors">
                    Unidade Bela Vista
                  </p>
                  <p className="text-xs text-white/75 mt-0.5">
                    Rua Viriato Ribeiro, 321A — Fortaleza, CE
                  </p>
                  <span className="text-[10px] uppercase tracking-[0.14em] text-[#c5a880] inline-block mt-1">
                    Ver no Google Maps
                  </span>
                </div>
              </div>
              <IconArrowUpRight className="w-4 h-4 text-[#c5a880] flex-shrink-0 mt-0.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </a>

            <div className="h-px bg-white/10" />

            <a
              href={LINK_WHATSAPP_RETIRADA}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-start justify-between gap-3 p-3 -m-1 rounded-lg hover:bg-white/10 transition-colors"
            >
              <div className="flex items-start gap-3">
                <IconStore className="w-4 h-4 text-[#c5a880] mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-white group-hover:text-[#e6d0a7] transition-colors">
                    Retirada Gratuita
                  </p>
                  <p className="text-xs text-white/75 mt-0.5">
                    Compre no site e retire sem custo de frete na loja.
                  </p>
                  <span className="text-[10px] uppercase tracking-[0.14em] text-[#c5a880] inline-block mt-1">
                    Tirar dúvidas no WhatsApp
                  </span>
                </div>
              </div>
              <IconArrowUpRight className="w-4 h-4 text-[#c5a880] flex-shrink-0 mt-0.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </a>

            <a
              href="https://wa.me/5585985506571"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full mt-2 py-3.5 px-5 bg-[#c5a880] hover:bg-[#d6bc97] text-[#1d3026] font-semibold text-xs uppercase tracking-[0.16em] rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <IconMessage className="w-4 h-4" />
              Falar com Consultor
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

// =======================================================
// COMPONENTE PRINCIPAL: LOJA ONLINE
// =======================================================
export default function HomeLoja() {
  const navigate = useNavigate();
  const { data: produtos = [], isLoading: carregando } = useProdutos();

  const [busca, setBusca] = useState('');
  const buscaDiferida = useDeferredValue(busca);
  const [categoriaAtiva, setCategoriaAtiva] = useState('TODAS');
  const [ordenacao, setOrdenacao] = useState('DESTAQUE');
  const [pagandoPedidoId, setPagandoPedidoId] = useState(null);
  const [toast, setToast] = useState(null);

  const catalogoRef = useRef(null);
  const toastTimerRef = useRef(null);
  const retornoVerificadoRef = useRef(false);

  const gatewayHandle = import.meta.env.VITE_INFINITEPAY_USER || '';
  const apiUrl = import.meta.env.VITE_API_URL || 'https://elos-server.onrender.com/api';

  const [clienteLogado, setClienteLogado] = useState(() => {
    try { return JSON.parse(localStorage.getItem('clienteLogadoElos') || 'null'); } catch { return null; }
  });

  const [mostrarTermos, setMostrarTermos] = useState(false);
  const [produtoEmDestaque, setProdutoEmDestaque] = useState(null);

  const [carrinho, setCarrinho] = useState(() => {
    try { return JSON.parse(localStorage.getItem('carrinhoVirtualElos')) || []; } catch { return []; }
  });

  const [cupomDigitado, setCupomDigitado] = useState('');
  const [cupomAtivo, setCupomAtivo] = useState(null);
  const [validandoCupom, setValidandoCupom] = useState(false);
  const [mostrarCampoCupom, setMostrarCampoCupom] = useState(false);

  const [cepFrete, setCepFrete] = useState('');
  const [calculandoFrete, setCalculandoFrete] = useState(false);
  const [opcoesFrete, setOpcoesFrete] = useState([OPCAO_RETIRADA_FIXA]);
  const [freteSelecionado, setFreteSelecionado] = useState(OPCAO_RETIRADA_FIXA);
  const [mostrarCalcFrete, setMostrarCalcFrete] = useState(false);

  const [mostrarCarrinho, setMostrarCarrinho] = useState(false);
  const [editandoDadosCheckout, setEditandoDadosCheckout] = useState(false);
  const [processando, setProcessando] = useState(false);
  const [pedidoFinalizado, setPedidoFinalizado] = useState(null);
  const [abaAtiva, setAbaAtiva] = useState('VITRINE'); // VITRINE | MEUS_PEDIDOS | MEUS_DADOS
  const [meusPedidos, setMeusPedidos] = useState([]);

  const [dadosCliente, setDadosCliente] = useState({
    nome: clienteLogado?.nome || '',
    telefone: clienteLogado?.telefone || '',
    cpf: clienteLogado?.cpf || '',
    endereco: clienteLogado?.endereco || '',
    temGrau: null
  });

  // Formulário da aba "Meus Dados"
  const [formPerfil, setFormPerfil] = useState({
    nome: clienteLogado?.nome || '',
    telefone: clienteLogado?.telefone || '',
    email: clienteLogado?.email || '',
    endereco: clienteLogado?.endereco || '',
    novaSenha: '',
    confirmarNovaSenha: ''
  });
  const [salvandoPerfil, setSalvandoPerfil] = useState(false);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const mostrarToast = useCallback((mensagem, tipo = 'info') => {
    setToast({ mensagem, tipo });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 4500);
  }, []);

  const mapaPromocoes = useMemo(() => {
    const map = new Map();
    (produtos || []).forEach((p) => {
      if (p.categoria === 'PROMO_CATE') map.set(p.nome, p);
    });
    return map;
  }, [produtos]);

  const obterPrecoPromocional = useCallback((produto) => {
    const regraPromo = mapaPromocoes.get(`PROMOCAO_${produto.categoria}`);
    if (!regraPromo) return null;

    let precoComDesconto = Number(produto.preco);
    const valorDesconto = Number(regraPromo.preco);

    if (regraPromo.referencia === 'PERCENTUAL') {
      precoComDesconto = precoComDesconto - (precoComDesconto * (valorDesconto / 100));
    } else {
      precoComDesconto = precoComDesconto - valorDesconto;
    }
    return Math.max(0, precoComDesconto);
  }, [mapaPromocoes]);

  const idsNoCarrinho = useMemo(() => new Set(carrinho.map((i) => i._id)), [carrinho]);

  const temPromocaoNoCarrinho = useMemo(() => {
    return carrinho.some((i) => i.categoria === 'UPSELL' || i.precoOriginal);
  }, [carrinho]);

  useEffect(() => {
    localStorage.setItem('carrinhoVirtualElos', JSON.stringify(carrinho));
  }, [carrinho]);

  const obterHeadersCliente = useCallback((comJson = false) => {
    const h = {};
    if (comJson) h['Content-Type'] = 'application/json';
    if (clienteLogado?.token) h['Authorization'] = `Bearer ${clienteLogado.token}`;
    return h;
  }, [clienteLogado]);

  const tratarSessaoClienteExpirada = useCallback(() => {
    localStorage.removeItem('clienteLogadoElos');
    setClienteLogado(null);
    localStorage.setItem('redirect_pos_login', 'loja');
    mostrarToast('Sua sessão expirou. Faça login novamente.', 'aviso');
    navigate('/login');
  }, [navigate, mostrarToast]);

  const recarregarMeusPedidos = useCallback(async () => {
    if (!clienteLogado?.token) {
      tratarSessaoClienteExpirada();
      return;
    }
    try {
      const res = await fetch(`${apiUrl}/meus-pedidos`, {
        headers: obterHeadersCliente()
      });
      if (res.status === 401) {
        tratarSessaoClienteExpirada();
        return;
      }
      if (res.ok) setMeusPedidos(await res.json());
    } catch {}
  }, [apiUrl, clienteLogado, obterHeadersCliente, tratarSessaoClienteExpirada]);

  // Verifica retorno do pagamento na URL (?order_nsu=...&transaction_nsu=...&slug=...)
  useEffect(() => {
    if (retornoVerificadoRef.current) return;
    const params = new URLSearchParams(window.location.search);
    const orderNsu = params.get('order_nsu');
    const transactionNsu = params.get('transaction_nsu');
    const slug = params.get('slug') || params.get('invoice_slug');

    if (!orderNsu) return;
    retornoVerificadoRef.current = true;

    // Limpa os parâmetros da URL sem recarregar a página
    window.history.replaceState({}, '', window.location.pathname);

    (async () => {
      if (transactionNsu && slug) {
        try {
          const res = await fetch(`${apiUrl}/infinitepay/verificar-pagamento`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ order_nsu: orderNsu, transaction_nsu: transactionNsu, slug })
          });
          const data = await res.json().catch(() => ({}));
          if (res.ok && data.paid) {
            mostrarToast(`Pagamento do pedido #${orderNsu} confirmado com sucesso.`, 'sucesso');
          } else {
            mostrarToast(`Recebemos seu retorno do pedido #${orderNsu}. Assim que o pagamento compensar, o status será atualizado.`, 'info');
          }
        } catch {
          mostrarToast(`Retorno do pedido #${orderNsu} registrado. Confira o status em Meus Pedidos.`, 'info');
        }
      } else {
        mostrarToast(`Pedido #${orderNsu} localizado. Confira o status abaixo.`, 'info');
      }

      if (clienteLogado?.token) {
        setAbaAtiva('MEUS_PEDIDOS');
        try {
          const resPedidos = await fetch(`${apiUrl}/meus-pedidos`, {
            headers: { Authorization: `Bearer ${clienteLogado.token}` }
          });
          if (resPedidos.ok) setMeusPedidos(await resPedidos.json());
        } catch {}
      }
    })();
  }, [apiUrl, clienteLogado, mostrarToast]);

  useEffect(() => {
    if (abaAtiva !== 'MEUS_PEDIDOS' || !clienteLogado?.token) return;

    let ativo = true;
    (async () => {
      try {
        const res = await fetch(`${apiUrl}/meus-pedidos`, {
          headers: { Authorization: `Bearer ${clienteLogado.token}` }
        });
        if (res.status === 401 && ativo) {
          tratarSessaoClienteExpirada();
          return;
        }
        if (res.ok && ativo) setMeusPedidos(await res.json());
      } catch {}
    })();

    return () => { ativo = false; };
  }, [abaAtiva, clienteLogado, apiUrl, tratarSessaoClienteExpirada]);

  // Função unificada de pagamento (não envia phone_number e não desloga o cliente por erro do gateway)
  const iniciarPagamento = useCallback(async (pedido) => {
    if (!pedido) return false;
    const idControle = pedido._id || pedido.id || pedido.numeroPedidoOnline;
    setPagandoPedidoId(idControle);

    try {
      const handleLimpo = String(gatewayHandle || '').replace(/^[$@]+/, '').trim();
      const redirectUrl = window.location.origin.startsWith('https://')
        ? `${window.location.origin}/loja`
        : undefined;

      const payload = {
        ...(handleLimpo ? { handle: handleLimpo } : {}),
        order_nsu: String(pedido.numeroPedidoOnline || idControle),
        ...(redirectUrl ? { redirect_url: redirectUrl } : {})
      };

      const res = await fetch(`${apiUrl}/infinitepay/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json().catch(() => ({}));
      const linkCheckout = data.url || data.link || data?.data?.url;

      if (res.ok && linkCheckout) {
        // Redireciona na mesma aba para evitar bloqueio de pop-up e voltar direto para /loja
        window.location.href = linkCheckout;
        return true;
      }

      console.error('Erro no checkout:', res.status, data);
      mostrarToast(
        data.error || data.message || 'Não foi possível abrir o pagamento agora. Tente novamente em Meus Pedidos ou pelo WhatsApp.',
        'erro'
      );
      return false;
    } catch (err) {
      console.error('Erro ao conectar com o pagamento:', err);
      mostrarToast('Erro de conexão ao iniciar o pagamento. Tente novamente em instantes.', 'erro');
      return false;
    } finally {
      setPagandoPedidoId(null);
    }
  }, [apiUrl, gatewayHandle, mostrarToast]);

  const produtoUpsell = useMemo(() => {
    return (produtos || []).find((p) => p.categoria === 'UPSELL' && p.quantidade > 0);
  }, [produtos]);

  const calculosCarrinho = useMemo(() => {
    const subtotalBruto = carrinho.reduce((total, item) => total + Number(item.preco), 0);
    let descontoCupom = 0;

    if (cupomAtivo && !temPromocaoNoCarrinho) {
      if (cupomAtivo.tipo === 'PERCENTUAL') {
        descontoCupom = subtotalBruto * (Number(cupomAtivo.valor) / 100);
      } else {
        descontoCupom = Math.min(Number(cupomAtivo.valor), subtotalBruto);
      }
    }

    const valorFrete = freteSelecionado ? freteSelecionado.valor : 0;
    const totalFinal = Math.max(0, subtotalBruto - descontoCupom) + valorFrete;

    return { subtotalBruto, descontoCupom, valorFrete, totalFinal };
  }, [carrinho, cupomAtivo, temPromocaoNoCarrinho, freteSelecionado]);

  const totalPromosAtivas = useMemo(() => {
    return (produtos || []).filter((p) => {
      if (!(p.quantidade > 0 || p.categoria === 'LENTE') || p.categoria === 'UPSELL' || p.categoria === 'PROMO_CATE') return false;
      const promo = obterPrecoPromocional(p);
      return promo !== null && promo < p.preco;
    }).length;
  }, [produtos, obterPrecoPromocional]);

  const produtosDestaqueHero = useMemo(() => {
    const elegiveis = (produtos || []).filter(
      (p) =>
        p.quantidade > 0 &&
        p.categoria !== 'UPSELL' &&
        p.categoria !== 'PROMO_CATE' &&
        ((p.fotos && p.fotos.length > 0) || p.foto)
    );

    const ordenados = [...elegiveis].sort((a, b) => {
      const promoA = obterPrecoPromocional(a) ? 1 : 0;
      const promoB = obterPrecoPromocional(b) ? 1 : 0;
      return promoB - promoA;
    });

    return ordenados.slice(0, 6);
  }, [produtos, obterPrecoPromocional]);

  const produtosLoja = useMemo(() => {
    let filtrados = (produtos || []).filter((p) =>
      (p.quantidade > 0 || p.categoria === 'LENTE') &&
      p.categoria !== 'UPSELL' &&
      p.categoria !== 'PROMO_CATE'
    );

    if (buscaDiferida) {
      const termo = buscaDiferida.toLowerCase();
      filtrados = filtrados.filter((p) =>
        (p.nome || '').toLowerCase().includes(termo) ||
        (p.referencia || '').toLowerCase().includes(termo) ||
        (p.descricao || '').toLowerCase().includes(termo)
      );
    }

    if (categoriaAtiva !== 'TODAS') {
      filtrados = filtrados.filter((p) => p.categoria === categoriaAtiva);
    }

    if (ordenacao === 'PROMOCAO') {
      filtrados = filtrados.filter((p) => {
        const promo = obterPrecoPromocional(p);
        return promo !== null && promo < p.preco;
      });
    } else if (ordenacao === 'MENOR_PRECO') {
      filtrados = [...filtrados].sort(
        (a, b) => (obterPrecoPromocional(a) ?? a.preco) - (obterPrecoPromocional(b) ?? b.preco)
      );
    } else if (ordenacao === 'MAIOR_PRECO') {
      filtrados = [...filtrados].sort(
        (a, b) => (obterPrecoPromocional(b) ?? b.preco) - (obterPrecoPromocional(a) ?? a.preco)
      );
    }

    return filtrados;
  }, [produtos, buscaDiferida, categoriaAtiva, ordenacao, obterPrecoPromocional]);

  const validarCupomServidor = async () => {
    if (!cupomDigitado.trim()) return;
    setValidandoCupom(true);
    try {
      const cpfConsulta = clienteLogado?.cpf || dadosCliente.cpf || '';
      const queryCpf = cpfConsulta ? `?cpf=${encodeURIComponent(cpfConsulta)}` : '';
      const res = await fetch(`${apiUrl}/cupons/validar/${encodeURIComponent(cupomDigitado.trim())}${queryCpf}`);
      const data = await res.json();
      if (data.valido) {
        setCupomAtivo(data.cupom);
        setMostrarCampoCupom(false);
        mostrarToast(`Cupom ${data.cupom.codigo} aplicado.`, 'sucesso');
      } else {
        setCupomAtivo(null);
        mostrarToast(data.error || 'Cupom inválido.', 'erro');
      }
    } catch {
      mostrarToast('Erro ao validar cupom.', 'erro');
    } finally {
      setValidandoCupom(false);
    }
  };

  const handleMascaraTel = (v) => {
    let valor = v.replace(/\D/g, '');
    if (valor.length > 11) valor = valor.substring(0, 11);
    if (valor.length > 2) valor = `(${valor.substring(0, 2)}) ${valor.substring(2)}`;
    if (valor.length > 10) valor = `${valor.substring(0, 10)}-${valor.substring(10)}`;
    return valor;
  };

  const handleMascaraCep = (v) => {
    let valor = v.replace(/\D/g, '');
    if (valor.length > 5) valor = `${valor.substring(0, 5)}-${valor.substring(5, 8)}`;
    return valor.substring(0, 9);
  };

  const calcularFrete = async () => {
    const cepLimpo = cepFrete.replace(/\D/g, '');
    if (cepLimpo.length !== 8) return mostrarToast('Digite um CEP válido com 8 dígitos.', 'aviso');
    setCalculandoFrete(true);

    try {
      const res = await fetch(`${apiUrl}/frete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cepDestino: cepLimpo })
      });
      const opcoes = await res.json();
      if (res.ok && Array.isArray(opcoes) && opcoes.length > 0) {
        setOpcoesFrete(opcoes);
        setFreteSelecionado(opcoes[1] || opcoes[0]);
        mostrarToast('Opções de frete atualizadas.', 'sucesso');
      } else {
        mostrarToast(opcoes.error || 'Não foi possível calcular o frete para este CEP.', 'erro');
      }
    } catch {
      mostrarToast('Erro ao calcular frete.', 'erro');
    } finally {
      setCalculandoFrete(false);
    }
  };

  const getTextoStatus = (status) => {
    const statusNorm = normalizarStatusPedido(status);
    switch (statusNorm) {
      case 'AGUARDANDO_PAGAMENTO':
        return { texto: 'Aguardando Pagamento', cor: 'text-amber-800 bg-amber-50 border-amber-200', pendente: true };
      case 'PAGO':
        return { texto: 'Pagamento Aprovado', cor: 'text-sky-800 bg-sky-50 border-sky-200', pendente: false };
      case 'CONCLUIDO':
        return { texto: 'Pedido Entregue', cor: 'text-emerald-800 bg-emerald-50 border-emerald-200', pendente: false };
      case 'CANCELADO':
        return { texto: 'Cancelado', cor: 'text-[#8B2635] bg-red-50 border-red-200', pendente: false };
      default:
        return { texto: statusNorm, cor: 'text-gray-600 bg-gray-50 border-gray-200', pendente: false };
    }
  };

  const abrirDetalhes = useCallback((prod) => {
    setProdutoEmDestaque(prod);
  }, []);

  const adicionarAoCarrinho = useCallback((produto) => {
    const idProd = produto._id || produto.id;
    const itemEhPromocional = produto.categoria === 'UPSELL' || Boolean(produto.precoOriginal);

    setCarrinho((prev) => {
      if (prev.some((item) => item._id === idProd)) return prev;
      return [...prev, { ...produto, _id: idProd }];
    });

    if (itemEhPromocional && cupomAtivo) {
      setCupomAtivo(null);
      setCupomDigitado('');
      mostrarToast('Cupom removido: não cumulativo com itens em promoção.', 'aviso');
    } else {
      mostrarToast('Peça adicionada à sacola.', 'sucesso');
    }

    setPedidoFinalizado(null);
    setMostrarCarrinho(true);
  }, [cupomAtivo, mostrarToast]);

  const removerDoCarrinho = (idProduto) => {
    setCarrinho((prev) => prev.filter((item) => item._id !== idProduto));
  };

  const limparCarrinhoCompleto = () => {
    if (!window.confirm('Deseja remover todos os itens da sacola?')) return;
    setCarrinho([]);
    setCupomAtivo(null);
  };

  const rolarParaCatalogo = useCallback(() => {
    catalogoRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const irParaOfertas = useCallback(() => {
    setAbaAtiva('VITRINE');
    setCategoriaAtiva('TODAS');
    setOrdenacao('PROMOCAO');
    setTimeout(() => {
      catalogoRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  }, []);

  const selecionarCategoriaFooter = (idCategoria) => {
    setAbaAtiva('VITRINE');
    setCategoriaAtiva(idCategoria);
    setOrdenacao('DESTAQUE');
    setTimeout(() => {
      catalogoRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  // Checkout em 1 clique: valida, cria o pedido e já abre o pagamento
  const finalizarEPagar = async () => {
    if (!clienteLogado) {
      localStorage.setItem('redirect_pos_login', 'loja');
      setMostrarCarrinho(false);
      navigate('/login');
      return;
    }

    if (!freteSelecionado) {
      mostrarToast('Selecione uma opção de retirada ou entrega.', 'aviso');
      return;
    }

    const temArmacaoNoCarrinho = carrinho.some((i) => i.categoria === 'ARMAÇÃO');
    if (temArmacaoNoCarrinho && dadosCliente.temGrau === null) {
      mostrarToast('Selecione se as suas lentes terão grau ou não.', 'aviso');
      return;
    }

    if (!dadosCliente.nome.trim() || !dadosCliente.telefone.trim()) {
      setEditandoDadosCheckout(true);
      mostrarToast('Preencha seu nome e WhatsApp antes de finalizar.', 'aviso');
      return;
    }

    const isRetiradaNaLoja = freteSelecionado?.id === 'retirada';
    if (!isRetiradaNaLoja && !String(dadosCliente.endereco || '').trim()) {
      setEditandoDadosCheckout(true);
      mostrarToast('Informe o endereço completo para entrega.', 'aviso');
      return;
    }

    setProcessando(true);

    let enderecoFinal = isRetiradaNaLoja
      ? 'RETIRADA NA LOJA FÍSICA (Rua Viriato Ribeiro, 321A - Bela Vista)'
      : dadosCliente.endereco;

    if (temArmacaoNoCarrinho) {
      enderecoFinal += dadosCliente.temGrau
        ? '\n\n[ÓCULOS COM GRAU - Cliente enviará a Receita]'
        : '\n\n[ÓCULOS SEM GRAU - Apenas lente de descanso/estética]';
    }

    const payload = {
      clienteNome: dadosCliente.nome,
      clienteTelefone: dadosCliente.telefone,
      clienteCpf: dadosCliente.cpf || clienteLogado?.cpf || '',
      clienteEndereco: enderecoFinal,
      itens: carrinho.map((item) => ({ id: item._id })),
      cupomUtilizado: cupomAtivo ? cupomAtivo.codigo : undefined,
      freteId: freteSelecionado?.id || 'retirada',
      cep: cepFrete
    };

    try {
      const res = await fetch(`${apiUrl}/pedidos_online`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.pedido) {
        setPedidoFinalizado(data.pedido);
        setCarrinho([]);
        setCupomAtivo(null);
        setCupomDigitado('');
        setMostrarCampoCupom(false);
        setFreteSelecionado(OPCAO_RETIRADA_FIXA);
        setEditandoDadosCheckout(false);

        // Já tenta redirecionar automaticamente para o pagamento
        await iniciarPagamento(data.pedido);
      } else {
        mostrarToast(data.error || 'Não foi possível gerar seu pedido.', 'erro');
      }
    } catch {
      mostrarToast('Erro ao conectar com o servidor.', 'erro');
    } finally {
      setProcessando(false);
    }
  };

  // Salva alterações da aba "Meus Dados"
  const salvarMeusDados = async (e) => {
    e.preventDefault();
    if (!clienteLogado?.token) {
      tratarSessaoClienteExpirada();
      return;
    }

    if (formPerfil.novaSenha) {
      if (formPerfil.novaSenha.length < 6) {
        mostrarToast('A nova senha precisa ter no mínimo 6 caracteres.', 'aviso');
        return;
      }
      if (formPerfil.novaSenha !== formPerfil.confirmarNovaSenha) {
        mostrarToast('As novas senhas não coincidem.', 'aviso');
        return;
      }
    }

    setSalvandoPerfil(true);
    try {
      const payload = {
        nome: formPerfil.nome.trim(),
        telefone: formPerfil.telefone.trim(),
        email: formPerfil.email.trim().toLowerCase(),
        endereco: formPerfil.endereco.trim(),
        ...(formPerfil.novaSenha ? { novaSenha: formPerfil.novaSenha } : {})
      };

      const res = await fetch(`${apiUrl}/meus-dados`, {
        method: 'PUT',
        headers: obterHeadersCliente(true),
        body: JSON.stringify(payload)
      });

      if (res.status === 401) {
        tratarSessaoClienteExpirada();
        return;
      }

      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        const atualizado = { ...clienteLogado, ...data };
        localStorage.setItem('clienteLogadoElos', JSON.stringify(atualizado));
        setClienteLogado(atualizado);
        setDadosCliente((prev) => ({
          ...prev,
          nome: atualizado.nome || '',
          telefone: atualizado.telefone || '',
          endereco: atualizado.endereco || ''
        }));
        setFormPerfil((prev) => ({
          ...prev,
          nome: atualizado.nome || '',
          telefone: atualizado.telefone || '',
          email: atualizado.email || '',
          endereco: atualizado.endereco || '',
          novaSenha: '',
          confirmarNovaSenha: ''
        }));
        mostrarToast('Seus dados foram atualizados com sucesso.', 'sucesso');
      } else {
        mostrarToast(data.error || 'Não foi possível salvar suas alterações.', 'erro');
      }
    } catch {
      mostrarToast('Erro ao conectar com o servidor.', 'erro');
    } finally {
      setSalvandoPerfil(false);
    }
  };

  const cancelarPedido = async (pedidoId) => {
    if (!window.confirm('Deseja cancelar este pedido?')) return;
    try {
      const res = await fetch(`${apiUrl}/meus-pedidos/${pedidoId}/cancelar`, {
        method: 'PATCH',
        headers: obterHeadersCliente()
      });
      if (res.status === 401) {
        tratarSessaoClienteExpirada();
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        mostrarToast('Pedido cancelado com sucesso.', 'info');
        recarregarMeusPedidos();
      } else {
        mostrarToast(data.error || 'Não foi possível cancelar o pedido.', 'erro');
      }
    } catch {
      mostrarToast('Erro ao conectar com o servidor.', 'erro');
    }
  };

  const avisarWhatsApp = (pedidoEspecifico = null) => {
    const p = pedidoEspecifico || pedidoFinalizado;
    if (!p) return;

    const ehSemGrau = p.clienteEndereco && p.clienteEndereco.includes('SEM GRAU');
    const txtReceita = ehSemGrau
      ? 'Meu óculos é *SEM GRAU*, quero a lente apenas para descanso/estética.'
      : 'Estou enviando minha *Receita Médica* para a produção das minhas lentes.';

    const texto = `*OLÁ! GOSTARIA DE FALAR SOBRE O MEU PEDIDO*\n\n*Número do Pedido:* #${p.numeroPedidoOnline}\n*Meu Nome:* ${p.clienteNome}\n*Modalidade:* ${p.freteTipo || 'Retirada/Entrega'}\n*Valor:* R$ ${Number(p.valorTotal).toFixed(2).replace('.', ',')}\n\n${txtReceita}\n\nAqui está o comprovante de pagamento.`;

    window.open(`https://wa.me/5585985506571?text=${encodeURIComponent(texto)}`, '_blank');
  };

  const handleSair = () => {
    localStorage.removeItem('clienteLogadoElos');
    window.location.reload();
  };

  const abrirAreaCliente = (aba) => {
    if (!clienteLogado) {
      localStorage.setItem('redirect_pos_login', 'loja');
      setMostrarCarrinho(false);
      navigate('/login');
      return;
    }
    if (!clienteLogado.token) {
      tratarSessaoClienteExpirada();
      return;
    }
    if (aba === 'MEUS_DADOS') {
      setFormPerfil({
        nome: clienteLogado.nome || '',
        telefone: clienteLogado.telefone || '',
        email: clienteLogado.email || '',
        endereco: clienteLogado.endereco || '',
        novaSenha: '',
        confirmarNovaSenha: ''
      });
    }
    setAbaAtiva(aba);
  };

  if (carregando) {
    return <SkeletonLoja />;
  }

  const idPedidoFinalizado = pedidoFinalizado?._id || pedidoFinalizado?.id || pedidoFinalizado?.numeroPedidoOnline;
  const pagandoCheckoutAtual = Boolean(idPedidoFinalizado && pagandoPedidoId === idPedidoFinalizado);
  const temArmacaoNaSacola = carrinho.some((i) => i.categoria === 'ARMAÇÃO');
  const isRetirada = freteSelecionado?.id === 'retirada';

  return (
    <div className="min-h-screen bg-[#F7F4EE] text-[#1d3026] font-sans relative flex flex-col">
      <style>{`
        @keyframes fadeUp {
          0% { opacity: 0; transform: translateY(14px); }
          100% { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <ToastNotificacao toast={toast} onClose={() => setToast(null)} />

      {mostrarTermos && <ModalTermos onClose={() => setMostrarTermos(false)} />}

      {produtoEmDestaque && (
        <ModalDetalhesProduto
          key={produtoEmDestaque._id || produtoEmDestaque.id}
          produto={produtoEmDestaque}
          precoPromocional={obterPrecoPromocional(produtoEmDestaque)}
          noCarrinho={idsNoCarrinho.has(produtoEmDestaque._id || produtoEmDestaque.id)}
          adicionarAoCarrinho={adicionarAoCarrinho}
          apiUrl={apiUrl}
          onClose={() => setProdutoEmDestaque(null)}
        />
      )}

      {/* NAVBAR EDITORIAL */}
      <header className="sticky top-0 z-[60] bg-[#F7F4EE]/95 backdrop-blur-md border-b border-[#1d3026]/10 h-[68px] flex items-center">
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <button
            type="button"
            onClick={() => setAbaAtiva('VITRINE')}
            className="flex items-center gap-3 text-left group"
          >
            <div className="w-9 h-9 rounded-full overflow-hidden bg-[#1d3026] border border-[#1d3026]/15 flex items-center justify-center flex-shrink-0">
              <img
                src="/favicon.png"
                alt="Logo Ótica Elos"
                className="w-full h-full object-cover rounded-full"
              />
            </div>
            <span className="font-tradicional text-xl sm:text-2xl italic font-semibold text-[#1d3026] leading-none">
              Ótica Elos
            </span>
          </button>

          <div className="flex items-center gap-4 md:gap-5">
            <div className="hidden md:flex items-center gap-4 text-xs">
              {clienteLogado ? (
                <>
                  <span className="text-[#1d3026] font-medium">
                    Olá, {String(clienteLogado.nome || '').split(' ')[0]}
                  </span>
                  <span className="text-[#1d3026]/20">|</span>
                  <button
                    onClick={() => abrirAreaCliente('MEUS_PEDIDOS')}
                    className={`text-[11px] uppercase tracking-[0.14em] font-medium transition-colors ${abaAtiva === 'MEUS_PEDIDOS' ? 'text-[#8b7355] underline underline-offset-4' : 'text-[#1d3026] hover:text-[#8b7355]'}`}
                  >
                    Meus Pedidos
                  </button>
                  <button
                    onClick={() => abrirAreaCliente('MEUS_DADOS')}
                    className={`text-[11px] uppercase tracking-[0.14em] font-medium transition-colors ${abaAtiva === 'MEUS_DADOS' ? 'text-[#8b7355] underline underline-offset-4' : 'text-[#1d3026] hover:text-[#8b7355]'}`}
                  >
                    Meus Dados
                  </button>
                  <button
                    onClick={handleSair}
                    className="text-[11px] uppercase tracking-[0.14em] text-gray-500 hover:text-[#8B2635] transition-colors"
                  >
                    Sair
                  </button>
                </>
              ) : (
                <button
                  onClick={() => abrirAreaCliente('MEUS_PEDIDOS')}
                  className="text-[11px] uppercase tracking-[0.16em] text-[#1d3026] hover:text-[#8b7355] font-medium transition-colors inline-flex items-center gap-2"
                >
                  <IconUser className="w-4 h-4" />
                  Entrar
                </button>
              )}
            </div>

            <button
              aria-label="Minha conta"
              onClick={() => abrirAreaCliente('MEUS_PEDIDOS')}
              className="md:hidden w-9 h-9 flex items-center justify-center rounded-full border border-[#1d3026]/15 text-[#1d3026] bg-white"
            >
              <IconUser className="w-4 h-4" />
            </button>

            <button
              aria-label="Abrir sacola"
              onClick={() => setMostrarCarrinho(true)}
              className="relative px-3.5 py-2 rounded-lg border border-[#1d3026]/15 bg-white hover:bg-[#1d3026] hover:text-[#F7F4EE] text-[#1d3026] transition-colors inline-flex items-center gap-2"
            >
              <IconBag className="w-4 h-4" />
              <span className="hidden sm:inline text-[11px] uppercase tracking-[0.14em] font-medium">Sacola</span>
              {carrinho.length > 0 && (
                <span className="bg-[#8B2635] text-white text-[10px] font-semibold min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center">
                  {carrinho.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {abaAtiva === 'VITRINE' && (
        <>
          <HeroEditorial
            produtosDestaque={produtosDestaqueHero}
            totalPromos={totalPromosAtivas}
            obterPrecoPromocional={obterPrecoPromocional}
            onAbrirDetalhes={abrirDetalhes}
            onExplorar={rolarParaCatalogo}
            onVerPromos={irParaOfertas}
            apiUrl={apiUrl}
          />

          {/* BARRA STICKY DE FILTROS E BUSCA */}
          <div ref={catalogoRef} className="sticky top-[68px] z-[50] bg-[#F7F4EE]/95 backdrop-blur-md border-b border-[#1d3026]/10 py-3.5 scroll-mt-[68px]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
              <div className="flex flex-1 gap-2 overflow-x-auto no-scrollbar pb-0.5">
                {CATEGORIAS.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setCategoriaAtiva(cat.id)}
                    className={`flex-shrink-0 px-4 py-2 rounded-lg text-[11px] font-medium uppercase tracking-[0.14em] transition-colors ${
                      categoriaAtiva === cat.id
                        ? 'bg-[#1d3026] text-[#F7F4EE]'
                        : 'bg-white text-[#1d3026]/75 border border-[#1d3026]/12 hover:border-[#c5a880] hover:text-[#1d3026]'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <div className="relative flex-1 sm:w-64">
                  <input
                    type="text"
                    placeholder="Buscar modelo ou referência..."
                    value={busca}
                    onChange={(e) => setBusca(e.target.value)}
                    className="w-full pl-9 pr-8 py-2 rounded-lg bg-white border border-[#1d3026]/15 text-[#1d3026] placeholder:text-gray-400 focus:outline-none focus:border-[#c5a880] text-xs"
                  />
                  <span className="absolute left-3 top-2.5 text-gray-400 pointer-events-none">
                    <IconSearch className="w-4 h-4" />
                  </span>
                  {busca && (
                    <button onClick={() => setBusca('')} aria-label="Limpar busca" className="absolute right-2.5 top-2 text-gray-400 hover:text-[#8B2635]">
                      <IconClose className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <select
                  aria-label="Ordenar produtos"
                  value={ordenacao}
                  onChange={(e) => setOrdenacao(e.target.value)}
                  className="px-3.5 py-2 rounded-lg bg-white border border-[#1d3026]/15 text-[#1d3026] text-[11px] font-medium uppercase tracking-[0.12em] focus:outline-none focus:border-[#c5a880] cursor-pointer"
                >
                  <option value="DESTAQUE">Ordenar: Destaques</option>
                  <option value="PROMOCAO">Somente Ofertas</option>
                  <option value="MENOR_PRECO">Menor Preço</option>
                  <option value="MAIOR_PRECO">Maior Preço</option>
                </select>
              </div>
            </div>
          </div>

          {/* GRADE DE PRODUTOS */}
          <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14 flex-1">
            <div className="flex flex-wrap justify-between items-end gap-4 mb-8">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#8b7355] font-semibold">
                  Coleção Disponível
                </p>
                <h2 className="text-3xl font-tradicional text-[#1d3026] italic mt-1">
                  {ordenacao === 'PROMOCAO'
                    ? 'Ofertas Especiais'
                    : CATEGORIAS.find((c) => c.id === categoriaAtiva)?.label}
                </h2>
              </div>

              <div className="flex items-center gap-4">
                <span className="text-xs text-gray-500">
                  {produtosLoja.length} {produtosLoja.length === 1 ? 'peça' : 'peças'}
                </span>
                {(busca || categoriaAtiva !== 'TODAS' || ordenacao !== 'DESTAQUE') && (
                  <button
                    onClick={() => { setBusca(''); setCategoriaAtiva('TODAS'); setOrdenacao('DESTAQUE'); }}
                    className="text-xs font-medium text-[#8b7355] hover:text-[#1d3026] underline underline-offset-4"
                  >
                    Limpar filtros
                  </button>
                )}
              </div>
            </div>

            {produtosLoja.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-xl border border-[#1d3026]/10 flex flex-col items-center px-6">
                <IconGlasses className="w-12 h-12 text-[#1d3026]/20 mb-4" />
                <p className="text-gray-600 text-sm">Nenhuma peça encontrada com os filtros selecionados.</p>
                <button
                  onClick={() => { setBusca(''); setCategoriaAtiva('TODAS'); setOrdenacao('DESTAQUE'); }}
                  className="mt-5 px-6 py-2.5 bg-[#1d3026] text-[#F7F4EE] hover:bg-[#2a4336] rounded-lg text-xs uppercase tracking-[0.16em] font-medium transition-colors"
                >
                  Ver Todo o Catálogo
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                {produtosLoja.map((produto) => {
                  const id = produto._id || produto.id;
                  return (
                    <ProdutoCard
                      key={id}
                      produto={produto}
                      noCarrinho={idsNoCarrinho.has(id)}
                      adicionarAoCarrinho={adicionarAoCarrinho}
                      abrirDetalhes={abrirDetalhes}
                      apiUrl={apiUrl}
                      precoPromocional={obterPrecoPromocional(produto)}
                    />
                  );
                })}
              </div>
            )}
          </main>

          <SecaoComoFunciona />
          <SecaoLojaFisica />
        </>
      )}

      {/* ÁREA DO CLIENTE: MEUS PEDIDOS */}
      {abaAtiva === 'MEUS_PEDIDOS' && (
        <main className="max-w-4xl w-full mx-auto px-4 sm:px-6 py-12 md:py-16 flex-1" style={{ animation: 'fadeUp 0.35s ease forwards' }}>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 mb-8 border-b border-[#1d3026]/10">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#8b7355] font-semibold">Minha Conta</p>
              <h2 className="text-3xl md:text-4xl font-tradicional text-[#1d3026] italic mt-1">Seus Pedidos</h2>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={() => abrirAreaCliente('MEUS_DADOS')}
                className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#1d3026] bg-white hover:bg-[#EFECE5] px-4 py-2.5 rounded-lg transition-colors border border-[#1d3026]/15 inline-flex items-center gap-1.5"
              >
                <IconEdit className="w-3.5 h-3.5" />
                Meus Dados
              </button>
              <button
                onClick={() => setAbaAtiva('VITRINE')}
                className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#1d3026] bg-white hover:bg-[#1d3026] hover:text-white px-4 py-2.5 rounded-lg transition-colors border border-[#1d3026]/15"
              >
                Voltar à Vitrine
              </button>
              <button
                onClick={handleSair}
                className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#8B2635] hover:bg-red-50 px-4 py-2.5 rounded-lg transition-colors border border-[#8B2635]/20"
              >
                Sair
              </button>
            </div>
          </div>

          {meusPedidos.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-xl border border-[#1d3026]/10 flex flex-col items-center">
              <IconPackage className="w-10 h-10 text-[#1d3026]/25 mb-4" />
              <p className="text-gray-600 text-sm mb-6">Você ainda não realizou nenhum pedido.</p>
              <button
                onClick={() => setAbaAtiva('VITRINE')}
                className="px-7 py-3 bg-[#1d3026] text-[#F7F4EE] rounded-lg text-xs font-medium uppercase tracking-[0.16em] hover:bg-[#2a4336] transition-colors"
              >
                Explorar Vitrine
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {meusPedidos.map((pedido) => {
                const infoStatus = getTextoStatus(pedido.status);
                const pedidoKey = pedido._id || pedido.id || pedido.numeroPedidoOnline;
                const pagandoEste = pagandoPedidoId === pedidoKey;

                return (
                  <div key={pedidoKey} className="bg-white rounded-xl p-6 md:p-7 border border-[#1d3026]/10 flex flex-col md:flex-row gap-6 justify-between">
                    <div className="flex-1 space-y-4">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-xl font-semibold text-[#1d3026]">#{pedido.numeroPedidoOnline}</span>
                        <span className={`px-2.5 py-1 rounded text-[10px] font-semibold uppercase tracking-wider border ${infoStatus.cor}`}>
                          {infoStatus.texto}
                        </span>
                      </div>

                      {pedido.dataPedido && (
                        <p className="text-xs text-gray-500">
                          Realizado em {new Date(pedido.dataPedido).toLocaleDateString('pt-BR')} às {new Date(pedido.dataPedido).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      )}

                      {infoStatus.pendente && (
                        <div className="bg-amber-50/80 border border-amber-200 rounded-lg px-4 py-2.5 text-xs text-amber-900">
                          Pagamento pendente. Clique em <strong>Pagar Agora</strong> para concluir sua compra via PIX ou Cartão.
                        </div>
                      )}

                      <div className="bg-[#F7F4EE] p-4 rounded-lg border border-[#1d3026]/10">
                        <p className="text-[10px] font-semibold uppercase text-[#8b7355] tracking-[0.16em] mb-2">Itens do Pedido</p>
                        <ul className="space-y-1.5">
                          {(pedido.itens || []).map((item, idx) => (
                            <li key={idx} className="text-xs text-[#1d3026] flex gap-2">
                              <span className="text-[#8b7355] font-semibold">{item.quantidade || 1}x</span>
                              <span>{item.nome}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="flex flex-col md:items-end justify-between gap-5 md:border-l border-[#1d3026]/10 md:pl-7 md:min-w-[230px]">
                      <div className="md:text-right">
                        <p className="text-[10px] uppercase text-gray-500 tracking-[0.16em]">Total</p>
                        <p className="text-2xl font-tradicional italic font-semibold text-[#1d3026] mt-0.5">
                          {Number(pedido.valorTotal).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                        </p>
                        {pedido.freteTipo && (
                          <p className="text-[11px] text-gray-500 mt-1">{pedido.freteTipo}</p>
                        )}
                      </div>

                      <div className="flex flex-col gap-2.5 w-full">
                        {infoStatus.pendente && (
                          <button
                            type="button"
                            disabled={pagandoEste}
                            onClick={() => iniciarPagamento(pedido)}
                            className="w-full px-5 py-3.5 bg-[#c5a880] hover:bg-[#d6bc97] text-[#1d3026] font-semibold rounded-lg text-xs uppercase tracking-[0.16em] transition-colors inline-flex items-center justify-center gap-2 shadow-md disabled:opacity-60"
                          >
                            {pagandoEste ? (
                              <><IconSpinner className="w-4 h-4" /> Abrindo pagamento...</>
                            ) : (
                              <><IconCreditCard className="w-4 h-4" /> Pagar Agora</>
                            )}
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => avisarWhatsApp(pedido)}
                          className="w-full px-5 py-2.5 bg-[#1d3026] text-[#F7F4EE] hover:bg-[#2a4336] font-medium rounded-lg text-[11px] uppercase tracking-[0.14em] transition-colors inline-flex items-center justify-center gap-2"
                        >
                          <IconMessage className="w-4 h-4" />
                          Atendimento
                        </button>

                        {infoStatus.pendente && (
                          <button
                            type="button"
                            onClick={() => cancelarPedido(pedido._id)}
                            className="w-full px-5 py-2 bg-white text-gray-500 hover:text-[#8B2635] border border-[#1d3026]/15 hover:border-[#8B2635]/40 font-medium rounded-lg text-[10px] uppercase tracking-[0.14em] transition-colors"
                          >
                            Cancelar Pedido
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      )}

      {/* ÁREA DO CLIENTE: MEUS DADOS */}
      {abaAtiva === 'MEUS_DADOS' && (
        <main className="max-w-2xl w-full mx-auto px-4 sm:px-6 py-12 md:py-16 flex-1" style={{ animation: 'fadeUp 0.35s ease forwards' }}>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 mb-8 border-b border-[#1d3026]/10">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#8b7355] font-semibold">Minha Conta</p>
              <h2 className="text-3xl md:text-4xl font-tradicional text-[#1d3026] italic mt-1">Meus Dados</h2>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={() => abrirAreaCliente('MEUS_PEDIDOS')}
                className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#1d3026] bg-white hover:bg-[#EFECE5] px-4 py-2.5 rounded-lg transition-colors border border-[#1d3026]/15"
              >
                Meus Pedidos
              </button>
              <button
                onClick={() => setAbaAtiva('VITRINE')}
                className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#1d3026] bg-white hover:bg-[#1d3026] hover:text-white px-4 py-2.5 rounded-lg transition-colors border border-[#1d3026]/15"
              >
                Voltar à Vitrine
              </button>
            </div>
          </div>

          <form onSubmit={salvarMeusDados} className="bg-white rounded-xl p-6 sm:p-8 border border-[#1d3026]/10 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-[0.14em]">Nome Completo</label>
                <input
                  type="text"
                  required
                  value={formPerfil.nome}
                  onChange={(e) => setFormPerfil({ ...formPerfil, nome: e.target.value })}
                  className="w-full px-4 py-3 bg-[#F7F4EE]/50 border border-[#1d3026]/15 rounded-lg outline-none focus:bg-white focus:border-[#c5a880] text-sm text-[#1d3026]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-[0.14em]">CPF (não alterável)</label>
                <input
                  type="text"
                  disabled
                  value={clienteLogado?.cpf || ''}
                  className="w-full px-4 py-3 bg-[#EFECE5] border border-[#1d3026]/10 rounded-lg text-sm text-gray-500 cursor-not-allowed"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-[0.14em]">WhatsApp / Celular</label>
                <input
                  type="tel"
                  required
                  value={formPerfil.telefone}
                  onChange={(e) => setFormPerfil({ ...formPerfil, telefone: handleMascaraTel(e.target.value) })}
                  placeholder="(85) 90000-0000"
                  className="w-full px-4 py-3 bg-[#F7F4EE]/50 border border-[#1d3026]/15 rounded-lg outline-none focus:bg-white focus:border-[#c5a880] text-sm text-[#1d3026]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-[0.14em]">E-mail</label>
                <input
                  type="email"
                  required
                  value={formPerfil.email}
                  onChange={(e) => setFormPerfil({ ...formPerfil, email: e.target.value })}
                  className="w-full px-4 py-3 bg-[#F7F4EE]/50 border border-[#1d3026]/15 rounded-lg outline-none focus:bg-white focus:border-[#c5a880] text-sm text-[#1d3026]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-[0.14em]">Endereço Padrão de Entrega</label>
              <textarea
                rows="2"
                placeholder="Rua, número, bairro, complemento e cidade..."
                value={formPerfil.endereco}
                onChange={(e) => setFormPerfil({ ...formPerfil, endereco: e.target.value })}
                className="w-full px-4 py-3 bg-[#F7F4EE]/50 border border-[#1d3026]/15 rounded-lg outline-none focus:bg-white focus:border-[#c5a880] text-sm text-[#1d3026] resize-none"
              />
            </div>

            <div className="pt-5 border-t border-[#1d3026]/10 space-y-4">
              <p className="text-[10px] font-semibold text-[#8b7355] uppercase tracking-[0.16em]">
                Alterar Senha (opcional)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-[0.14em]">Nova Senha</label>
                  <input
                    type="password"
                    autoComplete="new-password"
                    placeholder="Mínimo 6 caracteres"
                    value={formPerfil.novaSenha}
                    onChange={(e) => setFormPerfil({ ...formPerfil, novaSenha: e.target.value })}
                    className="w-full px-4 py-3 bg-[#F7F4EE]/50 border border-[#1d3026]/15 rounded-lg outline-none focus:bg-white focus:border-[#c5a880] text-sm text-[#1d3026]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-[0.14em]">Confirmar Nova Senha</label>
                  <input
                    type="password"
                    autoComplete="new-password"
                    placeholder="Repita a nova senha"
                    value={formPerfil.confirmarNovaSenha}
                    onChange={(e) => setFormPerfil({ ...formPerfil, confirmarNovaSenha: e.target.value })}
                    className="w-full px-4 py-3 bg-[#F7F4EE]/50 border border-[#1d3026]/15 rounded-lg outline-none focus:bg-white focus:border-[#c5a880] text-sm text-[#1d3026]"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={salvandoPerfil}
                className="w-full sm:w-auto px-8 py-3.5 bg-[#1d3026] hover:bg-[#2a4336] text-[#F7F4EE] font-medium rounded-lg text-xs uppercase tracking-[0.18em] transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {salvandoPerfil ? <><IconSpinner className="w-4 h-4" /> Salvando...</> : 'Salvar Alterações'}
              </button>
            </div>
          </form>
        </main>
      )}

      {/* SACOLA / CHECKOUT SIMPLIFICADO EM 1 ETAPA */}
      {mostrarCarrinho && (
        <div className="fixed inset-0 z-[100] flex justify-end">
          <div className="absolute inset-0 bg-[#14231b]/55 backdrop-blur-sm" onClick={() => { if (!processando) setMostrarCarrinho(false); }} />

          <div className="relative w-full max-w-[440px] bg-white h-full shadow-2xl flex flex-col overflow-hidden" style={{ animation: 'fadeUp 0.25s ease forwards' }}>
            <div className="px-6 py-4 border-b border-[#1d3026]/10 flex justify-between items-center bg-[#F7F4EE]">
              <div>
                <h2 className="text-2xl font-tradicional italic font-medium text-[#1d3026]">
                  {pedidoFinalizado ? 'Pedido Reservado' : 'Sua Sacola'}
                </h2>
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#8b7355] font-semibold mt-0.5">
                  {pedidoFinalizado
                    ? `Pedido #${pedidoFinalizado.numeroPedidoOnline}`
                    : `${carrinho.length} ${carrinho.length === 1 ? 'item selecionado' : 'itens selecionados'}`}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {!pedidoFinalizado && carrinho.length > 1 && (
                  <button
                    onClick={limparCarrinhoCompleto}
                    className="px-3 py-1.5 bg-white border border-[#1d3026]/15 rounded-lg text-[10px] font-medium uppercase tracking-wider text-gray-500 hover:text-[#8B2635] transition-colors"
                  >
                    Limpar
                  </button>
                )}
                {!processando && (
                  <button onClick={() => setMostrarCarrinho(false)} aria-label="Fechar sacola" className="w-9 h-9 bg-white border border-[#1d3026]/15 rounded-full flex items-center justify-center text-[#1d3026] hover:bg-[#1d3026] hover:text-white transition-colors">
                    <IconClose className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 sm:p-6 bg-white custom-scrollbar">
              {pedidoFinalizado ? (
                /* TELA DE CONFIRMAÇÃO / FALLBACK DE PAGAMENTO */
                <div className="text-center flex flex-col h-full pt-3">
                  <div className="w-16 h-16 bg-[#1d3026] text-[#c5a880] rounded-full flex items-center justify-center mx-auto mb-4">
                    <IconCheck className="w-7 h-7" />
                  </div>
                  <h3 className="font-tradicional text-3xl italic font-medium text-[#1d3026] mb-1.5">Reserva concluída</h3>
                  <p className="text-xs text-gray-600 mb-5 px-3 leading-relaxed">
                    Pedido <span className="font-semibold text-[#1d3026]">#{pedidoFinalizado.numeroPedidoOnline}</span> separado. Se o pagamento não abriu automaticamente, clique no botão abaixo.
                  </p>

                  <div className="bg-[#F7F4EE] p-5 rounded-xl border border-[#1d3026]/10 mb-6">
                    <p className="text-[10px] uppercase font-semibold tracking-[0.16em] text-gray-500 mb-1">Total a pagar</p>
                    <p className="text-3xl font-tradicional italic font-semibold text-[#1d3026] mb-1">
                      {Number(pedidoFinalizado.valorTotal).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </p>
                    <span className="text-[10px] font-medium text-[#8b7355] uppercase tracking-wider">{pedidoFinalizado.freteTipo}</span>
                  </div>

                  <div className="mt-auto space-y-3">
                    <button
                      type="button"
                      disabled={pagandoCheckoutAtual}
                      onClick={() => iniciarPagamento(pedidoFinalizado)}
                      className="w-full bg-[#c5a880] hover:bg-[#d6bc97] text-[#1d3026] border-2 border-[#1d3026]/15 py-5 px-6 rounded-xl shadow-xl shadow-[#1d3026]/15 transition-all active:scale-[0.98] flex flex-col items-center justify-center gap-1 disabled:opacity-60"
                    >
                      {pagandoCheckoutAtual ? (
                        <span className="inline-flex items-center gap-2.5 text-sm font-bold uppercase tracking-[0.16em]">
                          <IconSpinner className="w-5 h-5" />
                          Abrindo pagamento...
                        </span>
                      ) : (
                        <>
                          <span className="inline-flex items-center gap-2.5 text-sm sm:text-base font-bold uppercase tracking-[0.16em]">
                            <IconCreditCard className="w-5 h-5" />
                            Finalizar Pagamento
                          </span>
                          <span className="text-[11px] font-medium text-[#1d3026]/80">
                            PIX ou Cartão de Crédito • Ambiente Seguro
                          </span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => avisarWhatsApp(pedidoFinalizado)}
                      className="w-full bg-white hover:bg-[#F7F4EE] text-[#1d3026] border border-[#1d3026]/20 font-medium py-3.5 rounded-lg transition-colors text-xs uppercase tracking-[0.16em] flex items-center justify-center gap-2"
                    >
                      <IconMessage className="w-4 h-4" />
                      Enviar Receita no WhatsApp
                    </button>

                    <button
                      type="button"
                      onClick={() => { setMostrarCarrinho(false); setPedidoFinalizado(null); abrirAreaCliente('MEUS_PEDIDOS'); }}
                      className="w-full text-[11px] font-medium text-[#8b7355] hover:text-[#1d3026] underline underline-offset-4 py-1"
                    >
                      Acompanhar em Meus Pedidos
                    </button>
                  </div>
                </div>
              ) : carrinho.length === 0 ? (
                <div className="text-center text-gray-500 py-16 flex flex-col items-center">
                  <IconBag className="w-12 h-12 text-[#1d3026]/20 mb-4" />
                  <p className="text-sm font-medium text-[#1d3026] mb-1">Sua sacola está vazia</p>
                  <p className="text-xs text-gray-500 mb-6">Explore nossa vitrine e escolha sua nova armação.</p>
                  <button
                    onClick={() => setMostrarCarrinho(false)}
                    className="px-6 py-3 bg-[#1d3026] text-[#F7F4EE] rounded-lg text-xs font-medium uppercase tracking-[0.16em] hover:bg-[#2a4336] transition-colors"
                  >
                    Continuar Comprando
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* ITENS */}
                  <div className="space-y-2.5">
                    {carrinho.map((item) => {
                      const fotoCapa = (item.fotos && item.fotos.length > 0) ? item.fotos[0] : item.foto;
                      const urlMini = montarUrlFoto(fotoCapa, { apiUrl, productId: item._id || item.id });
                      return (
                        <div key={item._id} className="flex items-center gap-3.5 bg-[#F7F4EE] p-3 rounded-xl border border-[#1d3026]/10">
                          <div className="w-16 h-16 bg-white rounded-lg overflow-hidden flex-shrink-0 flex items-center justify-center border border-[#1d3026]/10 p-1">
                            {urlMini && (
                              <img
                                src={urlMini}
                                alt={item.nome}
                                loading="lazy"
                                decoding="async"
                                className="w-14 h-14 object-contain"
                                onError={(e) => { e.target.style.display = 'none'; }}
                              />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-xs font-medium text-[#1d3026] line-clamp-1">{item.nome}</h4>
                            <div className="flex gap-2 items-baseline mt-1">
                              <p className="text-sm font-tradicional italic font-semibold text-[#1d3026]">
                                {Number(item.preco).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                              </p>
                              {item.precoOriginal && (
                                <p className="text-[10px] text-gray-400 line-through">
                                  R$ {Number(item.precoOriginal).toFixed(2)}
                                </p>
                              )}
                            </div>
                          </div>
                          <button
                            onClick={() => removerDoCarrinho(item._id)}
                            aria-label={`Remover ${item.nome}`}
                            className="w-7 h-7 rounded-full flex items-center justify-center text-gray-400 hover:text-white hover:bg-[#8B2635] transition-colors bg-white border border-[#1d3026]/10"
                          >
                            <IconClose className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  {/* UPSELL COMPACTO */}
                  {produtoUpsell && temArmacaoNaSacola && !idsNoCarrinho.has(produtoUpsell._id) && (
                    <div className="bg-[#EFECE5] border border-[#c5a880]/50 rounded-xl p-3.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#8b7355] block">
                          Combo Especial
                        </span>
                        <p className="text-xs font-semibold text-[#1d3026] truncate">{produtoUpsell.nome}</p>
                      </div>
                      <button
                        onClick={() => adicionarAoCarrinho(produtoUpsell)}
                        className="flex-shrink-0 bg-[#1d3026] hover:bg-[#c5a880] hover:text-[#1d3026] text-[#F7F4EE] text-[10px] font-medium uppercase tracking-wider px-3 py-2 rounded-lg transition-colors"
                      >
                        + {Number(produtoUpsell.preco).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                      </button>
                    </div>
                  )}

                  {/* LENTES (QUANDO HOUVER ARMAÇÃO) */}
                  {temArmacaoNaSacola && (
                    <div className="pt-3 border-t border-[#1d3026]/10 space-y-2">
                      <p className="text-[10px] font-semibold uppercase text-[#8b7355] tracking-[0.16em]">Suas lentes</p>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setDadosCliente({ ...dadosCliente, temGrau: false })}
                          className={`p-3 rounded-lg border transition-colors text-left ${dadosCliente.temGrau === false ? 'bg-[#1d3026] text-[#F7F4EE] border-[#1d3026]' : 'bg-white text-gray-600 border-[#1d3026]/15 hover:border-[#c5a880]'}`}
                        >
                          <span className={`block uppercase tracking-wider text-[10px] font-semibold ${dadosCliente.temGrau === false ? 'text-[#c5a880]' : 'text-gray-400'}`}>Sem Grau</span>
                          <span className="text-xs font-medium block mt-0.5">Descanso / Estética</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDadosCliente({ ...dadosCliente, temGrau: true })}
                          className={`p-3 rounded-lg border transition-colors text-left ${dadosCliente.temGrau === true ? 'bg-[#1d3026] text-[#F7F4EE] border-[#1d3026]' : 'bg-white text-gray-600 border-[#1d3026]/15 hover:border-[#c5a880]'}`}
                        >
                          <span className={`block uppercase tracking-wider text-[10px] font-semibold ${dadosCliente.temGrau === true ? 'text-[#c5a880]' : 'text-gray-400'}`}>Com Grau</span>
                          <span className="text-xs font-medium block mt-0.5">Enviarei a receita</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* RECEBIMENTO COMPACTO */}
                  <div className="pt-3 border-t border-[#1d3026]/10 space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-[10px] font-semibold uppercase text-[#8b7355] tracking-[0.16em]">Recebimento</p>
                      <button
                        type="button"
                        onClick={() => setMostrarCalcFrete((v) => !v)}
                        className="text-[11px] font-medium text-[#8b7355] hover:text-[#1d3026] underline underline-offset-2"
                      >
                        {mostrarCalcFrete ? 'Ocultar CEP' : 'Receber em casa (CEP)'}
                      </button>
                    </div>

                    <div className="space-y-1.5">
                      {opcoesFrete.map((opcao) => (
                        <label
                          key={opcao.id}
                          className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors ${
                            freteSelecionado?.id === opcao.id
                              ? 'border-[#1d3026] bg-[#F7F4EE]'
                              : 'border-[#1d3026]/15 bg-white hover:border-[#c5a880]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <input
                              type="radio"
                              name="frete"
                              checked={freteSelecionado?.id === opcao.id}
                              onChange={() => setFreteSelecionado(opcao)}
                              className="w-3.5 h-3.5 accent-[#1d3026]"
                            />
                            <div>
                              <span className="text-xs font-medium text-[#1d3026] flex items-center gap-1.5">
                                {opcao.id === 'retirada' ? <IconStore className="w-3.5 h-3.5 text-[#8b7355]" /> : <IconTruck className="w-3.5 h-3.5 text-[#8b7355]" />}
                                {opcao.nome}
                              </span>
                              <span className="text-[10px] text-gray-500 block">
                                {opcao.id === 'retirada' ? 'Rua Viriato Ribeiro, 321A - Bela Vista' : `Prazo: ${opcao.prazo}`}
                              </span>
                            </div>
                          </div>
                          <span className={`text-xs font-semibold ${opcao.valor === 0 ? 'text-emerald-800' : 'text-[#1d3026]'}`}>
                            {opcao.valor === 0 ? 'Grátis' : Number(opcao.valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                          </span>
                        </label>
                      ))}
                    </div>

                    {mostrarCalcFrete && (
                      <div className="flex gap-2 pt-1">
                        <input
                          type="text"
                          placeholder="Digite seu CEP (00000-000)"
                          value={cepFrete}
                          onChange={(e) => setCepFrete(handleMascaraCep(e.target.value))}
                          className="flex-1 px-3 py-2 bg-white border border-[#1d3026]/15 rounded-lg outline-none focus:border-[#c5a880] text-xs font-medium tracking-widest text-[#1d3026]"
                        />
                        <button
                          type="button"
                          onClick={calcularFrete}
                          disabled={calculandoFrete || cepFrete.length < 9}
                          className="px-4 bg-[#1d3026] text-[#F7F4EE] rounded-lg text-[10px] font-medium uppercase tracking-[0.14em] hover:bg-[#2a4336] transition-colors disabled:opacity-40"
                        >
                          {calculandoFrete ? <IconSpinner className="w-3.5 h-3.5" /> : 'Calcular'}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* RESUMO DOS DADOS DO CLIENTE (QUANDO LOGADO) */}
                  {clienteLogado && (
                    <div className="pt-3 border-t border-[#1d3026]/10 space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="text-[10px] font-semibold uppercase text-[#8b7355] tracking-[0.16em]">Seus Dados</p>
                        <button
                          type="button"
                          onClick={() => setEditandoDadosCheckout((v) => !v)}
                          className="text-[11px] font-medium text-[#8b7355] hover:text-[#1d3026] underline underline-offset-2"
                        >
                          {editandoDadosCheckout ? 'Fechar' : 'Alterar'}
                        </button>
                      </div>

                      {!editandoDadosCheckout ? (
                        <div className="bg-[#F7F4EE] p-3 rounded-lg border border-[#1d3026]/10 text-xs space-y-0.5">
                          <p className="font-medium text-[#1d3026] truncate">{dadosCliente.nome}</p>
                          <p className="text-gray-600">{dadosCliente.telefone || 'WhatsApp não informado'}</p>
                          {!isRetirada && (
                            <p className="text-gray-600 pt-0.5 line-clamp-2">
                              {dadosCliente.endereco || 'Informe seu endereço de entrega'}
                            </p>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-2.5 bg-[#F7F4EE] p-3.5 rounded-xl border border-[#1d3026]/10">
                          <input
                            type="text"
                            placeholder="Nome completo"
                            value={dadosCliente.nome}
                            onChange={(e) => setDadosCliente({ ...dadosCliente, nome: e.target.value })}
                            className="w-full px-3 py-2 bg-white border border-[#1d3026]/15 rounded-lg outline-none focus:border-[#c5a880] text-xs text-[#1d3026]"
                          />
                          <input
                            type="tel"
                            placeholder="WhatsApp"
                            value={dadosCliente.telefone}
                            onChange={(e) => setDadosCliente({ ...dadosCliente, telefone: handleMascaraTel(e.target.value) })}
                            className="w-full px-3 py-2 bg-white border border-[#1d3026]/15 rounded-lg outline-none focus:border-[#c5a880] text-xs text-[#1d3026]"
                          />
                          {!isRetirada && (
                            <textarea
                              rows="2"
                              placeholder="Endereço completo para entrega..."
                              value={dadosCliente.endereco}
                              onChange={(e) => setDadosCliente({ ...dadosCliente, endereco: e.target.value })}
                              className="w-full px-3 py-2 bg-white border border-[#1d3026]/15 rounded-lg outline-none focus:border-[#c5a880] text-xs text-[#1d3026] resize-none"
                            />
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* CUPOM RECOLHIDO POR PADRÃO */}
                  {!temPromocaoNoCarrinho && (
                    <div className="pt-2 border-t border-[#1d3026]/10">
                      {cupomAtivo ? (
                        <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-lg">
                          <div className="flex items-center gap-2">
                            <IconTag className="w-3.5 h-3.5 text-emerald-700" />
                            <span className="text-xs font-semibold text-emerald-900 uppercase">{cupomAtivo.codigo}</span>
                          </div>
                          <button onClick={() => { setCupomAtivo(null); setCupomDigitado(''); }} aria-label="Remover cupom" className="text-emerald-700 hover:text-[#8B2635]">
                            <IconClose className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : !mostrarCampoCupom ? (
                        <button
                          type="button"
                          onClick={() => setMostrarCampoCupom(true)}
                          className="text-[11px] font-medium text-[#8b7355] hover:text-[#1d3026] inline-flex items-center gap-1.5"
                        >
                          <IconTag className="w-3.5 h-3.5" />
                          Possui cupom de desconto?
                        </button>
                      ) : (
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Código do cupom"
                            value={cupomDigitado}
                            onChange={(e) => setCupomDigitado(e.target.value.toUpperCase())}
                            className="flex-1 px-3 py-2 bg-white border border-[#1d3026]/15 rounded-lg outline-none focus:border-[#c5a880] text-xs font-medium uppercase tracking-widest text-[#1d3026]"
                          />
                          <button
                            type="button"
                            onClick={validarCupomServidor}
                            disabled={validandoCupom || !cupomDigitado}
                            className="px-4 bg-[#1d3026] text-[#F7F4EE] rounded-lg text-[10px] font-medium uppercase tracking-[0.14em] hover:bg-[#2a4336] transition-colors disabled:opacity-50"
                          >
                            {validandoCupom ? '...' : 'Aplicar'}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* RODAPÉ FIXO DA SACOLA */}
            {!pedidoFinalizado && carrinho.length > 0 && (
              <div className="p-5 sm:p-6 border-t border-[#1d3026]/10 bg-white space-y-3 relative z-20">
                {calculosCarrinho.descontoCupom > 0 && (
                  <div className="flex justify-between items-center text-emerald-800 text-xs">
                    <span>Cupom promocional</span>
                    <span className="font-semibold">- {calculosCarrinho.descontoCupom.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                  </div>
                )}

                <div className="flex justify-between items-end">
                  <div>
                    <span className="text-[11px] text-gray-500 font-semibold uppercase tracking-[0.14em] block">Total</span>
                    <span className="text-[10px] text-gray-400">
                      {freteSelecionado?.valor === 0 ? 'Retirada grátis' : `Inclui ${freteSelecionado?.nome}`}
                    </span>
                  </div>
                  <div className="text-right">
                    {calculosCarrinho.descontoCupom > 0 && (
                      <p className="text-xs text-gray-400 line-through">
                        {calculosCarrinho.subtotalBruto.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                      </p>
                    )}
                    <span className="text-2xl font-tradicional italic font-semibold text-[#1d3026]">
                      {calculosCarrinho.totalFinal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={processando}
                  onClick={finalizarEPagar}
                  className="w-full bg-[#c5a880] hover:bg-[#d6bc97] text-[#1d3026] border border-[#1d3026]/15 py-4 px-5 rounded-xl shadow-lg shadow-[#1d3026]/10 transition-all active:scale-[0.98] flex flex-col items-center justify-center gap-0.5 disabled:opacity-60"
                >
                  {processando ? (
                    <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em]">
                      <IconSpinner className="w-4 h-4" />
                      Preparando pagamento...
                    </span>
                  ) : clienteLogado ? (
                    <>
                      <span className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.16em]">
                        <IconCreditCard className="w-4 h-4" />
                        Finalizar e Pagar
                      </span>
                      <span className="text-[10px] font-medium text-[#1d3026]/80">
                        PIX ou Cartão de Crédito
                      </span>
                    </>
                  ) : (
                    <span className="text-xs font-bold uppercase tracking-[0.16em]">
                      Entrar para Finalizar Compra
                    </span>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* FOOTER ESTRUTURADO EM 4 COLUNAS */}
      <footer className="bg-[#14231b] text-[#F7F4EE]/80 pt-16 pb-10 mt-auto border-t border-[#c5a880]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
            <div className="space-y-3">
              <h4 className="font-tradicional text-2xl text-white italic font-medium">Ótica Elos</h4>
              <p className="text-xs leading-relaxed text-white/65">
                Armações oftálmicas, solares e lentes sob medida com atendimento personalizado em Fortaleza.
              </p>
              <p className="text-[11px] text-white/45 pt-1">CNPJ: 52.294.947/0001-56</p>
            </div>

            <div>
              <h5 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#c5a880] mb-4">Catálogo</h5>
              <ul className="space-y-2.5 text-xs">
                {CATEGORIAS.map((cat) => (
                  <li key={cat.id}>
                    <button
                      onClick={() => selecionarCategoriaFooter(cat.id)}
                      className="text-white/70 hover:text-white transition-colors"
                    >
                      {cat.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h5 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#c5a880] mb-4">Atendimento</h5>
              <ul className="space-y-2.5 text-xs">
                <li>
                  <a
                    href="https://wa.me/5585985506571"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white/70 hover:text-white transition-colors inline-flex items-center gap-2"
                  >
                    <IconMessage className="w-3.5 h-3.5 text-[#c5a880]" />
                    WhatsApp (85) 98550-6571
                  </a>
                </li>
                <li>
                  <button
                    onClick={() => abrirAreaCliente('MEUS_PEDIDOS')}
                    className="text-white/70 hover:text-white transition-colors"
                  >
                    Acompanhar Meus Pedidos
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setMostrarTermos(true)}
                    className="text-white/70 hover:text-white transition-colors"
                  >
                    Termos de Serviço & Trocas
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-4">
              <h5 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#c5a880]">Loja Física</h5>
              <a
                href={LINK_GOOGLE_MAPS}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-white/70 hover:text-white leading-relaxed block transition-colors"
              >
                Rua Viriato Ribeiro, 321A<br />
                Bela Vista — Fortaleza, CE
              </a>
              <div className="pt-2">
                <p className="text-[10px] uppercase tracking-[0.16em] text-white/45 mb-2">Pagamento Seguro</p>
                <div className="flex flex-wrap gap-2 text-[10px] uppercase tracking-wider text-white/75">
                  <span className="px-2.5 py-1 rounded border border-white/15">PIX</span>
                  <span className="px-2.5 py-1 rounded border border-white/15">Cartão</span>
                  <span className="px-2.5 py-1 rounded border border-white/15">Ambiente Seguro</span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-[11px] text-white/45">
            <p>© {new Date().getFullYear()} Ótica Elos. Todos os direitos reservados.</p>
            <p>E-commerce Oficial</p>
          </div>
        </div>
      </footer>
    </div>
  );
}