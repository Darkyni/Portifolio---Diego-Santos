"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, BadgeCheck, Check, ChevronDown, Home, Instagram, MapPin, MessageCircle, Share2, ShieldCheck, UserRound, X, ZoomIn, ZoomOut } from "lucide-react";
import { site, whatsappLink } from "@/data/site";

type SiteMedia = { id: string; title: string; section: string; public_url: string };
type Tab = "imovel" | "condicoes" | "sobre";

const messages = {
  geral: "Olá, Diego! Acessei seu cartão digital e gostaria de conversar.",
  simulacao: "Olá, Diego! Gostaria de fazer uma simulação de financiamento.",
  subsidio: "Olá, Diego! Gostaria de entender se posso ter direito a subsídio."
};

function WhatsApp({ message, children, className = "" }: { message: string; children: React.ReactNode; className?: string }) {
  const href = whatsappLink(message);
  return href ? <a className={className} href={href} target="_blank" rel="noreferrer">{children}</a> : <span className={className + " is-disabled"}>Configure seu WhatsApp</span>;
}

export default function HomePage() {
  const [media, setMedia] = useState<SiteMedia[]>([]);
  const [tab, setTab] = useState<Tab>("imovel");
  const [expanded, setExpanded] = useState<string | null>("galeria");
  const [gallery, setGallery] = useState<number | null>(null);
  const [galleryZoom, setGalleryZoom] = useState(1);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch("/api/media", { cache: "no-store" })
      .then((r) => r.ok ? r.json() : { media: [] })
      .then((d) => setMedia(d.media || []))
      .catch(() => setMedia([]));
  }, []);

  const imageFor = (section: string) => media.find((item) => item.section === section)?.public_url;
  const portrait = imageFor("portrait") || imageFor("hero");
  const cover = imageFor("property_cover");
  const galleryImages = media.filter((item) => item.section === "property_gallery");
  const toggle = (key: string) => setExpanded((current) => current === key ? null : key);
  const closeGallery = () => { setGallery(null); setGalleryZoom(1); };
  const showGalleryImage = (index: number) => {
    if (!galleryImages.length) return;
    setGallery((index + galleryImages.length) % galleryImages.length);
    setGalleryZoom(1);
  };
  const zoomGallery = () => setGalleryZoom((current) => current >= 3 ? 1 : Math.min(3, current + 1));

  useEffect(() => {
    if (gallery === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeGallery();
      if (event.key === "ArrowRight") showGalleryImage(gallery + 1);
      if (event.key === "ArrowLeft") showGalleryImage(gallery - 1);
      if (event.key === "+" || event.key === "=") zoomGallery();
      if (event.key === "-") setGalleryZoom((current) => Math.max(1, current - 1));
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [gallery, galleryImages.length]);

  async function share() {
    const data = { title: "Diego Santos | Cartão digital", text: "Conheça o imóvel e fale comigo.", url: window.location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2200);
      }
    } catch {
      try {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2200);
      } catch { /* compartilhamento indisponível */ }
    }
  }

  return (
    <main className="app-card-page">
      <div className="app-shell">
        <header className="app-profile">
          <div className="app-profile-glow" />
          <div className="app-topline">
            <span className="app-brand"><span className="app-brand-mark">DS</span> CARTÃO DIGITAL</span>
            <button className="app-share" onClick={share} aria-label="Compartilhar cartão"><Share2 size={17} /></button>
          </div>
          <div className="app-profile-main app-profile-hero">
            {portrait ? <img className="app-profile-banner" src={portrait} alt="Foto profissional de Diego Santos" /> : <div className="app-profile-banner app-profile-banner-fallback">DS</div>}
            <div className="app-profile-copy">
              <span className="app-overline">CORRETOR DE IMÓVEIS</span>
              <h1>{site.name}</h1>
              <p>{site.role} <span>·</span> CRECI {site.creci}</p>
              <div className="app-location"><MapPin size={13} /> {site.region}</div>
            </div>
          </div>
          <div className="app-profile-actions">
            <WhatsApp message={messages.geral} className="app-primary-action"><MessageCircle size={17} /> WhatsApp</WhatsApp>
            {site.instagram ? <a className="app-secondary-action" href={site.instagram} target="_blank" rel="noreferrer"><Instagram size={17} /> Instagram</a> : <span className="app-secondary-action is-disabled"><Instagram size={17} /> Instagram</span>}
          </div>
        </header>

        <section className="app-property-preview" id="imovel">
          <div className="app-section-kicker"><span>EM DESTAQUE</span><span className="app-live-pill">DISPONÍVEL PARA CONSULTA</span></div>
          <div className="app-property-image">
            {cover ? <img src={cover} alt="Foto real do empreendimento" /> : <div className="app-property-placeholder"><Home size={34} /><span>FOTO DO EMPREENDIMENTO</span><small>Adicione a imagem pelo painel administrativo</small></div>}
            <span className="app-property-badge">{site.property.program}</span>
          </div>
          <div className="app-property-heading">
            <div><span className="app-muted-label">{site.property.location}</span><h2>{site.property.title}</h2></div>
          </div>
          <div className="app-mini-features">
            <span><Home size={14} /> 2 quartos</span>
            <span><ShieldCheck size={14} /> Garagem</span>
            <span><MapPin size={14} /> Boa localização</span>
          </div>
        </section>

        <section className="app-program-highlight" aria-label="Financiamento e benefícios habitacionais">
          <div className="app-program-heading">
            <span>CONDIÇÕES ESPECIAIS DE AQUISIÇÃO</span>
            <h2>Financiamento habitacional pelo <strong>Minha Casa, Minha Vida</strong></h2>
            <p>Possibilidade de obter subsídios por meio de programas habitacionais federal e estadual.</p>
          </div>
          <div className="app-program-cards">
            <article className="app-program-card app-program-federal">
              <span className="app-program-eyebrow">SUBSÍDIO FEDERAL</span>
              <strong>Minha Casa,<br />Minha Vida</strong>
              <span className="app-program-amount">Até R$ 55 mil</span>
              <span className="app-program-description">Em subsídio habitacional, conforme renda familiar, enquadramento e regras do programa.</span>
            </article>
            <article className="app-program-card app-program-state">
              <span className="app-program-eyebrow">BENEFÍCIO ESTADUAL</span>
              <strong>Morar Bem<br />Pernambuco</strong>
              <span className="app-program-amount">Até R$ 20 mil</span>
              <span className="app-program-description">Benefício estadual que pode complementar as condições para aquisição do imóvel.</span>
            </article>
          </div>
          <p className="app-program-note">Os valores divulgados são limites de referência, não garantias de concessão. A aprovação e o valor efetivo dependem dos critérios de cada programa, da análise de crédito e da disponibilidade de recursos.</p>
          <WhatsApp message={messages.simulacao} className="app-program-cta">CONSULTE AS CONDIÇÕES E SEU ENQUADRAMENTO <ArrowRight size={16} /></WhatsApp>
        </section>

        <nav className="app-tabs" aria-label="Informações do cartão">
          <button className={tab === "imovel" ? "active" : ""} onClick={() => setTab("imovel")}><Home size={16} /> Imóvel</button>
          <button className={tab === "condicoes" ? "active" : ""} onClick={() => setTab("condicoes")}><BadgeCheck size={16} /> Condições</button>
          <button className={tab === "sobre" ? "active" : ""} onClick={() => setTab("sobre")}><UserRound size={16} /> Corretor</button>
        </nav>

        <section className="app-tab-content">
          {tab === "imovel" && <>
            <div className="app-content-heading"><div><span className="app-muted-label">CONHEÇA O EMPREENDIMENTO</span><h3>Detalhes do imóvel</h3></div><span className="app-count">01 / 03</span></div>
            <p className="app-description">{site.property.description}</p>
            <button className={"app-accordion " + (expanded === "detalhes" ? "open" : "")} onClick={() => toggle("detalhes")} aria-expanded={expanded === "detalhes"}><span><Home size={17} /> O que o imóvel oferece</span><ChevronDown size={18} /></button>
            {expanded === "detalhes" && <div className="app-accordion-body"><div className="app-feature-list">{site.property.features.map((feature) => <span key={feature}><Check size={15} /> {feature}</span>)}</div><p><MapPin size={15} /> {site.property.distance}</p></div>}
            <button className={"app-accordion " + (expanded === "galeria" ? "open" : "")} onClick={() => toggle("galeria")} aria-expanded={expanded === "galeria"}><span><Share2 size={17} /> Fotos do empreendimento ({galleryImages.length})</span><ChevronDown size={18} /></button>
            {expanded === "galeria" && <div className="app-accordion-body"><div className="app-gallery">{galleryImages.length ? galleryImages.map((item, i) => <button key={item.id} onClick={() => setGallery(i)}><img src={item.public_url} alt={item.title} /><span>{item.title}</span></button>) : <p>As fotos do imóvel aparecerão aqui assim que forem publicadas no painel administrativo.</p>}</div></div>}
          </>}
          {tab === "condicoes" && <>
            <div className="app-content-heading"><div><span className="app-muted-label">FINANCIAMENTO E POSSIBILIDADES</span><h3>Condições para conquistar</h3></div><span className="app-count">02 / 03</span></div>
            <div className="app-installment"><span>PARCELAS INDICATIVAS A PARTIR DE</span><strong>{site.property.installment}</strong><small>Valor sujeito à análise de crédito e condições vigentes.</small></div>
            <button className={"app-accordion " + (expanded === "financiamento" ? "open" : "")} onClick={() => toggle("financiamento")} aria-expanded={expanded === "financiamento"}><span><BadgeCheck size={17} /> Financiamento e subsídios</span><ChevronDown size={18} /></button>
            {expanded === "financiamento" && <div className="app-accordion-body">
              <p className="app-benefits-intro">Você pode ter acesso a condições especiais para facilitar a conquista da casa própria:</p>
              <div className="app-benefits-grid">
                <div className="app-benefit-card app-benefit-entry"><span className="app-benefit-icon"><Home size={17} /></span><div><small>ENTRADA</small><strong>Até zero entrada</strong><p>Possibilidade de financiar sem valor de entrada, conforme a análise e as condições aprovadas.</p></div></div>
                <div className="app-benefit-card"><span className="app-benefit-icon"><BadgeCheck size={17} /></span><div><small>PROGRAMA FEDERAL</small><strong>Minha Casa, Minha Vida</strong><b>Subsídio de até R$ 55 mil</b><p>Benefício conforme faixa de renda, regras do programa e enquadramento familiar.</p></div></div>
                <div className="app-benefit-card"><span className="app-benefit-icon"><ShieldCheck size={17} /></span><div><small>PROGRAMA ESTADUAL</small><strong>Morar Bem Pernambuco</strong><b>Subsídio de R$ 20 mil</b><p>Incentivo estadual sujeito aos critérios de participação e disponibilidade.</p></div></div>
              </div>
              <p className="app-benefits-disclaimer">Os valores são limites e possibilidades divulgados para os programas, não representam aprovação automática nem garantia de recebimento. A elegibilidade, a possibilidade de acumular benefícios, o valor final da entrada e as condições do financiamento dependem de análise da Caixa, renda familiar, regras vigentes e disponibilidade no momento da contratação.</p>
              <WhatsApp message={messages.simulacao} className="app-inline-link">Quero fazer uma simulação <ArrowRight size={15} /></WhatsApp>
            </div>}
            <button className={"app-accordion " + (expanded === "observacoes" ? "open" : "")} onClick={() => toggle("observacoes")} aria-expanded={expanded === "observacoes"}><span><ShieldCheck size={17} /> Informações importantes</span><ChevronDown size={18} /></button>
            {expanded === "observacoes" && <div className="app-accordion-body"><p>{site.property.conditions}</p></div>}
            <div className="app-quick-questions"><WhatsApp message={messages.subsidio} className="app-outline-action">Consultar subsídio</WhatsApp><WhatsApp message={messages.simulacao} className="app-outline-action">Simular financiamento</WhatsApp></div>
          </>}
          {tab === "sobre" && <>
            <div className="app-content-heading"><div><span className="app-muted-label">ATENDIMENTO IMOBILIÁRIO</span><h3>Quem vai acompanhar você</h3></div><span className="app-count">03 / 03</span></div>
            <div className="app-about-card">
              {imageFor("about") ? <img src={imageFor("about")} alt={site.name} /> : portrait ? <img src={portrait} alt={site.name} /> : <div className="app-about-monogram">DS</div>}
              <div><strong>{site.name}</strong><span>{site.role}</span><small>CRECI {site.creci}</small></div>
            </div>
            <p className="app-description">Atuo em {site.region}, ajudando pessoas e famílias a encontrarem caminhos seguros para conquistar seu próprio lar. Meu compromisso é oferecer atendimento transparente e acompanhar você em cada etapa.</p>
            <div className="app-agency"><ShieldCheck size={18} /><span><strong>{site.agency}</strong><small>CRECI {site.agencyCreci}</small></span></div>
            <WhatsApp message={messages.geral} className="app-primary-action app-wide-action"><MessageCircle size={17} /> Conversar com Diego</WhatsApp>
          </>}

        </section>

        <footer className="app-footer"><span>DS · {site.name}</span><span>Informações sujeitas à confirmação.</span></footer>
      </div>

      <div className="app-bottom-bar"><WhatsApp message={messages.simulacao} className="app-bottom-button"><MessageCircle size={18} /> Consultar condições <ArrowRight size={17} /></WhatsApp></div>

      {gallery !== null && galleryImages[gallery] && <div className="app-gallery-modal" role="dialog" aria-modal="true" aria-label="Galeria de fotos do imóvel" onClick={(event) => { if (event.target === event.currentTarget) closeGallery(); }}>
        <div className="app-gallery-toolbar">
          <span>{gallery + 1} / {galleryImages.length}</span>
          <button type="button" onClick={() => setGalleryZoom((current) => Math.max(1, current - 1))} aria-label="Diminuir zoom" disabled={galleryZoom <= 1}><ZoomOut size={19} /></button>
          <button type="button" onClick={zoomGallery} aria-label={galleryZoom >= 3 ? "Redefinir zoom" : "Aumentar zoom"}><ZoomIn size={19} /><small>{galleryZoom}×</small></button>
          <button type="button" onClick={closeGallery} aria-label="Fechar galeria"><X size={21} /></button>
        </div>
        {galleryImages.length > 1 && <button type="button" className="app-gallery-nav app-gallery-prev" onClick={() => showGalleryImage(gallery - 1)} aria-label="Foto anterior"><ArrowLeft size={22} /></button>}
        <div className="app-gallery-stage"><img src={galleryImages[gallery].public_url} alt={galleryImages[gallery].title} style={{ transform: `scale(${galleryZoom})` }} /></div>
        {galleryImages.length > 1 && <button type="button" className="app-gallery-nav app-gallery-next" onClick={() => showGalleryImage(gallery + 1)} aria-label="Próxima foto"><ArrowRight size={22} /></button>}
        <div className="app-gallery-caption">{galleryImages[gallery].title}</div>
      </div>}
    </main>
  );
}
