"use client";

import { useEffect, useState } from "react";
import { ArrowRight, BadgeCheck, Check, ChevronDown, ChevronLeft, ChevronRight, Home, MapPin, MessageCircle, Share2, ShieldCheck, UserRound, X } from "lucide-react";
import { site, whatsappLink } from "@/data/site";

type SiteMedia = { id: string; title: string; section: string; public_url: string };
type Tab = "imovel" | "condicoes" | "sobre" | "tour";

const messages = {
  geral: "Olá, Diego! Acessei seu cartão digital e gostaria de conversar.",
  visita: "Olá, Diego! Gostaria de agendar uma visita ao empreendimento em Surubim.",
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
  const [tourMuted, setTourMuted] = useState(true);
  const [gallery, setGallery] = useState<number | null>(null);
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
  const tourVideo = media.find((item) => item.section === "tour_video");
  const tourRooms = media.filter((item) => item.section === "tour_room");
  const toggle = (key: string) => setExpanded((current) => current === key ? null : key);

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
            <WhatsApp message={messages.geral} className="app-primary-action"><MessageCircle size={17} /> Falar comigo</WhatsApp>
            <button className="app-secondary-action" onClick={share}><Share2 size={16} /> {copied ? "Link copiado" : "Compartilhar"}</button>
          </div>
        </header>

        <section className="app-property-preview" id="imovel">
          <div className="app-section-kicker"><span>EM DESTAQUE</span><span className="app-live-pill">DISPONÍVEL PARA CONSULTA</span></div>
          <div className="app-property-image">
            {cover ? <img src={cover} alt="Foto real do empreendimento" /> : <div className="app-property-placeholder"><Home size={34} /><span>FOTO DO EMPREENDIMENTO</span><small>Adicione a imagem pelo painel administrativo</small></div>}
            <span className="app-property-badge">{site.property.program}</span>
          </div>
          <div className="app-property-heading">
            <div><span className="app-muted-label">SURUBIM · PERNAMBUCO</span><h2>{site.property.title}</h2></div>
          </div>
          <div className="app-mini-features">
            <span><Home size={14} /> 2 quartos</span>
            <span><ShieldCheck size={14} /> Garagem</span>
            <span><MapPin size={14} /> Boa localização</span>
          </div>
        </section>

        <nav className="app-tabs" aria-label="Informações do cartão">
          <button className={tab === "imovel" ? "active" : ""} onClick={() => setTab("imovel")}><Home size={16} /> Imóvel</button>
          <button className={tab === "condicoes" ? "active" : ""} onClick={() => setTab("condicoes")}><BadgeCheck size={16} /> Condições</button>
          <button className={tab === "sobre" ? "active" : ""} onClick={() => setTab("sobre")}><UserRound size={16} /> Corretor</button>
          <button className={tab === "tour" ? "active" : ""} onClick={() => setTab("tour")}><Home size={16} /> Tour</button>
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
          {tab === "tour" && <>
            <div className="app-content-heading"><div><span className="app-muted-label">VISITA VIRTUAL GUIADA</span><h3>Explore cada ambiente</h3></div><span className="app-count">04 / 04</span></div>
            <p className="app-description">Conheça o imóvel por vídeos e fotos reais feitos no local. Assista à visita guiada e explore os ambientes com calma.</p>
            {tourVideo ? <div className="app-tour-video-wrap">
              <div className="app-tour-sound-row"><span>{tourMuted ? "Vídeo inicia sem som" : "Som ativado"}</span><button type="button" onClick={() => setTourMuted(value => !value)} aria-pressed={!tourMuted}>{tourMuted ? "Ativar som" : "Desativar som"}</button></div>
              <video className="app-tour-video" controls playsInline preload="metadata" muted={tourMuted} onVolumeChange={(event) => setTourMuted(event.currentTarget.muted)} poster={cover || undefined}>
                <source src={tourVideo.public_url} />
                Seu navegador não conseguiu reproduzir este vídeo.
              </video>
              <div className="app-tour-video-caption"><strong>{tourVideo.title}</strong><span>Vídeo de visita guiada</span></div>
            </div> : <div className="app-tour-empty"><div className="app-tour-empty-icon"><Home size={25}/></div><strong>Visita guiada em preparação</strong><span>Em breve você poderá assistir a um vídeo mostrando os ambientes deste imóvel.</span></div>}
            <div className="app-tour-rooms-heading"><strong>Conheça os cômodos</strong><span>{tourRooms.length} ambiente(s)</span></div>
            {tourRooms.length ? <div className="app-tour-rooms">{tourRooms.map((item, i) => <button key={item.id} onClick={() => setGallery(galleryImages.length + i)}><img src={item.public_url} alt={item.title}/><span>{item.title}</span></button>)}</div> : <p className="app-tour-hint">As fotos de cada ambiente aparecerão aqui quando forem adicionadas pelo painel.</p>}
            <div className="app-tour-note"><ShieldCheck size={16}/><span>Imagens ilustram o imóvel anunciado e podem não representar todos os detalhes de acabamento. Confirme as condições na visita presencial.</span></div>
            <WhatsApp message={messages.visita} className="app-primary-action app-wide-action"><MessageCircle size={17}/> Quero conhecer pessoalmente</WhatsApp>
          </>}
        </section>

        <footer className="app-footer"><span>DS · {site.name}</span><span>Informações sujeitas à confirmação.</span></footer>
      </div>

      <div className="app-bottom-bar"><WhatsApp message={messages.visita} className="app-bottom-button"><MessageCircle size={18} /> Agendar visita <ArrowRight size={17} /></WhatsApp></div>

      {gallery !== null && [...galleryImages, ...tourRooms][gallery] && <div className="app-gallery-modal" role="dialog" aria-modal="true" aria-label="Foto do imóvel"><button className="app-gallery-close" onClick={() => setGallery(null)} aria-label="Fechar"><X /></button><button onClick={() => setGallery((gallery + galleryImages.length + tourRooms.length - 1) % (galleryImages.length + tourRooms.length))} aria-label="Foto anterior"><ChevronLeft /></button><img src={[...galleryImages, ...tourRooms][gallery].public_url} alt={[...galleryImages, ...tourRooms][gallery].title} /><button onClick={() => setGallery((gallery + 1) % (galleryImages.length + tourRooms.length))} aria-label="Próxima foto"><ChevronRight /></button></div>}
    </main>
  );
}
