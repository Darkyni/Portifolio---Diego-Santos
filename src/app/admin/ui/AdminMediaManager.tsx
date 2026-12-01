"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { ImagePlus, Trash2, Eye, EyeOff, LoaderCircle, UploadCloud } from "lucide-react";

type Media = { id: string; title: string; section: string; path: string; public_url: string; published: boolean; sort_order: number; created_at: string };
const sections = [
  { value: "portrait", label: "Minha foto profissional" },
  { value: "hero", label: "Imagem principal / banner" },
  { value: "property_cover", label: "Capa do imóvel" },
  { value: "property_gallery", label: "Galeria do imóvel" },
  { value: "about", label: "Sobre mim" },
  { value: "logo", label: "Logotipo" }
];
const MAX_BYTES = 8 * 1024 * 1024;
const allowed = ["image/jpeg", "image/png", "image/webp"];

export default function AdminMediaManager({ initialMedia }: { initialMedia: Media[] }) {
  const [items, setItems] = useState(initialMedia);
  const [section, setSection] = useState("property_gallery");
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [preview, setPreview] = useState("");
  useEffect(() => { if (!file) { setPreview(""); return; } const objectUrl = URL.createObjectURL(file); setPreview(objectUrl); return () => URL.revokeObjectURL(objectUrl); }, [file]);
  const supabase = useMemo(() => createClient(), []);

  async function upload() {
    if (!file) return setMessage("Escolha uma imagem antes de enviar.");
    if (!allowed.includes(file.type)) return setMessage("Formato não permitido. Use JPG, PNG ou WEBP.");
    if (file.size > MAX_BYTES) return setMessage("A imagem ultrapassa o limite de 8 MB.");
    setBusy(true); setMessage("");
    const extension = file.type === "image/jpeg" ? "jpg" : file.type.split("/")[1];
    const path = section + "/" + crypto.randomUUID() + "." + extension;
    const { error: uploadError } = await supabase.storage.from("site-media").upload(path, file, { contentType: file.type, cacheControl: "31536000", upsert: false });
    if (uploadError) { setMessage("Falha no envio: " + uploadError.message); setBusy(false); return; }
    const { data: urlData } = supabase.storage.from("site-media").getPublicUrl(path);
    const { data, error } = await supabase.from("site_media").insert({ title: title.trim() || file.name.replace(/\.[^.]+$/, ""), section, path, public_url: urlData.publicUrl, published: true }).select("*").single();
    if (error) {
      await supabase.storage.from("site-media").remove([path]);
      setMessage("A imagem foi enviada, mas não foi cadastrada: " + error.message);
    } else {
      setItems(current => [data as Media, ...current]);
      setFile(null); setTitle("");
      const picker = document.getElementById("media-file") as HTMLInputElement | null;
      if (picker) picker.value = "";
      setMessage("Imagem publicada com sucesso.");
    }
    setBusy(false);
  }

  async function toggle(item: Media) {
    const { error } = await supabase.from("site_media").update({ published: !item.published }).eq("id", item.id);
    if (error) return setMessage("Não foi possível alterar a publicação: " + error.message);
    setItems(current => current.map(x => x.id === item.id ? { ...x, published: !x.published } : x));
  }

  async function remove(item: Media) {
    if (!window.confirm('Excluir definitivamente "' + item.title + '"?')) return;
    setBusy(true);
    const { error } = await supabase.storage.from("site-media").remove([item.path]);
    if (error) { setMessage("Não foi possível remover o arquivo: " + error.message); setBusy(false); return; }
    const { error: dbError } = await supabase.from("site_media").delete().eq("id", item.id);
    if (dbError) { setMessage("Arquivo removido, mas o registro não foi apagado: " + dbError.message); setBusy(false); return; }
    setItems(current => current.filter(x => x.id !== item.id));
    setMessage("Imagem removida.");
    setBusy(false);
  }

  return <div className="media-manager">
    <section className="upload-panel">
      <div className="upload-heading"><ImagePlus/><div><h2>Adicionar fotografia</h2><p>JPG, PNG ou WEBP · até 8 MB por imagem</p></div></div>
      <div className="upload-fields">
        <label>Onde a imagem será usada<select value={section} onChange={e => setSection(e.target.value)}>{sections.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}</select></label>
        <label>Nome ou legenda<input value={title} onChange={e => setTitle(e.target.value)} placeholder="Ex.: Fachada principal"/></label>
        <label className="file-picker">Selecionar imagem<input id="media-file" type="file" accept="image/jpeg,image/png,image/webp" onChange={e => setFile(e.target.files?.[0] || null)}/><span>{file ? file.name : "Escolher arquivo do dispositivo"}</span></label>
        {preview && <div className="upload-preview"><img src={preview} alt="Prévia da fotografia selecionada"/><span>Prévia antes de publicar</span></div>}<button onClick={upload} disabled={busy || !file}>{busy ? <LoaderCircle className="spin"/> : <UploadCloud/>}{busy ? "Enviando..." : "Enviar e publicar"}</button>
      </div>
      {message && <p className="admin-feedback" role="status">{message}</p>}
    </section>
    <div className="media-heading"><div><h2>Biblioteca de imagens</h2><p>{items.length} arquivo(s) cadastrado(s)</p></div></div>
    {items.length === 0 ? <div className="media-empty">Sua biblioteca está vazia. Envie a primeira fotografia acima.</div> : <div className="media-grid">{items.map(item => <article className="media-card" key={item.id}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={item.public_url} alt={item.title}/>
      <div className="media-card-info"><strong>{item.title}</strong><span>{sections.find(s => s.value === item.section)?.label || item.section}</span><small>{item.published ? "Publicado" : "Oculto"}</small></div>
      <div className="media-card-actions"><button onClick={() => toggle(item)} title={item.published ? "Ocultar" : "Publicar"}>{item.published ? <EyeOff/> : <Eye/>}<span className="sr-only">{item.published ? "Ocultar" : "Publicar"}</span></button><button onClick={() => remove(item)} title="Excluir"><Trash2/><span className="sr-only">Excluir</span></button></div>
    </article>)}</div>}
    <p className="admin-storage-note">As imagens ficam armazenadas no Supabase Storage. No plano gratuito há limite de espaço e tráfego; otimize as fotos antes do envio.</p>
  </div>;
}
