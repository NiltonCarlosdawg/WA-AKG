"use client";

import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Zap,
  Shield,
  MessageSquare,
  Clock,
  Check,
  Star,
  TrendingUp,
  Users,
  BarChart3,
  Heart,
  Quote,
  Play,
  Smartphone,
  Globe as GlobeIcon,
  LayoutGrid,
} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { ScrollReveal } from "@/components/landing/ScrollReveal";

// ============================================================================
// LIVE COUNTER - número que anima ao montar
const LiveCounter: React.FC = () => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const target = 2487;
    const duration = 1600;
    const start = performance.now();
    let rafId: number;
    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 4); // ease-out quart
      setCount(Math.floor(ease * target));
      if (progress < 1) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);
  return <span id="live-count">{count.toLocaleString("pt-PT")}</span>;
};

// ============================================================================
// PARTICLE BACKGROUND (canvas)
const ParticleBg: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let width = 0, height = 0;
    let particles: {x:number;y:number;vx:number;vy:number;size:number}[] = [];

    const resize = () => { width = canvas.width = window.innerWidth; height = canvas.height = window.innerHeight; };
    window.addEventListener("resize", resize);
    resize();

    const init = () => {
      particles = [];
      const count = Math.min(60, Math.floor(width / 20));
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.5) * 0.4,
          size: Math.random() * 2 + 1,
        });
      }
    };
    init();

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "rgba(245, 166, 35, 0.06)";
      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });
      requestAnimationFrame(draw);
    };
    draw();
    return () => window.removeEventListener("resize", resize);
  }, []);
  return <canvas className="fixed inset-0 -z-10 pointer-events-none" ref={canvasRef} />;
};

// ============================================================================
// GLASS NAVBAR
const HeroNavbar: React.FC = () => (
  <nav className="fixed inset-x-0 top-0 z-50">
    <div className="flex items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
      <Link href="/" className="flex items-center gap-2 font-bold text-xl tracking-tight">
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-[0_0_12px_rgba(245,166,35,0.5)]">
          <span className="text-lg font-extrabold">S</span>
        </div>
        <span className="hidden sm:inline">SuperCRM</span>
      </Link>
      <div className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
        <Link href="#how-it-works" className="hover:text-foreground transition-colors">Como funciona</Link>
        <Link href="#features" className="hover:text-foreground transition-colors">Recursos</Link>
        <Link href="#demo" className="hover:text-foreground transition-colors">Demo ao vivo</Link>
        <Link href="#pricing" className="hover:text-foreground transition-colors">Preços</Link>
      </div>
      <div className="flex items-center gap-3">
        <Button size="sm" className="rounded-full px-5 py-2 text-sm font-medium shadow-sm shadow-primary/20">
          Começar grátis
        </Button>
      </div>
    </div>
  </nav>
);

