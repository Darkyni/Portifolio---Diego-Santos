export const site = {
  name: "Diego Santos",
  role: "Corretor de imóveis",
  creci: "23495",
  agency: "Imobiliária Rodrigo Lima",
  agencyCreci: "16306J",
  region: "Surubim e região · Pernambuco",
  whatsapp: "5581973303801", // Informe DDI + DDD + número, somente dígitos. Ex.: 5581999999999
  instagram: "https://www.instagram.com/diego.santoscorretor/",
  facebook: "",
  email: "",
  property: {
    title: "Seu novo lar em Surubim",
    location: "Residencial Pop Surubim · Lagoa da Vaca, Surubim–PE",
    price: "R$ 185.000",
    installment: "A partir de R$ 550/mês",
    program: "Minha Casa, Minha Vida",
    description: "Uma oportunidade para conquistar seu espaço, com orientação durante todas as etapas da compra.",
    features: ["Espaço para garagem", "Sala e cozinha integrados", "Banheiro com suíte reversível", "2 quartos", "Área de serviço", "Cisterna", "Terreno de 8 × 20 m", "Caixa-d’água de 500 litros sobre o banheiro"],
    distance: "Aproximadamente 10 minutos do centro de Surubim",
    conditions: "Valores, entrada, parcelas, subsídios e disponibilidade dependem de análise de crédito, enquadramento nos programas e confirmação das condições vigentes."
  }
} as const;

export function whatsappLink(message: string) {
  const number = site.whatsapp.replace(/\D/g, "");
  return number ? `https://wa.me/${number}?text=${encodeURIComponent(message)}` : "";
}
