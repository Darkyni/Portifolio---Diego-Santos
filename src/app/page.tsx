"use client";

import { useEffect, useState } from "react";
import { ArrowDown, ArrowRight, BadgeCheck, Check, ChevronLeft, ChevronRight, Instagram, MapPin, Menu, MessageCircle, Share2, ShieldCheck, X } from "lucide-react";
import { site, whatsappLink } from "@/data/site";
type SiteMedia = { id: string; title: string; section: string; public_url: string };

const wa = (message: string) => whatsappLink(message);
const actions = [
  ["Quero conhecer o imóvel", "Olá, Diego! Vi seu cartão digital e gostaria de conhecer melhor o imóvel em Surubim."],
  ["Simular meu financiamento", "Olá, Diego! Gostaria de fazer uma simulação de financiamento para esse imóvel."],
  ["Consultar subsídio", "Olá, Diego! Gostaria de saber se posso ter direito a subsídio e quais são os critérios."],
  ["Agendar uma visita", "Olá, Diego! Gostaria de agendar uma visita ao empreendimento."]
] as const;

function ContactLink({ message, children, className = "" }: { message: string; children: React.ReactNode; className?: string }) {
  const href = wa(message);
  return href ? <a className={className} href={href} target="_blank" rel="noreferrer">{children}</a> : <span className={className + " is-disabled"} title="Adicione seu WhatsApp em src/data/site.ts">{children}</span>;
}

