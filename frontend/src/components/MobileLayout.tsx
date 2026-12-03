import { ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Home, Heart, Stethoscope, Menu, Building2, UserRound, Pill,
  ClipboardList, CheckCircle, LogOut, ChevronLeft, Users, UserCheck, Package, Truck, Activity, type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { clearAuthSession } from "@/lib/authSession";
import logo from "@/assets/equimanejo-mark.png";

export const FerraduraIcon = ({ className, ...props }: React.ComponentProps<"span">) => (
  <span className={cn("inline-block bg-currentColor", className)} style={{
    maskImage: `url(/ferradura.svg)`, maskSize: "contain", maskRepeat: "no-repeat", maskPosition: "center",
    WebkitMaskImage: `url(/ferradura.svg)`, WebkitMaskSize: "contain", WebkitMaskRepeat: "no-repeat",
    WebkitMaskPosition: "center", backgroundColor: "currentColor",
  }} {...props} />
);

export const GestacaoIcon = ({ className, ...props }: React.ComponentProps<"span">) => (
  <span className={cn("inline-block bg-currentColor scale-[1.5]", className)} style={{
    maskImage: `url(/gestacao.svg)`, maskSize: "contain", maskRepeat: "no-repeat", maskPosition: "center",
    WebkitMaskImage: `url(/gestacao.svg)`, WebkitMaskSize: "contain", WebkitMaskRepeat: "no-repeat",
    WebkitMaskPosition: "center", backgroundColor: "currentColor",
  }} {...props} />
);

type DesktopLink = { path: string; label: string; icon: LucideIcon | typeof FerraduraIcon | typeof GestacaoIcon };
const sections: { title: string; links: DesktopLink[] }[] = [
  { title: "VISÃO GERAL", links: [{ path: "/home", label: "Início", icon: Home }] },
  { title: "GESTÃO", links: [
    { path: "/animais", label: "Animais", icon: FerraduraIcon },
    { path: "/propriedades", label: "Propriedades", icon: Building2 },
    { path: "/proprietarios", label: "Proprietários", icon: Users },
    { path: "/cuidadores", label: "Cuidadores", icon: UserCheck },
    { path: "/perfil", label: "Meu perfil", icon: UserRound },
  ] },
  { title: "ESTOQUE", links: [
    { path: "/insumos", label: "Insumos", icon: Package },
    { path: "/fornecedores", label: "Fornecedores", icon: Truck },
  ] },
  { title: "REPRODUÇÃO", links: [
    { path: "/reproducao", label: "Visão geral", icon: Heart },
    { path: "/reproducao/painel", label: "Painel reprodutivo", icon: Activity },
    { path: "/reproducao/exames", label: "Exames reprodutivos", icon: ClipboardList },
    { path: "/reproducao/coberturas", label: "Coberturas", icon: Heart },
    { path: "/reproducao/gestacoes", label: "Gestações", icon: GestacaoIcon },
    { path: "/reproducao/checkups", label: "Check-ups", icon: CheckCircle },
    { path: "/reproducao/partos", label: "Partos", icon: Stethoscope },
  ] },
  { title: "CLÍNICO", links: [
    { path: "/clinico", label: "Visão geral", icon: Stethoscope },
    { path: "/clinico/prontuario", label: "Prontuário", icon: ClipboardList },
    { path: "/clinico/medicacoes", label: "Medicações", icon: Pill },
  ] },
];

const tabs = [
  { path: "/animais", label: "Animais", icon: FerraduraIcon },
  { path: "/reproducao", label: "Reprodução", icon: Heart },
  { path: "/home", label: "Início", icon: Home },
  { path: "/clinico", label: "Clínico", icon: Stethoscope },
  { path: "/menu", label: "Menu", icon: Menu },
];

interface MobileLayoutProps {
  children: ReactNode;
  title?: string;
  showBack?: boolean;
  hideNav?: boolean;
  headerRight?: ReactNode;
}

export function MobileLayout({ children, title, showBack, hideNav, headerRight }: MobileLayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const activeIndex = tabs.findIndex(tab => location.pathname.startsWith(tab.path));
  const safeActiveIndex = activeIndex >= 0 ? activeIndex : 2;
  const maskPositionX = `${(safeActiveIndex * 20) + 10}%`;
  const pageTitle = title || (location.pathname === "/home" ? "Visão geral" : "EquiManejo");
  const exactOnly = ["/home", "/reproducao", "/clinico"];
  const isActive = (path: string) => exactOnly.includes(path)
    ? location.pathname === path
    : location.pathname === path || location.pathname.startsWith(`${path}/`);

  const logout = () => {
    clearAuthSession();
    navigate("/");
  };

  return (
    <div className="app-shell flex flex-col min-h-screen w-full max-w-md mx-auto bg-background overflow-x-hidden">
      <aside className="desktop-sidebar" aria-label="Navegação principal">
        <button className="desktop-brand" onClick={() => navigate("/home")} aria-label="EquiManejo início">
          <img src={logo} alt="" />
          <span><strong>EquiManejo</strong><small>Gestão equina</small></span>
        </button>
        <nav className="desktop-nav">
          {sections.map(section => <section key={section.title} className="desktop-nav-section">
            <p>{section.title}</p>
            {section.links.map(link => {
              const Icon = link.icon;
              return <button key={link.path} onClick={() => navigate(link.path)}
                className={cn("desktop-nav-link", isActive(link.path) && "is-active")} aria-current={isActive(link.path) ? "page" : undefined}>
                <Icon className="h-[18px] w-[18px]" /><span>{link.label}</span>
              </button>;
            })}
          </section>)}
        </nav>
        <button className="desktop-logout" onClick={logout}><LogOut className="h-[18px] w-[18px]" /><span>Sair</span></button>
      </aside>

      <div className="app-workspace">
        {title && <header className="mobile-header sticky top-0 z-30 flex items-center gap-3 px-4 h-14 bg-card border-b border-border backdrop-blur-sm">
          {showBack && <button onClick={() => navigate(-1)} aria-label="Voltar" className="text-muted-foreground hover:text-foreground transition-colors"><ChevronLeft className="h-6 w-6" /></button>}
          <h1 className="text-lg font-semibold text-foreground flex-1 truncate">{title}</h1>{headerRight}
        </header>}
        <header className="desktop-topbar">
          <div className="desktop-heading">
            {showBack && <button onClick={() => navigate(-1)} aria-label="Voltar" className="desktop-back"><ChevronLeft className="h-5 w-5" /></button>}
            <div><p className="desktop-eyebrow">EQUIMANEJO</p><h1>{pageTitle}</h1></div>
          </div>
          <div className="desktop-header-actions">{headerRight}<button className="desktop-profile" onClick={() => navigate("/perfil")} aria-label="Meu perfil"><UserRound className="h-5 w-5" /></button></div>
        </header>
        <main className={cn("app-main flex-1 overflow-y-auto overflow-x-hidden max-w-full", !hideNav && "pb-20")}>
          <div className="app-page-content">{children}</div>
        </main>
      </div>

      {!hideNav && <nav className="mobile-tabbar fixed bottom-0 left-0 w-full z-40" style={{ filter: "drop-shadow(0px -4px 10px rgba(0,0,0,0.05))" }}>
        <div className="relative h-[68px] w-full max-w-md mx-auto">
          <div className="absolute inset-0 bg-card border-t border-border rounded-t-[24px]" style={{
            maskImage: `radial-gradient(circle at ${maskPositionX} 0px, transparent 38px, black 39px)`, maskComposite: "exclude",
            WebkitMaskImage: `radial-gradient(circle at ${maskPositionX} 0px, transparent 38px, black 39px)`,
            WebkitMaskComposite: "destination-out", transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
          }} />
          <div className="flex justify-between items-center h-full w-full relative z-10">
            {tabs.map((tab, idx) => {
              const selected = activeIndex === idx;
              const Icon = tab.icon;
              return <button key={tab.path} onClick={() => navigate(tab.path)} aria-label={tab.label} aria-current={selected ? "page" : undefined} className="relative flex-1 flex flex-col items-center justify-end h-full outline-none pb-2">
                <div className="absolute top-0 left-0 w-full h-[68px] flex items-center justify-center pointer-events-none"><motion.div animate={selected ? { y: -30 } : { y: -4 }} transition={{ type: "spring", stiffness: 300, damping: 20 }}>
                  <div className={cn("flex items-center justify-center transition-all duration-300", selected ? "w-16 h-16 rounded-full shadow-lg border-4 border-background bg-primary text-primary-foreground" : "w-10 h-10 bg-transparent text-muted-foreground")}><Icon className={cn("transition-colors pointer-events-auto", selected ? "h-7 w-7" : "h-6 w-6")} /></div>
                </motion.div></div>
                <span translate="no" className={cn("text-[10px] font-medium transition-all duration-300", selected ? "opacity-0 translate-y-2" : "opacity-100 translate-y-0 text-muted-foreground")}>{tab.label}</span>
              </button>;
            })}
          </div>
        </div>
      </nav>}
    </div>
  );
}