// ============================================================================
// HERO SECTION - Imersivo com texto transformável
const HeroSection: React.FC = () => (
  <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
    <ParticleBg />
    {/* Ambient glows */}
    <div className="absolute top-0 left-1/4 -translate-x-1/2 w-[50rem] h-[50rem] bg-primary/10 rounded-full blur-[120px] animate-float" />
    <div className="absolute bottom-0 right-1/4 translate-x-1/3 w-[40rem] h-[40rem] bg-orange-400/10 rounded-full blur-[120px] animate-float" style={{ animationDelay: "2s" }} />
    <div className="absolute top-1/3 left-1/10 w-[30rem] h-[30rem] bg-amber-500/5 rounded-full blur-[100px] animate-float" style={{ animationDelay: "4s" }} />

    <div className="relative z-10 container px-4 mx-auto max-w-5xl">
      <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">

        {/* Left: Content */}
        <div className="space-y-8">
          <ScrollReveal variants="fade-up" delay={50} className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-medium text-primary border border-primary/20">
            <span className="relative flex h-2 w-2 mr-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            AO VIVO • CRM INTELIGENTE
          </ScrollReveal>

          <ScrollReveal variants="fade-up" delay={150}>
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tighter leading-tight text-foreground">
              <span className="block text-foreground">Gestão de Relações com Clientes</span>
              <span className="block pt-1 text-gradient">Sem Esforço.</span>
            </h1>
          </ScrollReveal>

          <ScrollReveal variants="fade-up" delay={250}>
            <p className="mx-auto max-w-[46rem] text-muted-foreground text-lg md:text-xl leading-relaxed">
              A plataforma CRM definitiva para automatizar vendas, gerir leads e construir relacionamentos duradouros com os seus clientes através do WhatsApp.
            </p>
          </ScrollReveal>

          {/* Transforming stat bar */}
          <ScrollReveal variants="fade-up" delay={350} className="mt-4 flex flex-col sm:flex-row items-center gap-4 text-sm font-medium text-foreground/80">
            <div className="h-px flex-1 bg-border" />
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-secondary text-foreground shadow-sm border border-border">
              <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <LiveCounter /> empresas ativas agora
            </div>
            <div className="h-px flex-1 bg-border" />
          </ScrollReveal>

          <ScrollReveal variants="fade-up" delay={450} className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <Link href="/auth/register" className="w-full sm:w-auto">
              <Button size="lg" className="w-full h-14 px-8 rounded-full text-base sm:text-lg shadow-2xl shadow-primary/30 hover:shadow-primary/40 group relative overflow-hidden">
                Começar Grátis
                <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
            <Link href="#demo" className="w-full sm:w-auto">
              <Button size="lg" variant="glass" className="w-full h-14 px-8 rounded-full text-base sm:text-lg transition-all hover:bg-white/40 dark:hover:bg-white/10 flex items-center justify-center gap-2">
                <Play className="h-5 w-5" /> Ver demo ao vivo
              </Button>
            </Link>
          </ScrollReveal>
        </div>

        {/* Right: Interactive mockup */}
        <ScrollReveal variants="fade-up" delay={400}>
          <div className="relative">
            <div className="absolute -inset-1 rounded-[2rem] bg-gradient-to-r from-primary via-orange-400 to-rose-500 blur opacity-30 animate-pulse-sm" />
            <div className="relative bg-white dark:bg-card rounded-[2rem] border border-border shadow-2xl shadow-black/20 overflow-hidden">
              {/* Phone header */}
              <div className="bg-secondary px-6 py-4 border-b border-border/50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Bot className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-foreground">Atendimento WhatsApp</div>
                    <div className="text-xs text-muted-foreground flex items-center gap-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Online
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <div className="flex -space-x-1">
                    <div className="h-6 w-6 rounded-full bg-white border border-border" />
                    <div className="h-6 w-6 rounded-full bg-white border border-border" />
                    <div className="h-6 w-6 rounded-full bg-white border border-border" />
                  </div>
                  <div className="h-6 w-6 rounded-full bg-white border border-border flex items-center justify-center">
                    <span className="text-[10px]">3</span>
                  </div>
                </div>
              </div>

              {/* Messages area */}
              <div className="h-80 overflow-y-auto p-4 space-y-4 bg-background/50">
                <div className="flex gap-3 max-w-[80%]">
                  <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center">
                    <span className="text-[10px] font-bold">A</span>
                  </div>
                  <div className="bg-primary text-primary-foreground px-4 py-2 rounded-2xl rounded-tr-none text-sm shadow-sm">
                    Olá! Posso ajudar em algo hoje? 👋
                  </div>
                </div>
                <div className="flex justify-end gap-3 max-w-[80%]">
                  <div className="bg-white dark:bg-card border border-border px-4 py-2 rounded-2xl rounded-tl-none text-sm text-foreground shadow-sm">
                    Quero saber mais sobre os planos de automação.
                  </div>
                  <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center">
                    <span className="text-[10px] font-bold">S</span>
                  </div>
                </div>
                <div className="flex gap-3 max-w-[80%]">
                  <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center">
                    <span className="text-[10px] font-bold">A</span>
                  </div>
                  <div className="bg-primary text-primary-foreground px-4 py-2 rounded-2xl rounded-tr-none text-sm shadow-sm">
                    Temos o Plano Profissional com IA, pipeline e análises avançadas. Quer ver uma simulação?
                  </div>
                </div>
              </div>

              {/* Input */}
              <div className="p-4 border-t border-border/50 bg-secondary/50">
                <div className="flex items-center gap-2 bg-white dark:bg-card rounded-full px-4 py-2 border border-border/60 shadow-sm">
                  <div className="h-5 w-5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                    <MessageSquare className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <input type="text" placeholder="Digite uma mensagem..." className="flex-1 bg-transparent px-2 text-sm outline-none text-foreground placeholder:text-muted-foreground" />
                  <button className="p-1 text-muted-foreground hover:text-primary transition-colors">
                    <Paperclip className="h-4 w-4" />
                  </button>
                  <button className="p-1 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </div>
  </section>
);

