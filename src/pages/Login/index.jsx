import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// =======================================================
// ÍCONES VETORIAIS FINOS
// =======================================================
const IconArrowLeft = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <line x1="19" y1="12" x2="5" y2="12" />
    <polyline points="12 19 5 12 12 5" />
  </svg>
);

const IconEye = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const IconEyeOff = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
    <line x1="1" y1="1" x2="23" y2="23" />
  </svg>
);

const IconClose = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const IconCheck = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const IconAlert = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);

const IconShield = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <polyline points="9 12 11 14 15 10" />
  </svg>
);

const IconSpinner = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={`animate-spin ${className}`}>
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2.5" strokeOpacity="0.25" />
    <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);

export default function Login({ onLogin }) {
  const navigate = useNavigate();
  const API_URL = import.meta.env.VITE_API_URL || 'https://elos-server.onrender.com/api';

  const [modo, setModo] = useState('LOGIN');
  const [carregando, setCarregando] = useState(false);

  const [mostrarSenhaLogin, setMostrarSenhaLogin] = useState(false);
  const [mostrarSenhaCadastro, setMostrarSenhaCadastro] = useState(false);
  const [mostrarSenhaNova, setMostrarSenhaNova] = useState(false);

  // LOGIN
  const [loginEmail, setLoginEmail] = useState('');
  const [loginSenha, setLoginSenha] = useState('');

  // CADASTRO
  const [formCadastro, setFormCadastro] = useState({
    nome: '', cpf: '', dataNascimento: '', telefone: '', email: '', endereco: '', senha: '', confirmarSenha: ''
  });
  const [modoAtivacao, setModoAtivacao] = useState(false);
  const [consultandoCpf, setConsultandoCpf] = useState(false);
  const ultimoCpfConsultado = useRef('');

  // RECUPERAÇÃO VIA E-MAIL
  const [etapaRecuperacao, setEtapaRecuperacao] = useState(1);
  const [recuperaEmail, setRecuperaEmail] = useState('');
  const [codigoDigitado, setCodigoDigitado] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarNovaSenha, setConfirmarNovaSenha] = useState('');

  const [toast, setToast] = useState({ visivel: false, mensagem: '', tipo: 'erro' });
  const toastTimerRef = useRef(null);
  const redirectTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
    };
  }, []);

  const mostrarToast = (mensagem, tipo = 'erro') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ visivel: true, mensagem, tipo });
    toastTimerRef.current = setTimeout(() => {
      setToast({ visivel: false, mensagem: '', tipo: 'erro' });
    }, 4500);
  };

  const aplicarMascaraCpf = (valor) => {
    let v = valor.replace(/\D/g, '');
    if (v.length > 11) v = v.substring(0, 11);
    if (v.length > 3) v = `${v.substring(0, 3)}.${v.substring(3)}`;
    if (v.length > 7) v = `${v.substring(0, 7)}.${v.substring(7)}`;
    if (v.length > 11) v = `${v.substring(0, 11)}-${v.substring(11)}`;
    return v;
  };

  const aplicarMascaraTelefone = (valor) => {
    let v = valor.replace(/\D/g, '');
    if (v.length > 11) v = v.substring(0, 11);
    if (v.length > 2) v = `(${v.substring(0, 2)}) ${v.substring(2)}`;
    if (v.length > 10) v = `${v.substring(0, 10)}-${v.substring(10)}`;
    return v;
  };

  // Guarda o cliente logado (preservando o JWT `token`, sem senha) e redireciona
  const finalizarLoginCliente = (cliente, mensagem) => {
    const { senha, tokenRecuperacao, tokenExpiraEm, ...seguro } = cliente || {};
    localStorage.setItem('clienteLogadoElos', JSON.stringify(seguro));
    const redirectPosLogin = localStorage.getItem('redirect_pos_login');
    if (redirectPosLogin === 'loja') {
      localStorage.removeItem('redirect_pos_login');
      navigate('/loja');
    } else {
      mostrarToast(mensagem, 'sucesso');
      redirectTimerRef.current = setTimeout(() => navigate('/loja'), 900);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setCarregando(true);
    const inputTratado = loginEmail.trim().toLowerCase();
    const apenasNumeros = inputTratado.replace(/\D/g, '');
    const ehCpf = apenasNumeros.length === 11 && !inputTratado.includes('@');

    try {
      // 1) Funcionário (quando não é CPF)
      if (!ehCpf) {
        const resFunc = await fetch(`${API_URL}/funcionarios/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ usuario: inputTratado, senha: loginSenha })
        });

        if (resFunc.ok) {
          const dadosFuncionario = await resFunc.json();
          if (!dadosFuncionario?.token) {
            mostrarToast('Não foi possível iniciar a sessão. Tente novamente.', 'erro');
            return;
          }
          onLogin(dadosFuncionario);
          navigate('/admin');
          return;
        }

        if (resFunc.status === 403 || resFunc.status === 429) {
          const dados = await resFunc.json().catch(() => ({}));
          mostrarToast(
            dados.error || (resFunc.status === 429
              ? 'Muitas tentativas. Aguarde alguns minutos.'
              : 'Sua conta foi desativada pelo administrador.'),
            'erro'
          );
          return;
        }
      }

      // 2) Cliente
      const resCli = await fetch(`${API_URL}/clientes/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login: inputTratado, senha: loginSenha })
      });

      if (resCli.ok) {
        const cliente = await resCli.json();
        const primeiroNome = String(cliente.nome || '').split(' ')[0] || 'cliente';
        finalizarLoginCliente(cliente, `Bem-vindo(a), ${primeiroNome}.`);
      } else {
        const dados = await resCli.json().catch(() => ({}));
        if (resCli.status === 401) {
          mostrarToast('Credenciais inválidas. Verifique seu login e senha.', 'erro');
        } else {
          mostrarToast(dados.error || 'Não foi possível realizar o login.', 'erro');
        }
      }
    } catch {
      mostrarToast('Não foi possível conectar ao servidor.', 'erro');
    } finally {
      setCarregando(false);
    }
  };

  const handleVerificarCpf = async (cpfDigitado) => {
    const cpfLimpo = cpfDigitado.replace(/\D/g, '');
    if (cpfLimpo.length !== 11) return;

    ultimoCpfConsultado.current = cpfLimpo;
    setConsultandoCpf(true);
    try {
      const res = await fetch(`${API_URL}/clientes/status-cpf/${cpfLimpo}`);
      if (!res.ok) return;
      const data = await res.json();

      if (ultimoCpfConsultado.current !== cpfLimpo) return;

      if (data.existe && data.temSenha) {
        mostrarToast('Você já possui uma conta online. Faça login abaixo.', 'erro');
        setModoAtivacao(false);
        setModo('LOGIN');
        setLoginEmail(cpfDigitado);
      } else if (data.existe) {
        setModoAtivacao(true);
        mostrarToast('Cadastro da loja física encontrado. Confirme sua data de nascimento e crie uma senha.', 'sucesso');
      } else {
        setModoAtivacao(false);
      }
    } catch {
      // Silencioso: permite continuar o cadastro normalmente
    } finally {
      if (ultimoCpfConsultado.current === cpfLimpo) setConsultandoCpf(false);
    }
  };

  const handleCadastroCompleto = async (e) => {
    e.preventDefault();
    setCarregando(true);
    const cpfLimpo = formCadastro.cpf.replace(/\D/g, '');
    if (cpfLimpo.length !== 11) { mostrarToast('Informe um CPF válido com 11 dígitos.', 'erro'); setCarregando(false); return; }
    if (formCadastro.senha.length < 6) { mostrarToast('A senha precisa ter no mínimo 6 caracteres.', 'erro'); setCarregando(false); return; }
    if (formCadastro.senha !== formCadastro.confirmarSenha) { mostrarToast('As senhas não coincidem.', 'erro'); setCarregando(false); return; }

    try {
      const { confirmarSenha, ...dadosLimpos } = formCadastro;
      const emailTratado = formCadastro.email.trim().toLowerCase();

      const rota = modoAtivacao ? 'ativar-conta' : 'cadastro-online';
      const payload = modoAtivacao
        ? {
            cpf: formCadastro.cpf,
            dataNascimento: formCadastro.dataNascimento,
            senha: formCadastro.senha,
            email: emailTratado,
            telefone: formCadastro.telefone
          }
        : {
            ...dadosLimpos,
            nome: formCadastro.nome.trim().toUpperCase(),
            email: emailTratado
          };

      const resCadastro = await fetch(`${API_URL}/clientes/${rota}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (resCadastro.ok) {
        const clienteSalvo = await resCadastro.json();
        finalizarLoginCliente(clienteSalvo, 'Conta configurada. Redirecionando...');
      } else {
        const errData = await resCadastro.json().catch(() => ({}));
        mostrarToast(errData.error || 'Falha ao registrar cadastro.', 'erro');
      }
    } catch {
      mostrarToast('Erro de comunicação com o servidor.', 'erro');
    } finally {
      setCarregando(false);
    }
  };

  const handleSolicitarCodigoEmail = async (e) => {
    e.preventDefault();
    setCarregando(true);
    try {
      const res = await fetch(`${API_URL}/clientes/solicitar-recuperacao`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: recuperaEmail.trim().toLowerCase() })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setEtapaRecuperacao(2);
        mostrarToast('Se o e-mail estiver cadastrado, enviaremos um código de 6 dígitos em instantes.', 'sucesso');
      } else {
        mostrarToast(data.error || 'Não foi possível enviar o código. Tente novamente.', 'erro');
      }
    } catch {
      mostrarToast('Erro ao conectar com o servidor.', 'erro');
    } finally {
      setCarregando(false);
    }
  };

  const handleSalvarNovaSenha = async (e) => {
    e.preventDefault();
    setCarregando(true);

    if (novaSenha.length < 6) { mostrarToast('A senha precisa ter no mínimo 6 caracteres.', 'erro'); setCarregando(false); return; }
    if (novaSenha !== confirmarNovaSenha) { mostrarToast('As senhas não coincidem.', 'erro'); setCarregando(false); return; }

    try {
      const res = await fetch(`${API_URL}/clientes/redefinir-senha`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: recuperaEmail.trim().toLowerCase(),
          token: codigoDigitado.trim(),
          novaSenha
        })
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        mostrarToast('Senha redefinida com sucesso. Você já pode entrar.', 'sucesso');
        setModo('LOGIN');
        setLoginEmail(recuperaEmail);
        setLoginSenha('');
        setRecuperaEmail('');
        setCodigoDigitado('');
        setNovaSenha('');
        setConfirmarNovaSenha('');
        setEtapaRecuperacao(1);
      } else {
        mostrarToast(data.error || 'Código inválido ou expirado.', 'erro');
      }
    } catch {
      mostrarToast('Erro de comunicação com o servidor.', 'erro');
    } finally {
      setCarregando(false);
    }
  };

  const inputBase = 'w-full px-4 py-3 bg-white border border-[#1d3026]/15 rounded-lg outline-none focus:border-[#c5a880] transition-colors text-sm text-[#1d3026] placeholder:text-gray-400';
  const labelBase = 'text-[10px] font-semibold text-gray-500 uppercase tracking-[0.16em] block';

  return (
    <div className="min-h-screen relative flex flex-col justify-between p-4 sm:p-6 lg:p-10 font-sans bg-[#14231b] text-[#1d3026] selection:bg-[#c5a880] selection:text-[#14231b]">
      <style>{`
        @keyframes fadeUp {
          0% { opacity: 0; transform: translateY(14px); }
          100% { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* Moldura arquitetônica sutil */}
      <div className="pointer-events-none fixed inset-3 sm:inset-5 border border-[#c5a880]/15 rounded-xl z-0" />

      {/* TOAST FLUTUANTE */}
      {toast.visivel && (
        <div className="fixed top-6 right-6 z-50 max-w-sm w-[calc(100%-3rem)] animate-[fadeUp_0.25s_ease_forwards]">
          <div className={`px-5 py-3.5 rounded-xl shadow-2xl border flex items-center justify-between gap-3 ${
            toast.tipo === 'erro'
              ? 'bg-[#8B2635] text-white border-white/20'
              : 'bg-[#1d3026] text-[#F7F4EE] border-[#c5a880]/50'
          }`}>
            <div className="flex items-center gap-2.5">
              {toast.tipo === 'erro' ? <IconAlert className="w-4 h-4 flex-shrink-0" /> : <IconCheck className="w-4 h-4 text-[#c5a880] flex-shrink-0" />}
              <p className="text-xs font-medium leading-snug">{toast.mensagem}</p>
            </div>
            <button
              type="button"
              onClick={() => setToast({ visivel: false, mensagem: '', tipo: 'erro' })}
              aria-label="Fechar aviso"
              className="text-white/70 hover:text-white flex-shrink-0"
            >
              <IconClose className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* BARRA SUPERIOR */}
      <header className="relative z-10 w-full max-w-5xl mx-auto flex items-center justify-between pt-2 pb-6">
        <button
          type="button"
          onClick={() => navigate('/loja')}
          className="inline-flex items-center gap-2 text-[#e6d0a7] hover:text-white text-[11px] uppercase tracking-[0.18em] font-medium transition-colors group"
        >
          <IconArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          Voltar para a Loja
        </button>

        <span className="text-[10px] uppercase tracking-[0.22em] text-[#F7F4EE]/50 hidden sm:inline">
          Acesso Integrado
        </span>
      </header>

      {/* CARD EDITORIAL PRINCIPAL */}
      <main className="relative z-10 flex-1 flex items-center justify-center py-2">
        <div className={`w-full ${modo === 'CADASTRO' ? 'max-w-4xl' : 'max-w-3xl'} bg-[#F7F4EE] rounded-2xl shadow-2xl overflow-hidden border border-[#c5a880]/25 grid grid-cols-1 lg:grid-cols-12 transition-all duration-300 animate-[fadeUp_0.35s_ease_forwards]`}>

          {/* COLUNA ESQUERDA: IDENTIDADE DA MARCA (Desktop) */}
          <aside className="hidden lg:flex lg:col-span-5 bg-[#1d3026] text-[#F7F4EE] p-10 flex-col justify-between border-r border-[#c5a880]/20">
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full border border-[#c5a880]/40 bg-[#14231b] flex items-center justify-center">
                  <img src="/favicon.png" alt="Ótica Elos" className="w-5 h-5 object-contain" />
                </div>
                <div>
                  <span className="font-tradicional italic text-xl text-white block leading-none">Ótica Elos</span>
                  <span className="text-[9px] uppercase tracking-[0.22em] text-[#c5a880] block mt-1">Boutique Óptica</span>
                </div>
              </div>

              <div className="h-px w-14 bg-[#c5a880]/40" />

              <div className="space-y-3 pt-2">
                <h2 className="font-tradicional italic text-3xl text-white leading-snug">
                  {modo === 'LOGIN' && 'Acompanhe seus pedidos e receitas.'}
                  {modo === 'CADASTRO' && 'Sua conta online integrada à loja física.'}
                  {modo === 'RECUPERAR' && 'Recupere seu acesso com segurança.'}
                </h2>
                <p className="text-xs text-[#F7F4EE]/70 leading-relaxed">
                  {modo === 'LOGIN' && 'Acesse seu histórico de compras, acompanhe a montagem das suas lentes e finalize novas reservas com agilidade.'}
                  {modo === 'CADASTRO' && 'Já comprou na nossa unidade da Bela Vista? Basta informar seu CPF para localizar e ativar seu cadastro.'}
                  {modo === 'RECUPERAR' && 'Enviaremos um código temporário de 6 dígitos para o e-mail vinculado à sua conta.'}
                </p>
              </div>
            </div>

            <div className="pt-8 border-t border-white/10 space-y-2.5 text-[11px] text-[#F7F4EE]/65">
              <div className="flex items-center gap-2 text-[#e6d0a7]">
                <IconShield className="w-4 h-4 flex-shrink-0" />
                <span className="uppercase tracking-[0.14em] text-[10px] font-semibold">Ambiente Protegido</span>
              </div>
              <p>Rua Viriato Ribeiro, 321A — Bela Vista, Fortaleza</p>
            </div>
          </aside>

          {/* COLUNA DIREITA: FORMULÁRIO */}
          <section className="lg:col-span-7 bg-[#F7F4EE] flex flex-col justify-between">
            {/* Cabeçalho do formulário */}
            <div className="px-6 sm:px-9 pt-8 pb-5 border-b border-[#1d3026]/10 bg-white">
              <div className="flex items-center gap-3 lg:hidden mb-5">
                <div className="w-9 h-9 rounded-full bg-[#1d3026] flex items-center justify-center">
                  <img src="/favicon.png" alt="Ótica Elos" className="w-5 h-5 object-contain" />
                </div>
                <div>
                  <span className="font-tradicional italic text-xl text-[#1d3026] block leading-none">Ótica Elos</span>
                  <span className="text-[9px] uppercase tracking-[0.2em] text-[#8b7355] block mt-0.5">Boutique Óptica</span>
                </div>
              </div>

              <p className="text-[10px] uppercase tracking-[0.22em] text-[#8b7355] font-semibold">
                {modo === 'RECUPERAR' ? 'Recuperação de Senha' : 'Área do Cliente & Equipe'}
              </p>
              <h1 className="font-tradicional italic text-2xl sm:text-3xl text-[#1d3026] mt-1">
                {modo === 'LOGIN' && 'Entrar na sua conta'}
                {modo === 'CADASTRO' && (modoAtivacao ? 'Ativar cadastro existente' : 'Criar nova conta')}
                {modo === 'RECUPERAR' && (etapaRecuperacao === 1 ? 'Redefinir senha' : 'Validar código')}
              </h1>

              {modo !== 'RECUPERAR' && (
                <div className="flex w-full p-1 bg-[#EFECE5] rounded-lg mt-5 border border-[#1d3026]/10">
                  <button
                    type="button"
                    onClick={() => setModo('LOGIN')}
                    className={`flex-1 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] rounded-md transition-colors ${
                      modo === 'LOGIN'
                        ? 'bg-[#1d3026] text-[#F7F4EE]'
                        : 'text-[#1d3026]/65 hover:text-[#1d3026]'
                    }`}
                  >
                    Entrar
                  </button>
                  <button
                    type="button"
                    onClick={() => setModo('CADASTRO')}
                    className={`flex-1 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] rounded-md transition-colors ${
                      modo === 'CADASTRO'
                        ? 'bg-[#1d3026] text-[#F7F4EE]'
                        : 'text-[#1d3026]/65 hover:text-[#1d3026]'
                    }`}
                  >
                    Novo Cadastro
                  </button>
                </div>
              )}
            </div>

            {/* MODO LOGIN */}
            {modo === 'LOGIN' && (
              <form onSubmit={handleLogin} className="p-6 sm:p-9 space-y-5">
                <div className="space-y-1.5">
                  <label htmlFor="login-identificador" className={labelBase}>E-mail, CPF ou Usuário</label>
                  <input
                    id="login-identificador"
                    type="text"
                    autoComplete="username"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="cliente@email.com ou 000.000.000-00"
                    required
                    className={inputBase}
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label htmlFor="login-senha" className={labelBase}>Senha</label>
                    <button
                      type="button"
                      onClick={() => { setModo('RECUPERAR'); setEtapaRecuperacao(1); }}
                      className="text-[11px] text-[#8b7355] hover:text-[#1d3026] font-medium underline underline-offset-4 transition-colors"
                    >
                      Esqueceu a senha?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      id="login-senha"
                      type={mostrarSenhaLogin ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={loginSenha}
                      onChange={(e) => setLoginSenha(e.target.value)}
                      placeholder="Digite sua senha"
                      required
                      className={`${inputBase} pr-11`}
                    />
                    <button
                      type="button"
                      onClick={() => setMostrarSenhaLogin(!mostrarSenhaLogin)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#1d3026] transition-colors"
                      aria-label={mostrarSenhaLogin ? 'Ocultar senha' : 'Mostrar senha'}
                    >
                      {mostrarSenhaLogin ? <IconEyeOff className="w-4 h-4" /> : <IconEye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={carregando}
                  className="w-full bg-[#1d3026] hover:bg-[#2a4336] text-[#F7F4EE] font-medium py-3.5 rounded-lg transition-colors text-xs uppercase tracking-[0.18em] flex items-center justify-center gap-2 disabled:opacity-60 mt-2"
                >
                  {carregando ? <><IconSpinner className="w-4 h-4" /> Entrando...</> : 'Acessar Conta'}
                </button>
              </form>
            )}

            {/* MODO CADASTRO */}
            {modo === 'CADASTRO' && (
              <form onSubmit={handleCadastroCompleto} className="p-6 sm:p-9 space-y-4 max-h-[70vh] overflow-y-auto custom-scrollbar">
                {modoAtivacao ? (
                  <div className="bg-[#EFECE5] p-4 rounded-xl border border-[#c5a880]/50">
                    <p className="text-xs text-[#1d3026] leading-relaxed">
                      <strong className="font-semibold">Cadastro da loja física localizado.</strong> Confirme sua data de nascimento e crie uma senha para ativar seu acesso online.
                    </p>
                  </div>
                ) : (
                  <div className="bg-white p-4 rounded-xl border border-[#1d3026]/10">
                    <p className="text-xs text-gray-600 leading-relaxed">
                      Já é cliente da loja física? Informe seu <strong className="text-[#1d3026] font-semibold">CPF</strong> abaixo para localizar e ativar seu cadastro automaticamente.
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className={labelBase}>CPF *</label>
                      {consultandoCpf && (
                        <span className="text-[10px] text-[#8b7355] inline-flex items-center gap-1">
                          <IconSpinner className="w-3 h-3" /> Verificando
                        </span>
                      )}
                    </div>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={formCadastro.cpf}
                      onChange={(e) => {
                        const novoCpf = aplicarMascaraCpf(e.target.value);
                        setFormCadastro({ ...formCadastro, cpf: novoCpf });
                        if (novoCpf.replace(/\D/g, '').length === 11) {
                          handleVerificarCpf(novoCpf);
                        } else {
                          ultimoCpfConsultado.current = '';
                          setConsultandoCpf(false);
                          setModoAtivacao(false);
                        }
                      }}
                      placeholder="000.000.000-00"
                      required
                      className={`${inputBase} ${modoAtivacao ? 'border-[#c5a880] bg-[#EFECE5]/60' : ''}`}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className={labelBase}>Data de Nascimento *</label>
                    <input
                      type="date"
                      value={formCadastro.dataNascimento}
                      onChange={(e) => setFormCadastro({ ...formCadastro, dataNascimento: e.target.value })}
                      required
                      className={inputBase}
                    />
                  </div>
                </div>

                {!modoAtivacao && (
                  <div className="space-y-1.5">
                    <label className={labelBase}>Nome Completo *</label>
                    <input
                      type="text"
                      autoComplete="name"
                      value={formCadastro.nome}
                      onChange={(e) => setFormCadastro({ ...formCadastro, nome: e.target.value })}
                      placeholder="Ex: Maria Clara Fernandes"
                      required
                      className={inputBase}
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className={labelBase}>WhatsApp / Celular *</label>
                    <input
                      type="tel"
                      autoComplete="tel"
                      value={formCadastro.telefone}
                      onChange={(e) => setFormCadastro({ ...formCadastro, telefone: aplicarMascaraTelefone(e.target.value) })}
                      placeholder="(85) 90000-0000"
                      required
                      className={inputBase}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className={labelBase}>E-mail *</label>
                    <input
                      type="email"
                      autoComplete="email"
                      value={formCadastro.email}
                      onChange={(e) => setFormCadastro({ ...formCadastro, email: e.target.value })}
                      placeholder="exemplo@email.com"
                      required
                      className={inputBase}
                    />
                  </div>
                </div>

                {!modoAtivacao && (
                  <div className="space-y-1.5">
                    <label className={labelBase}>Endereço Completo</label>
                    <input
                      type="text"
                      autoComplete="street-address"
                      value={formCadastro.endereco}
                      onChange={(e) => setFormCadastro({ ...formCadastro, endereco: e.target.value })}
                      placeholder="Rua, número, bairro — cidade"
                      className={inputBase}
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#1d3026]/10">
                  <div className="space-y-1.5">
                    <label className={labelBase}>Criar Senha *</label>
                    <div className="relative">
                      <input
                        type={mostrarSenhaCadastro ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={formCadastro.senha}
                        onChange={(e) => setFormCadastro({ ...formCadastro, senha: e.target.value })}
                        placeholder="Mínimo 6 caracteres"
                        required
                        className={`${inputBase} pr-11`}
                      />
                      <button
                        type="button"
                        onClick={() => setMostrarSenhaCadastro(!mostrarSenhaCadastro)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#1d3026] transition-colors"
                        aria-label={mostrarSenhaCadastro ? 'Ocultar senha' : 'Mostrar senha'}
                      >
                        {mostrarSenhaCadastro ? <IconEyeOff className="w-4 h-4" /> : <IconEye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className={labelBase}>Confirmar Senha *</label>
                    <input
                      type={mostrarSenhaCadastro ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={formCadastro.confirmarSenha}
                      onChange={(e) => setFormCadastro({ ...formCadastro, confirmarSenha: e.target.value })}
                      placeholder="Repita sua senha"
                      required
                      className={inputBase}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={carregando}
                  className="w-full bg-[#1d3026] hover:bg-[#2a4336] text-[#F7F4EE] font-medium py-3.5 rounded-lg transition-colors text-xs uppercase tracking-[0.18em] flex items-center justify-center gap-2 disabled:opacity-60 mt-2"
                >
                  {carregando
                    ? <><IconSpinner className="w-4 h-4" /> Salvando...</>
                    : (modoAtivacao ? 'Ativar Acesso e Entrar' : 'Finalizar Cadastro')}
                </button>
              </form>
            )}

            {/* MODO RECUPERAR */}
            {modo === 'RECUPERAR' && (
              <form
                onSubmit={etapaRecuperacao === 1 ? handleSolicitarCodigoEmail : handleSalvarNovaSenha}
                className="p-6 sm:p-9 space-y-5"
              >
                {etapaRecuperacao === 1 ? (
                  <>
                    <div className="bg-white p-4 rounded-xl border border-[#1d3026]/10">
                      <p className="text-xs text-gray-600 leading-relaxed">
                        Informe o e-mail vinculado à sua conta. Se ele estiver cadastrado, enviaremos um código de 6 dígitos para redefinir sua senha.
                      </p>
                    </div>
                    <div className="space-y-1.5">
                      <label className={labelBase}>E-mail Cadastrado</label>
                      <input
                        type="email"
                        autoComplete="email"
                        value={recuperaEmail}
                        onChange={(e) => setRecuperaEmail(e.target.value)}
                        placeholder="exemplo@email.com"
                        required
                        className={inputBase}
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="bg-[#EFECE5] p-4 rounded-xl border border-[#c5a880]/40">
                      <p className="text-xs font-semibold text-[#1d3026]">Verifique sua caixa de entrada</p>
                      <p className="text-[11px] text-gray-600 mt-1 leading-relaxed">
                        Se <strong className="text-[#1d3026]">{recuperaEmail}</strong> estiver cadastrado, o código chegará em instantes (confira também a pasta de Spam).
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <label className={labelBase}>Código de 6 dígitos</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        value={codigoDigitado}
                        onChange={(e) => setCodigoDigitado(e.target.value.replace(/\D/g, ''))}
                        placeholder="000000"
                        maxLength="6"
                        required
                        className={`${inputBase} text-center tracking-[0.5em] text-base font-semibold`}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className={labelBase}>Nova Senha</label>
                      <div className="relative">
                        <input
                          type={mostrarSenhaNova ? 'text' : 'password'}
                          autoComplete="new-password"
                          value={novaSenha}
                          onChange={(e) => setNovaSenha(e.target.value)}
                          placeholder="Mínimo 6 caracteres"
                          required
                          className={`${inputBase} pr-11`}
                        />
                        <button
                          type="button"
                          onClick={() => setMostrarSenhaNova(!mostrarSenhaNova)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#1d3026] transition-colors"
                          aria-label={mostrarSenhaNova ? 'Ocultar senha' : 'Mostrar senha'}
                        >
                          {mostrarSenhaNova ? <IconEyeOff className="w-4 h-4" /> : <IconEye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className={labelBase}>Confirmar Nova Senha</label>
                      <input
                        type={mostrarSenhaNova ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={confirmarNovaSenha}
                        onChange={(e) => setConfirmarNovaSenha(e.target.value)}
                        placeholder="Repita a nova senha"
                        required
                        className={inputBase}
                      />
                    </div>
                  </>
                )}

                <div className="flex flex-col gap-2.5 pt-2">
                  <button
                    type="submit"
                    disabled={carregando}
                    className="w-full bg-[#1d3026] hover:bg-[#2a4336] text-[#F7F4EE] font-medium py-3.5 rounded-lg transition-colors text-xs uppercase tracking-[0.18em] flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {carregando
                      ? <><IconSpinner className="w-4 h-4" /> Aguarde...</>
                      : (etapaRecuperacao === 1 ? 'Enviar Código por E-mail' : 'Validar e Salvar Senha')}
                  </button>

                  <button
                    type="button"
                    onClick={() => { setModo('LOGIN'); setEtapaRecuperacao(1); }}
                    className="w-full bg-white text-[#1d3026] border border-[#1d3026]/15 hover:bg-[#EFECE5] font-medium py-3 rounded-lg text-xs uppercase tracking-[0.16em] transition-colors"
                  >
                    Cancelar e Voltar
                  </button>
                </div>
              </form>
            )}

            <div className="py-3.5 px-6 border-t border-[#1d3026]/10 flex justify-center bg-white">
              <p className="text-[10px] text-gray-400 uppercase tracking-[0.2em]">
                Ótica Elos • Acesso Unificado
              </p>
            </div>
          </section>
        </div>
      </main>

      {/* RODAPÉ DISCRETO */}
      <footer className="relative z-10 w-full max-w-5xl mx-auto pt-6 pb-2 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-2 text-[10px] uppercase tracking-[0.18em] text-[#F7F4EE]/45">
        <span>CNPJ: 52.294.947/0001-56</span>
        <span>Rua Viriato Ribeiro, 321A — Bela Vista</span>
      </footer>
    </div>
  );
}