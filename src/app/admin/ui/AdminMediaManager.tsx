"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { ImagePlus, Trash2, Eye, EyeOff, LoaderCircle, UploadCloud, Video } from "lucide-react";
import * as tus from "tus-js-client";

type Media = { id: string; title: string; section: string; path: string; public_url: string; published: boolean; sort_order: number; created_at: string };
const sections = [
  { value: "portrait", label: "Minha foto profissional" },
  { value: "hero", label: "Imagem principal / banner" },
  { value: "property_cover", label: "Capa do imóvel" },
  { value: "property_gallery", label: "Galeria do imóvel" },
  { value: "about", label: "Sobre mim" },
  { value: "logo", label: "Logotipo" },
  { value: "tour_video", label: "Vídeo de visita guiada (MP4/WEBM/MOV)" },
  { value: "tour_room", label: "Foto de um cômodo do tour" }
];
const IMAGE_MAX_BYTES = 8 * 1024 * 1024;
const VIDEO_MAX_BYTES = 50 * 1024 * 1024;
const allowedImages = ["image/jpeg", "image/png", "image/webp"];
const allowedVideos = ["video/mp4", "video/webm", "video/quicktime"];

export default function AdminMediaManager({ initialMedia }: { initialMedia: Media[] }) {
  const [items, setItems] = useState(initialMedia);
  const [section, setSection] = useState("property_gallery");
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [preview, setPreview] = useState("");
  const [progress, setProgress] = useState(0);
  useEffect(() => { if (!file) { setPreview(""); return; } const objectUrl = URL.createObjectURL(file); setPreview(objectUrl); return () => URL.revokeObjectURL(objectUrl); }, [file]);
  const supabase = useMemo(() => createClient(), []);

  async function uploadVideoResumable(path: string, selectedFile: File) {
    const { data: { session } } = await supabase.auth.getSession();
    const projectUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const apiKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!session?.access_token || !projectUrl || !apiKey) throw new Error("Sessão administrativa ou configuração do Supabase indisponível.");
    const projectRef = new URL(projectUrl).hostname.split(".")[0];
    const endpoint = `https://${projectRef}.storage.supabase.co/storage/v1/upload/resumable`;

    await new Promise<void>((resolve, reject) => {
      const uploadTask = new tus.Upload(selectedFile, {
        endpoint,
        retryDelays: [0, 3000, 5000, 10000, 20000],
        headers: { authorization: `Bearer ${session.access_token}`, apikey: apiKey },
        uploadDataDuringCreation: true,
        removeFingerprintOnSuccess: true,
        chunkSize: 6 * 1024 * 1024,
        metadata: { bucketName: "site-media", objectName: path, contentType: selectedFile.type, cacheControl: "31536000" },
        onError: reject,
        onProgress: (uploadedBytes, totalBytes) => setProgress(Math.min(99, Math.round((uploadedBytes / totalBytes) * 100))),
        onSuccess: () => { setProgress(100); resolve(); }
      });
      uploadTask.findPreviousUploads().then(previous => {
        if (previous.length) uploadTask.resumeFromPreviousUpload(previous[0]);
        uploadTask.start();
      }).catch(reject);
    });
  }
  async function upload() {
    if (!file) return setMessage("Escolha uma imagem antes de enviar.");
    const isVideo = section === "tour_video";
    if (isVideo ? !allowedVideos.includes(file.type) : !allowedImages.includes(file.type)) return setMessage(isVideo ? "Formato não permitido. Use MP4, WEBM ou MOV." : "Formato não permitido. Use JPG, PNG ou WEBP.");
    if (file.size > (isVideo ? VIDEO_MAX_BYTES : IMAGE_MAX_BYTES)) return setMessage(isVideo ? "O projeto está no plano gratuito do Supabase, que limita cada arquivo a 50 MB. Para enviar vídeos maiores, será necessário atualizar o plano e o limite global do Storage." : "A imagem ultrapassa o limite de 8 MB.");
    setBusy(true); setMessage(""); setProgress(0);
    const extension = file.type === "image/jpeg" ? "jpg" : file.type === "video/quicktime" ? "mov" : file.type.split("/")[1];
    const resumableKey = isVideo ? "site-media-video:" + file.name + ":" + file.size + ":" + file.lastModified : "";
    const savedPath = isVideo ? sessionStorage.getItem(resumableKey) : null;
    const path = savedPath || section + "/" + crypto.randomUUID() + "." + extension;
    if (isVideo) sessionStorage.setItem(resumableKey, path);
    try {
      if (isVideo && file.size > 6 * 1024 * 1024) {
        await uploadVideoResumable(path, file);
      } else {
        const { error: uploadError } = await supabase.storage.from("site-media").upload(path, file, { contentType: file.type, cacheControl: "31536000", upsert: false });
        if (uploadError) throw uploadError;
        setProgress(100);
      }
    } catch (uploadError) {
      const detail = uploadError instanceof Error ? uploadError.message : String(uploadError);
      const planMessage = file.size > 50 * 1024 * 1024 || /maximum allowed size|file size|exceeds.*limit/i.test(detail)
        ? " O projeto está no plano Free do Supabase, que limita cada arquivo a 50 MB. Para vídeos maiores, será necessário ativar o plano Pro e elevar o limite global e o limite deste bucket."
        : "";
      setMessage("Falha no envio: " + detail + planMessage);
      setBusy(false);
      return;
    }
    const { data: urlData } = supabase.storage.from("site-media").getPublicUrl(path);
    const { data, error } = await supabase.from("site_media").insert({ title: title.trim() || file.name.replace(/\.[^.]+$/, ""), section, path, public_url: urlData.publicUrl, published: true }).select("*").single();
    if (error) {
      await supabase.storage.from("site-media").remove([path]);
      setMessage("A imagem foi enviada, mas não foi cadastrada: " + error.message);
    } else {
      setItems(current => [data as Media, ...current]);
      if (isVideo) sessionStorage.removeItem(resumableKey);
      setFile(null); setTitle("");
      const picker = document.getElementById("media-file") as HTMLInputElement | null;
      if (picker) picker.value = "";
      setMessage(isVideo ? "Vídeo publicado com sucesso." : "Imagem publicada com sucesso.");
    }
    setBusy(false);
    setProgress(0);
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
      <div className="upload-heading">{section === "tour_video" ? <Video/> : <ImagePlus/>}<div><h2>{section === "tour_video" ? "Adicionar vídeo da visita" : "Adicionar fotografia"}</h2><p>Fotos: JPG/PNG/WEBP até 8 MB · Vídeos: MP4/WEBM/MOV · limite atual de 50 MB</p></div></div>
      <div className="upload-fields">
        <label>Onde a imagem será usada<select value={section} onChange={e => setSection(e.target.value)}>{sections.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}</select></label>
        <label>Nome ou legenda<input value={title} onChange={e => setTitle(e.target.value)} placeholder="Ex.: Fachada principal"/></label>
        <label className="file-picker">Selecionar arquivo<input id="media-file" type="file" accept={section === "tour_video" ? "video/mp4,video/webm,video/quicktime" : "image/jpeg,image/png,image/webp"} onChange={e => setFile(e.target.files?.[0] || null)}/><span>{file ? file.name : "Escolher arquivo do dispositivo"}</span></label>
        {preview && <div className="upload-preview">{file?.type.startsWith("video/") ? <video src={preview} controls muted /> : <img src={preview} alt="Prévia da fotografia selecionada"/>}<span>Prévia antes de publicar</span></div>}<button onClick={upload} disabled={busy || !file}>{busy ? <LoaderCircle className="spin"/> : <UploadCloud/>}{busy ? "Enviando..." : "Enviar e publicar"}</button>
      </div>
      {busy && section === "tour_video" && <div className="admin-upload-progress" role="status"><div><span>Enviando vídeo em partes</span><strong>{progress}%</strong></div><progress max="100" value={progress}/><small>O envio pode ser retomado se a conexão oscilar.</small></div>}
      {message && <p className="admin-feedback" role="status">{message}</p>}
    </section>
    <div className="media-heading"><div><h2>Biblioteca de imagens</h2><p>{items.length} arquivo(s) cadastrado(s)</p></div></div>
    {items.length === 0 ? <div className="media-empty">Sua biblioteca está vazia. Envie a primeira fotografia acima.</div> : <div className="media-grid">{items.map(item => <article className="media-card" key={item.id}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {item.section === "tour_video" ? <video src={item.public_url} muted playsInline controls preload="metadata" /> : <img src={item.public_url} alt={item.title}/>}
      <div className="media-card-info"><strong>{item.title}</strong><span>{sections.find(s => s.value === item.section)?.label || item.section}</span><small>{item.published ? "Publicado" : "Oculto"}</small></div>
      <div className="media-card-actions"><button onClick={() => toggle(item)} title={item.published ? "Ocultar" : "Publicar"}>{item.published ? <EyeOff/> : <Eye/>}<span className="sr-only">{item.published ? "Ocultar" : "Publicar"}</span></button><button onClick={() => remove(item)} title="Excluir"><Trash2/><span className="sr-only">Excluir</span></button></div>
    </article>)}</div>}
    <p className="admin-storage-note">Fotos e vídeos ficam no Supabase Storage. O plano atual limita cada arquivo a 50 MB. Vídeos maiores exigem upgrade do plano do Supabase e aumento do limite global de upload. Para manter o cartão rápido, prefira MP4/H.264 e resolução 720p.</p>
  </div>;
}