// ============================================================================
// HOW IT WORKS - Scroll transform
const HowItWorksSection: React.FC = () => (
  <section id="how-it-works" className="py-24 relative overflow-hidden">
    <div className="absolute inset-0 bg-gradient-to-b from-primary/3 via-transparent to-transparent" />
    <div className="container px-4 md:px-6 relative z-10">
      <div className="text-center mb-20">
        <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-foreground mb-4">Como funciona o SuperCRM</h2>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">De leads a vendas fechadas em três passos simples. O WhatsApp é o canal, o SuperCRM é o motor.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
        {[
          {
            num: "01",
            title: "Conecte seu WhatsApp",
            desc: "Leia o QR code, vincule seu número e comece a receber mensagens direto no painel. Sem instalação complexa.",
            icon: <Smartphone className="h-6 w-6" />,
          },
          {
            num: "02",
            title: "Automatize com IA",
            desc: "Crie respostas automáticas, follow-ups e qualificação de leads que funcionam 24h por dia, 7 dias por semana.",
            icon: <Zap className="h-6 w-6" />,
          },
          {
            num: "03",
            title: "Feche mais negócios",
            desc: "Acompanhe todo o pipeline, visualize métricas de conversão e gerencie contatos em um só lugar.",
            icon: <TrendingUp className="h-6 w-6" />,
          },
        ].map((step, i) => (
          <ScrollReveal key={step.num} variants="fade-up" delay={i * 100} className="group relative p-8 rounded-[2rem] glass-panel border border-border hover:border-primary/50 transition-all duration-500">
            <div className="absolute top-6 left-6 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-lg shadow-lg shadow-primary/25 group-hover:scale-110 transition-transform duration-300">
              {step.num}
            </div>
            <div className="relative z-10 mt-8">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
                {step.icon}
              </div>
              <h3 className="text-xl font-bold mb-3 text-foreground">{step.title}</h3>
              <p className="text-muted-foreground text-base leading-relaxed">{step.desc}</p>
            </div>
          </ScrollReveal>
        ))}
      </div>
    </div>
  </section>
);

// ============================================================================
// INTERACTIVE FEATURES GRID - cards que se unem no scroll
const FeaturesSection: React.FC = () => (
  <section id="features" className="py-24 relative overflow-hidden">
    <div className="absolute inset-0 bg-slate-50/40 dark:bg-slate-900/30 border-y border-border" />
    <div className="container px-4 md:px-6 relative z-10">
      <div className="text-center mb-16">
        <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-foreground mb-4">Tudo o que precisa para vender mais</h2>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">Ferramentas poderosas projetadas para transformar conversas em receitas.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
        {[
          {
            title: "Pipeline de Vendas",
            desc: "Acompanhe leads desde o primeiro contato até a venda fechada com nosso pipeline visual intuitivo.",
            icon: <TrendingUp className="h-6 w-6 text-primary" />,
            color: "bg-primary/10 text-primary",
          },
          {
            title: "Automação Inteligente",
            desc: "Automatize respostas, follow-ups e qualificação de leads com IA que aprende com suas interações.",
            icon: <Zap className="h-6 w-6 text-amber-500" />,
            color: "bg-amber-100 dark:bg-amber-900/20 text-amber-500",
          },
          {
            title: "Segmentação de Clientes",
            desc: "Organize seus clientes em segmentos para campanhas direcionadas e comunicação personalizada.",
            icon: <Users className="h-6 w-6 text-blue-500" />,
            color: "bg-blue-100 dark:bg-blue-900/20 text-blue-500",
          },
          {
            title: "Análise de Desempenho",
            desc: "Acompanhe métricas cruciais como taxa de conversão, receita média e tempo de resposta.",
            icon: <BarChart3 className="h-6 w-6 text-emerald-500" />,
            color: "bg-emerald-100 dark:bg-emerald-900/20 text-emerald-500",
          },
          {
            title: "Integração Multicanal",
            desc: "Conecte WhatsApp, email, redes sociais e mais em uma única plataforma unificada.",
            icon: <GlobeIcon className="h-6 w-6 text-purple-500" />,
            color: "bg-purple-100 dark:bg-purple-900/20 text-purple-500",
          },
          {
            title: "Segurança Empresarial",
            desc: "Criptografia ponta a ponta, conformidade LGPD e hospedagem própria para proteger seus dados.",
            icon: <Shield className="h-6 w-6 text-rose-500" />,
            color: "bg-rose-100 dark:bg-rose-900/20 text-rose-500",
          },
        ].map((feature, i) => (
          <ScrollReveal key={feature.title} variants="fade-up" delay={i * 80} className="group relative p-8 rounded-[2rem] glass-panel border border-border hover-lift cursor-pointer overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent dark:from-white/5 dark:to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            <div className="relative z-10">
              <div className={`mb-5 inline-flex p-3.5 rounded-2xl ${feature.color} shadow-sm group-hover:scale-110 transition-transform duration-300`}>
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold mb-3 text-foreground tracking-tight">{feature.title}</h3>
              <p className="text-muted-foreground text-base leading-relaxed">{feature.desc}</p>
            </div>
          </ScrollReveal>
        ))}
      </div>

      {/* Unifying CTA below features */}
      <div className="mt-16 relative rounded-[2.5rem] bg-gradient-to-br from-primary via-orange-400 to-rose-500 p-[1px] md:p-[2px]">
        <div className="relative bg-background dark:bg-card rounded-[2.4rem] p-8 md:p-12 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-transparent to-transparent" />
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-left">
            <div className="max-w-xl">
              <h3 className="text-2xl md:text-3xl font-bold text-foreground mb-3">Pronto para transformar seu atendimento?</h3>
              <p className="text-muted-foreground text-lg mb-6">Junte-se a milhares de empresas que já venderam mais com o SuperCRM via WhatsApp.</p>
              <Link href="/auth/register" className="inline-flex items-center gap-2 font-semibold text-primary">
                Começar grátis <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="hidden md:block">
              <div className="relative w-48 h-32 bg-secondary rounded-2xl overflow-hidden shadow-lg border border-border/50">
                <div className="absolute inset-0 bg-white/20" />
                <div className="absolute top-4 left-4 right-4 bottom-4 border border-white/40 rounded-xl" />
                <div className="absolute top-8 left-8 w-1 h-24 bg-white/40" />
                <div className="absolute top-8 left-10 w-32 h-1 bg-white/20 rounded-full" />
                <div className="absolute top-12 left-8 w-24 h-1 bg-white/20 rounded-full" />
                <div className="absolute bottom-8 left-8 w-40 h-1 bg-white/30 rounded-full" />
                <Bot className="absolute bottom-6 right-6 w-8 h-8 text-primary drop-shadow-lg" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
);