export default function Home() {
  const [menu, setMenu] = useState(false);
  const [gallery, setGallery] = useState<number | null>(null);
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);
  const [media, setMedia] = useState<SiteMedia[]>([]);
  useEffect(() => { fetch("/api/media", { cache: "no-store" }).then(r => r.ok ? r.json() : { media: [] }).then(d => setMedia(d.media || [])).catch(() => setMedia([])); }, []);
  const imageFor = (section: string) => media.find(item => item.section === section)?.public_url;
  const portraitImage = imageFor("portrait") || imageFor("hero");
  const galleryImages = media.filter(item => item.section === "property_gallery");

  async function share() {
    const data = { title: "Diego Santos | Corretor de Imóveis", text: "Conheça meu trabalho e o empreendimento em Surubim.", url: window.location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(window.location.href); setCopied(true); setTimeout(() => setCopied(false), 2200); }
    } catch { setNotice("Não foi possível compartilhar agora. Copie o endereço do navegador."); }
  }

  const nav = <><a href="#empreendimento" onClick={() => setMenu(false)}>Empreendimento</a><a href="#sobre" onClick={() => setMenu(false)}>Sobre mim</a><a href="#contato" onClick={() => setMenu(false)}>Contato</a></>;
  return <main>
    <header className="topbar"><a className="wordmark" href="#inicio"><span className="mark">{imageFor("logo") ? <img src={imageFor("logo")} alt="Logotipo"/> : "DS"}</span><span>DIEGO SANTOS<small>CONSULTORIA IMOBILIÁRIA</small></span></a><nav className="desktop-nav">{nav}</nav><button className="menu-toggle" aria-label="Abrir menu" onClick={() => setMenu(!menu)}>{menu ? <X/> : <Menu/>}</button></header>
    {menu && <nav className="mobile-menu">{nav}</nav>}

    <section className="hero" id="inicio"><div className="hero-text"><div className="eyebrow"><span/> CORRETOR DE IMÓVEIS · CRECI {site.creci}</div><h1>O lugar onde<br/>sua <em>nova história</em><br/>começa.</h1><p>Encontre seu novo lar com segurança, transparência e acompanhamento em cada etapa. Estou aqui para ajudar você a conquistar seu imóvel.</p><div className="hero-actions"><ContactLink message="Olá, Diego! Gostaria de conversar sobre os imóveis disponíveis." className="button button-gold"><MessageCircle size={18}/> Fale comigo</ContactLink><a className="button button-outline" href="#empreendimento">Conheça o imóvel <ArrowDown size={17}/></a></div><div className="hero-proof"><ShieldCheck size={17}/><span>Atendimento próximo e orientação do início à entrega das chaves</span></div></div><div className="hero-visual"><div className="portrait-placeholder">{portraitImage ? <img className="managed-photo portrait-photo" src={portraitImage} alt="Diego Santos, corretor de imóveis"/> : <><div className="portrait-monogram">DS</div><span>INSIRA SUA FOTO PROFISSIONAL</span></>}</div><div className="portrait-caption"><strong>{site.name}</strong><span>{site.role} · CRECI {site.creci}</span></div><div className="hero-stamp"><BadgeCheck/><span>Atendimento<br/>personalizado</span></div></div><div className="hero-bottom"><span>{site.region}</span><span>01 — 03</span></div></section>

    <section className="intro-strip"><div><span className="eyebrow dark">MAIS QUE UM IMÓVEL</span><h2>Uma conquista que merece<br/><em>ser bem acompanhada.</em></h2></div><p>Da primeira conversa à realização do seu projeto, você conta com informação clara, atenção aos detalhes e acompanhamento em cada etapa.</p></section>

    <section className="property section" id="empreendimento"><div className="section-heading"><div><span className="eyebrow dark">OPORTUNIDADE EM DESTAQUE</span><h2>Seu novo lar<br/><em>em Surubim.</em></h2></div><span className="property-index">01 / EMPREENDIMENTO</span></div><div className="property-layout"><div className="property-image-wrap"><div className="property-image-placeholder">{imageFor("property_cover") ? <img className="managed-photo cover-photo" src={imageFor("property_cover")} alt="Fotografia do empreendimento"/> : <div className="house-line"><span>FOTOGRAFIAS REAIS DO EMPREENDIMENTO</span><small>Adicione a fachada e as imagens do imóvel para publicar a galeria.</small></div>}</div><div className="image-note"><MapPin size={15}/> {site.property.location}</div></div><div className="property-info"><span className="tag">{site.property.program}</span><h3>{site.property.title}</h3><p className="property-desc">{site.property.description}</p><div className="price-block"><span>VALOR DE REFERÊNCIA</span><strong>{site.property.price}</strong><small>{site.property.installment}*</small></div><div className="feature-grid">{site.property.features.map((f) => <div key={f}><Check size={16}/>{f}</div>)}</div><div className="distance"><MapPin size={17}/>{site.property.distance}</div><ContactLink message={actions[0][1]} className="button button-dark full">Tenho interesse neste imóvel <ArrowRight size={18}/></ContactLink><p className="legal-note">* {site.property.conditions}</p></div></div>
      <div className="gallery-section"><div><span className="eyebrow dark">GALERIA DO EMPREENDIMENTO</span><h3>Conheça cada detalhe.</h3></div><div className="gallery-grid">{(galleryImages.length ? galleryImages : []).map((item, i) => <button className="gallery-placeholder gallery-photo-card" key={item.id} onClick={() => setGallery(i)}><img src={item.public_url} alt={item.title}/><span>{item.title}</span></button>)}{galleryImages.length === 0 && ["Fachada","Sala e ambientes","Cozinha","Quartos"].map((label, i) => <div className="gallery-placeholder" key={label}><span className="gallery-number">0{i+1}</span><span>{label}</span><small>Foto real a inserir</small></div>)}</div><p className="gallery-footnote">As imagens publicadas no painel são exibidas automaticamente. Nenhuma imagem ilustrativa será apresentada como se fosse do imóvel anunciado.</p></div>
    </section>

    <section className="cta-band"><div><span className="eyebrow">SEU PRÓXIMO PASSO</span><h2>Vamos descobrir<br/>o que é possível para você?</h2><p>Tire suas dúvidas sobre financiamento, condições e possibilidade de subsídio.</p></div><div className="cta-actions">{actions.slice(1).map(([label,msg]) => <ContactLink key={label} message={msg} className="cta-link">{label}<ArrowRight size={17}/></ContactLink>)}</div></section>

    <section className="about section" id="sobre"><div className="about-symbol">{imageFor("about") ? <img className="managed-photo about-photo" src={imageFor("about")} alt="Diego Santos"/> : "DS"}</div><div className="about-copy"><span className="eyebrow dark">QUEM VAI ACOMPANHAR VOCÊ</span><h2>Prazer, sou<br/><em>Diego Santos.</em></h2><p>Sou corretor de imóveis e atuo em Surubim e região, ajudando pessoas e famílias a encontrarem caminhos seguros para conquistar seu próprio lar.</p><p>Meu compromisso é oferecer atendimento transparente, entender sua realidade e acompanhar você durante o processo de compra.</p><div className="credentials"><div><BadgeCheck/><span><strong>CRECI {site.creci}</strong><small>Corretor de imóveis</small></span></div><div><ShieldCheck/><span><strong>{site.agency}</strong><small>CRECI {site.agencyCreci}</small></span></div></div></div></section>

    <section className="contact-section" id="contato"><div><span className="eyebrow">VAMOS CONVERSAR?</span><h2>Seu imóvel pode<br/>estar mais perto.</h2><p>Me conte o que você procura. Será um prazer ajudar.</p></div><div className="contact-card"><ContactLink message="Olá, Diego! Acessei seu cartão digital e gostaria de conversar." className="button button-gold full"><MessageCircle/> Conversar pelo WhatsApp <ArrowRight/></ContactLink><button className="share-button" onClick={share}><Share2 size={18}/> Compartilhar cartão digital <ArrowRight size={16}/></button>{copied && <span className="feedback"><Check size={14}/> Link copiado</span>}{notice && <span className="feedback">{notice}</span>}<div className="social-links">{site.instagram && <a href={site.instagram} target="_blank" rel="noreferrer"><Instagram/> Instagram</a>}{site.facebook && <a href={site.facebook} target="_blank" rel="noreferrer">Facebook</a>}</div></div></section>

    <footer><a className="wordmark footer-mark" href="#inicio"><span className="mark">DS</span><span>DIEGO SANTOS<small>CONSULTORIA IMOBILIÁRIA</small></span></a><div><strong>{site.name}</strong><span>{site.role} · CRECI {site.creci}</span><span>{site.region}</span></div><small className="footer-legal">Vinculado a {site.agency} · CRECI {site.agencyCreci}<br/>Informações comerciais sujeitas à confirmação.</small><a className="back-top" href="#inicio">VOLTAR AO TOPO ↑</a></footer>
    <div className="mobile-bottom"><ContactLink message="Olá, Diego! Gostaria de informações sobre o imóvel em Surubim." className="button button-gold full"><MessageCircle size={18}/> Falar com Diego</ContactLink></div>
    {gallery !== null && <div className="modal" role="dialog" aria-modal="true" aria-label="Galeria de imagens"><button className="modal-close" onClick={() => setGallery(null)} aria-label="Fechar"><X/></button><button className="modal-arrow" onClick={() => setGallery((gallery+(galleryImages.length || 4)-1)%(galleryImages.length || 4))} aria-label="Imagem anterior"><ChevronLeft/></button><div className="modal-content"><span>IMAGEM {gallery+1} DE {galleryImages.length || 4}</span>{galleryImages[gallery] && <img src={galleryImages[gallery].public_url} alt={galleryImages[gallery].title}/>}<h3>{galleryImages[gallery]?.title || ["Fachada","Sala e ambientes","Cozinha","Quartos"][gallery]}</h3>{!galleryImages[gallery] && <p>Espaço reservado para inserir a fotografia real deste ambiente.</p>}</div><button className="modal-arrow" onClick={() => setGallery((gallery+1)%(galleryImages.length || 4))} aria-label="Próxima imagem"><ChevronRight/></button></div>}
  </main>;
}