// ============================================================================
// ACCUMULATING INFO - informações que se juntam com o scroll
const AccumulatingSection: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = el.offsetHeight - window.innerHeight;
      const scrolled = -rect.top;
      const p = Math.max(0, Math.min(1, scrolled / total));
      setProgress(p);
      const step = Math.min(3, Math.floor(p * 4));
      setActiveStep(step);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const steps = [
    { title: "1. Contactos chegam", desc: "Leads do WhatsApp, formulários e redes sociais entram automaticamente no CRM.", data: "248 novos contactos esta semana" },
    { title: "2. IA qualifica", desc: "O assistente analisa cada lead, qualifica e atribui etiquetas automaticamente.", data: "92% qualificados automaticamente" },
    { title: "3. Pipeline organiza", desc: "Leads são distribuídos pelas etapas do pipeline com base no comportamento.", data: "48 negócios activos" },
    { title: "4. Vendas fecham", desc: "Follow-ups automáticos e métricas em tempo real garantem que nada se perde.", data: "€12.4k receita este mês" },
  ];

  return (
    <section ref={containerRef} className="relative h-[400vh]">
      <div className="sticky top-0 h-screen flex items-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
        <div className="container px-4 md:px-6 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <ScrollReveal variants="fade-up">
                <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-foreground mb-4">Informações que se juntam</h2>
                <p className="text-muted-foreground text-lg mb-8">À medida que rola, cada peça de informação se acumula e forma uma visão completa do seu negócio.</p>
              </ScrollReveal>
              <div className="space-y-4">
                {steps.map((s, i) => (
                  <div key={i} className={`transition-all duration-500 ${i <= activeStep ? "opacity-100 translate-x-0" : "opacity-30 translate-x-4"}`}>
                    <div className="flex items-start gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold shrink-0 transition-colors duration-300 ${i <= activeStep ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25" : "bg-secondary text-muted-foreground"}`}>
                        {i + 1}
                      </div>
                      <div>
                        <h3 className="font-bold text-foreground">{s.title}</h3>
                        <p className="text-sm text-muted-foreground">{s.desc}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative h-[400px]">
              {steps.map((s, i) => (
                <div
                  key={i}
                  className={`absolute transition-all duration-700 ${i <= activeStep ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-90 translate-y-8"}`}
                  style={{
                    top: `${i * 72}px`,
                    left: `${i * 16}px`,
                    zIndex: i + 1,
                  }}
                >
                  <div className="glass-panel border border-border rounded-2xl p-6 shadow-lg w-72 hover-lift">
                    <div className="text-xs text-muted-foreground mb-1 uppercase tracking-wider">Métrica acumulada</div>
                    <div className="text-2xl font-bold text-primary">{s.data}</div>
                  </div>
                </div>
              ))}
              <div className="absolute bottom-0 left-0 right-0">
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                  <div className="h-full bg-primary transition-all duration-300 ease-out" style={{ width: `${progress * 100}%` }} />
                </div>
                <div className="text-xs text-muted-foreground mt-2 text-center">{Math.round(progress * 100)}% completo</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

// ============================================================================
// STATS - números que animam no scroll
const StatsSection: React.FC = () => {
  const stats = [
    { label: "Empresas ativas", value: "2.5K+", icon: <Building className="h-5 w-5" /> },
    { label: "Mensagens processadas", value: "50M+", icon: <MessageSquare className="h-5 w-5" /> },
    { label: "Taxa de satisfação", value: "98%", icon: <Heart className="h-5 w-5" /> },
    { label: "Tempo poupado", value: "15h/semana", icon: <Clock className="h-5 w-5" /> },
  ];

  return (
    <section className="py-20 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent" />
      <div className="container px-4 md:px-6 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-5xl mx-auto">
          {stats.map((s, i) => (
            <ScrollReveal key={s.label} variants="fade-up" delay={i * 60} className="text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary shadow-sm">
                  {s.icon}
                </div>
              </div>
              <div className="text-4xl md:text-5xl font-extrabold text-foreground tracking-tight">{s.value}</div>
              <div className="text-sm text-muted-foreground mt-1">{s.label}</div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};

// ============================================================================
// DEMO INTERATIVO - Simulador de CRM
const DemoSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"chat" | "pipeline" | "analytics">("chat");
  const [msg, setMsg] = useState("");
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState<{role:"user"|"bot"; text:string}[]>([
    {role:"bot", text:"Olá! Sou o assistente do SuperCRM. Posso simular um atendimento, mostrar seu pipeline ou exibir análises em tempo real. O que quer ver?"},
  ]);

  const tabs: { id: "chat" | "pipeline" | "analytics"; label: string; icon: React.ReactNode }[] = [
    { id: "chat", label: "Chat IA", icon: <MessageSquare className="h-4 w-4" /> },
    { id: "pipeline", label: "Pipeline", icon: <LayoutGrid className="h-4 w-4" /> },
    { id: "analytics", label: "Analytics", icon: <BarChart3 className="h-4 w-4" /> },
  ];

  const sendMsg = () => {
    if (!msg.trim()) return;
    const userMsg = {role:"user" as const, text: msg};
    setMessages(prev => [...prev, userMsg]);
    setMsg("");
    setTyping(true);
    setTimeout(() => {
      const replies = [
        "Entendido! Vou configurar isso para você agora mesmo.",
        "Perfeito! Aqui está o que encontrei no seu dashboard.",
        "Ótima escolha. Posso te mostrar mais detalhes se quiser.",
      ];
      setMessages(prev => [...prev, {role:"bot", text: replies[Math.floor(Math.random()*replies.length)]}]);
      setTyping(false);
    }, 800);
  };

  const pipelineStages = [
    { name: "Novo contacto", count: 24, color: "bg-primary/10 text-primary border-primary/30" },
    { name: "Em negociação", count: 12, color: "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 border-amber-300/50" },
    { name: "Proposta enviada", count: 7, color: "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-blue-300/50" },
    { name: "Fechado", count: 5, color: "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border-emerald-300/50" },
  ];

  return (
    <section id="demo" className="py-24 relative overflow-hidden">
      <div className="absolute inset-0 bg-slate-50/30 dark:bg-slate-900/40 border-y border-border" />
      <div className="container px-4 md:px-6 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-foreground mb-4">Demo ao vivo do CRM</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">Interaja com o SuperCRM: simule um chat com IA, veja seu pipeline e acompanhe métricas em tempo real.</p>
        </div>

        <div className="max-w-6xl mx-auto grid lg:grid-cols-3 gap-6">
          {/* Left: Chat */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            <div className="rounded-[2rem] glass-panel border border-border shadow-xl overflow-hidden flex flex-col h-[600px]">
              {/* Tab header */}
              <div className="flex items-center gap-2 px-6 py-4 border-b border-border/50 bg-secondary/50 backdrop-blur-sm">
                {tabs.map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as "chat" | "pipeline" | "analytics")}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                      activeTab === tab.id
                        ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
                        : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                    }`}
                  >
                    {tab.icon} {tab.label}
                  </button>
                ))}
              </div>

              {/* Tab content */}
              <div className="flex-1 overflow-hidden relative">
                {activeTab === "chat" && (
                  <>
                    <div className="h-full flex flex-col p-4 lg:p-6">
                      <div className="flex-1 overflow-y-auto space-y-4 pb-8 pr-2">
                        {messages.map((m, i) => (
                          <div key={i} className={`flex gap-3 max-w-[85%] ${m.role === "user" ? "flex-row-reverse" : ""}`}>
                            <div className={`h-8 w-8 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${m.role === "user" ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`}>
                              {m.role === "user" ? "S" : "A"}
                            </div>
                            <div className={`px-4 py-2.5 rounded-2xl text-sm shadow-sm ${
                              m.role === "user"
                                ? "bg-primary text-primary-foreground rounded-tr-none"
                                : "bg-white dark:bg-card text-foreground rounded-tl-none border border-border/60"
                            }`}>
                              {m.text}
                            </div>
                          </div>
                        ))}
                        {typing && (
                          <div className="h-8 animate-pulse flex items-center gap-2 pl-11">
                            <span className="w-24 h-1 bg-border rounded-full" />
                            <span className="w-12 h-1 bg-border rounded-full" />
                          </div>
                        )}
                      </div>
                      <div className="p-4 border-t border-border/50 bg-secondary/50">
                        <div className="flex items-center gap-2 bg-white dark:bg-card rounded-full px-3 py-2 border border-border/60 shadow-sm">
                          <input
                            type="text"
                            value={msg}
                            onChange={e => setMsg(e.target.value)}
                            onKeyDown={e => e.key === "Enter" && sendMsg()}
                            placeholder="Digite uma mensagem..."
                            className="flex-1 bg-transparent px-2 text-sm outline-none text-foreground placeholder:text-muted-foreground"
                          />
                          <button onClick={sendMsg} className="p-1.5 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
                            <ArrowRight className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </>
                )}
                {activeTab === "pipeline" && (
                  <div className="p-6 h-full overflow-y-auto">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-lg font-bold text-foreground">Seu pipeline de vendas</h3>
                      <span className="text-xs font-medium bg-emerald-100 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 px-2 py-1 rounded-full">48 negócios</span>
                    </div>
                    <div className="grid gap-4">
                      {pipelineStages.map((stage, i) => (
                        <div key={stage.name} className="flex items-center justify-between p-4 rounded-xl border border-border/60 bg-white dark:bg-card hover:border-primary/50 transition-colors group">
                          <div>
                            <div className="text-sm font-semibold text-foreground">{stage.name}</div>
                            <div className="text-xs text-muted-foreground">{stage.count} leads</div>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className={`h-8 rounded-full border ${stage.color}`} style={{width: `${Math.min(100, (stage.count / 24) * 100)}%`}} />
                            <span className="text-xs font-semibold text-foreground">{stage.count}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {activeTab === "analytics" && (
                  <div className="p-6 h-full grid grid-cols-2 gap-6">
                    <div className="col-span-2 p-6 rounded-2xl border border-border bg-white dark:bg-card shadow-sm">
                      <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-bold text-foreground">Receita mensal</h3>
                        <span className="text-xs font-medium bg-primary/10 text-primary px-2 py-1 rounded-full">+24% vs mês passado</span>
                      </div>
                      <div className="h-48 w-full flex items-end gap-2">
                        {[35, 52, 48, 70, 62, 85, 95].map((v, i) => (
                          <div key={i} className="flex-1 bg-primary rounded-t-sm flex items-end justify-center" style={{height: `${v}%`}}>
                            <span className="text-[10px] text-primary-foreground mb-1">{v}k</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="p-6 rounded-2xl border border-border bg-white dark:bg-card shadow-sm">
                      <h3 className="text-lg font-bold text-foreground mb-4">Conversão</h3>
                      <div className="text-3xl font-bold text-primary">3.2%</div>
                      <div className="text-xs text-muted-foreground mt-2">Leads → clientes pagantes</div>
                    </div>
                    <div className="p-6 rounded-2xl border border-border bg-white dark:bg-card shadow-sm">
                      <h3 className="text-lg font-bold text-foreground mb-4">Tempo médio de resposta</h3>
                      <div className="text-3xl font-bold text-primary">2.4 min</div>
                      <div className="text-xs text-muted-foreground mt-2">Via WhatsApp Business</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right: live feed */}
          <div className="flex flex-col gap-4">
            <div className="rounded-[2rem] glass-panel border border-border p-6 shadow-lg h-[600px] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-foreground">Atividade ao vivo</h3>
                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              </div>
              <div className="space-y-3">
                {[
                  {name: "Ana Silva", action: "fechou uma venda", value: "R$ 1.200", time: "2 min", icon: <TrendingUp className="h-4 w-4 text-emerald-500" />},
                  {name: "Carlos Santos", action: "respondeu um lead", value: "", time: "5 min", icon: <MessageSquare className="h-4 w-4 text-primary" />},
                  {name: "Maria Oliveira", action: "enviou broadcast", value: "124 contactos", time: "12 min", icon: <PaperPlane className="h-4 w-4 text-blue-500" />},
                  {name: "João Lima", action: "agendou reunião", value: "R$ 850", time: "18 min", icon: <Clock className="h-4 w-4 text-amber-500" />},
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors cursor-pointer group">
                    <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                      {item.icon}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-baseline gap-2">
                        <span className="text-sm font-semibold text-foreground">{item.name}</span>
                        <span className="text-xs text-muted-foreground">{item.time} atrás</span>
                      </div>
                      <div className="text-sm text-foreground">{item.action}{item.value ? ` — ${item.value}` : ""}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <Link href="/auth/register" className="w-full">
              <Button className="w-full shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-shadow">Experimentar demo completo</Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

// ============================================================================
// PRICING - cards interativos
const PricingSection: React.FC = () => {
  const [selected, setSelected] = useState("pro");

  const plans = [
    {
      id: "free",
      name: "Grátis",
      price: "€0",
      period: "/mês",
      desc: "Para pequenas empresas começando",
      features: ["Até 100 contactos", "1 número WhatsApp", "Respostas automáticas básicas", "Suporte por email"],
      cta: "Começar grátis",
      variant: "outline" as const,
      popular: false,
    },
    {
      id: "pro",
      name: "Profissional",
      price: "€49",
      period: "/mês",
      desc: "Para empresas em crescimento",
      features: ["Contactos ilimitados", "3 números WhatsApp", "Automação com IA", "Pipeline de vendas", "Análises avançadas", "Suporte prioritário"],
      cta: "Experimentar 14 dias grátis",
      variant: "default" as const,
      popular: true,
    },
    {
      id: "enterprise",
      name: "Empresarial",
      price: "€199",
      period: "/mês",
      desc: "Para grandes organizações",
      features: ["Tudo do Profissional", "Números ilimitados", "API dedicada", "SSO & SAML", "Suporte 24/7", "Gerente de conta dedicado"],
      cta: "Falar com vendas",
      variant: "outline" as const,
      popular: false,
    },
  ];

  return (
    <section id="pricing" className="py-24 relative overflow-hidden">
      <div className="absolute inset-0 bg-slate-50/40 dark:bg-slate-900/30 border-y border-border" />
      <div className="container px-4 md:px-6 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-foreground mb-4">Planos para cada tamanho de negócio</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">Comece grátis, escale quando estiver pronto. Sem taxas ocultas.</p>
        </div>

        <div className="grid gap-8 md:grid-cols-3 max-w-5xl mx-auto">
          {plans.map(plan => (
            <div
              key={plan.id}
              role="button"
              tabIndex={0}
              onClick={() => setSelected(plan.id)}
              onKeyDown={e => e.key === "Enter" && setSelected(plan.id)}
              className={`relative p-8 rounded-[2rem] glass-panel border border-border hover-lift transition-all duration-500 cursor-pointer ${
                plan.id === selected
                  ? "border-2 border-primary shadow-2xl shadow-primary/10 scale-105 z-10"
                  : "border-border/60"
              } ${plan.popular ? "ring-2 ring-primary" : ""}`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-primary text-primary-foreground text-xs font-bold rounded-full uppercase tracking-wider">
                  Mais popular
                </div>
              )}
              <div className="text-center mb-8">
                <h3 className="text-xl font-bold text-foreground mb-2">{plan.name}</h3>
                <div className="text-4xl font-extrabold text-foreground mb-1">{plan.price}</div>
                <div className="text-sm text-muted-foreground">{plan.period}</div>
                <p className="text-sm text-muted-foreground mt-4">{plan.desc}</p>
              </div>
              <ul className="space-y-3 mb-8">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm text-foreground">
                    <Check className="h-4 w-4 text-primary flex-shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Link href="/auth/register" className="block">
                <Button variant={plan.variant} className={`w-full rounded-full ${plan.id === selected ? "shadow-lg shadow-primary/25" : ""}`}>
                  {plan.cta}
                </Button>
              </Link>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <p className="text-sm text-muted-foreground">
            Todos os planos incluem suporte via WhatsApp. Cancela quando quiser.
          </p>
        </div>
      </div>
    </section>
  );
};

// ============================================================================
// TESTIMONIALS - carrossel suave
const TestimonialsSection: React.FC = () => {
  const testimonials = [
    {
      name: "Ana Silva",
      role: "CEO, TechStart",
      content: "Aumentamos nossas vendas em 300% nos primeiros 6 meses. O SuperCRM transformou completamente nossa operação.",
      rating: 5,
    },
    {
      name: "Carlos Santos",
      role: "Diretor Comercial, RetailCo",
      content: "A automação de follow-up economiza horas todos os dias. Nossa equipe agora foca no que importa: fechar negócios.",
      rating: 5,
    },
    {
      name: "Maria Oliveira",
      role: "Fundadora, BeautyPlus",
      content: "A segmentação de clientes é incrível. Conseguimos personalizar cada campanha e nossos clientes adoram.",
      rating: 5,
    },
  ];

  return (
    <section id="testimonials" className="py-24 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/3 via-transparent to-transparent" />
      <div className="container px-4 md:px-6 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-foreground mb-4">O que dizem os nossos clientes</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">Empresas reais, resultados reais.</p>
        </div>

        <div className="grid gap-8 md:grid-cols-3 max-w-5xl mx-auto">
          {testimonials.map((t, i) => (
            <ScrollReveal key={t.name} variants="fade-up" delay={i * 80} className="p-8 rounded-[2rem] glass-panel border border-border hover-lift relative group overflow-hidden">
              <div className="absolute top-6 left-6 w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform duration-300">
                <Quote className="h-6 w-6" />
              </div>
              <p className="text-foreground text-base leading-relaxed mb-6 relative z-10">"{t.content}"</p>
              <div className="flex items-center gap-3 relative z-10">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-primary font-bold">{t.name.charAt(0)}</span>
                </div>
                <div>
                  <div className="font-semibold text-foreground text-sm">{t.name}</div>
                  <div className="text-xs text-muted-foreground">{t.role}</div>
                </div>
              </div>
              <div className="mt-4 flex text-amber-400">
                {[1,2,3,4,5].map(star => (
                  <Star key={star} className={`h-4 w-4 ${star <= t.rating ? "fill-amber-500" : "text-muted-foreground"}`} />
                ))}
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};

// ============================================================================
// CTA FINAL
const CtaSection: React.FC = () => (
  <section className="py-24 relative overflow-hidden">
    <div className="absolute inset-0 bg-gradient-to-b from-primary/10 to-transparent" />
    <div className="container px-4 md:px-6 relative z-10">
      <div className="relative rounded-[3rem] bg-gradient-to-br from-primary via-orange-400 to-rose-500 p-[1px]">
        <div className="relative bg-background dark:bg-card rounded-[2.9rem] p-8 md:p-16 overflow-hidden">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground">Leve seu atendimento para o próximo nível</h2>
              <p className="text-muted-foreground text-lg">Experimente o SuperCRM gratuitamente por 14 dias. Sem cartão de crédito, sem compromisso.</p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/auth/register">
                  <Button size="lg" className="w-full sm:w-auto shadow-2xl shadow-primary/30 hover:shadow-primary/40 group">
                    Começar grátis <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                  </Button>
                </Link>
                <Link href="#demo" className="w-full sm:w-auto">
                  <Button size="lg" variant="glass" className="w-full sm:w-auto">
                    Ver demo ao vivo
                  </Button>
                </Link>
              </div>
            </div>
            <div className="hidden lg:block relative">
              <div className="w-full h-[300px] bg-secondary rounded-2xl overflow-hidden shadow-xl border border-border/50 relative">
                <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 via-transparent to-transparent" />
                <div className="absolute top-6 left-6 right-6 bottom-6 border border-white/40 rounded-xl" />
                <div className="absolute top-8 left-8 w-1 h-20 bg-white/30" />
                <div className="absolute top-8 left-10 w-40 h-1 bg-white/20 rounded-full" />
                <div className="absolute top-14 left-8 w-32 h-1 bg-white/20 rounded-full" />
                <div className="absolute bottom-8 left-8 w-44 h-1 bg-white/30 rounded-full" />
                <Bot className="absolute bottom-8 right-8 w-10 h-10 text-primary drop-shadow-lg" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
);

// ============================================================================
// MAIN PAGE
export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col overflow-hidden selection:bg-primary/30 selection:text-primary-foreground">
      <HeroNavbar />
      <main className="flex-1 relative">
        <HeroSection />
        <HowItWorksSection />
        <AccumulatingSection />
        <StatsSection />
        <FeaturesSection />
        <DemoSection />
        <TestimonialsSection />
        <PricingSection />
        <CtaSection />
      </main>
      <footer className="border-t border-border/50 bg-background/50 backdrop-blur-xl py-12 relative z-10">
        <div className="container px-4 md:px-6 max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-primary/10">
                <Bot className="h-6 w-6 text-primary" />
              </div>
              <span className="text-xl font-bold text-foreground">SuperCRM</span>
            </div>
            <div className="flex gap-8 text-sm font-medium">
              <Link href="/privacy" className="text-muted-foreground hover:text-foreground transition-colors">Privacidade</Link>
              <Link href="/terms" className="text-muted-foreground hover:text-foreground transition-colors">Termos</Link>
            </div>
            <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} SuperCRM. Publicado sob MIT.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ============================================================================
// Helpers / icons not imported
function Building({className}:{className:string}){return (<svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 13V6l8-4 8 4v7M10 17h4M14 17h4M10 21h4M14 21h4M2 17h4M2 21h4M8 17h4M8 21h4M12 13V7M12 17V11M12 21V15"/></svg>);}
function Paperclip({className}:{className:string}){return (<svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9.53 2.47a1 1 0 0 1 1.4 0l6.49 6.49a1 1 0 1 1-1.41 1.41l-1.29-1.29a2 2 0 0 0-2.82 0L4 16.07a2 2 0 0 0 0 2.83l6.49 6.49a1 1 0 1 1-1.41 1.41L4 21.53a1 1 0 0 1 0-1.41l6.49-6.49a2 2 0 0 0 2.83 0l1.29 1.29a1 1 0 0 1 0 1.41L19 18.47a1 1 0 0 1 1.41 0l6.49-6.49a1 1 0 0 1 0-1.41 1 1 0 0 1 1.41 0l1.12 1.12a1 1 0 0 1 0 1.41L20.47 22a1 1 0 0 1-1.41 0L10.94 13.47a2 2 0 0 0-2.82 0L2.47 18.96a1 1 0 0 1 0-1.41l6.49-6.49a1 1 0 0 1 1.41 0z"/></svg>);}
function PaperPlane({className}:{className:string}){return (<svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="21 6 9 18 5 12 19 12"/><path d="M19 12L5 12L9 18L21 6"/></svg>);}
