export interface Faq {
  readonly question: string;
  readonly answer: string;
}

/** The questions shown on the home page; the FAQPage structured data is built from this same list. */
export const FAQS: readonly Faq[] = [
  {
    question: "¿Cómo abro el XML de una factura electrónica de Costa Rica?",
    answer:
      "Tocá «Abrir XML» y elegí el archivo que te llegó por correo junto con el PDF. El visor reconoce solo de qué comprobante se trata y lo muestra como un documento, con las partes, las líneas, los impuestos y el total. En computadora también podés arrastrarlo a la página.",
  },
  {
    question: "¿El archivo se sube a algún servidor?",
    answer:
      "No. El XML se lee en la memoria de tu navegador y no sale de tu dispositivo: no se envía, no se guarda y al recargar la página desaparece.",
  },
  {
    question: "¿Puedo abrir una nota de crédito o un tiquete electrónico?",
    answer:
      "Sí. El visor abre los siete comprobantes de la versión 4.4 y los dos mensajes asociados. Cada uno se muestra con su nombre oficial, su código y el importe que le corresponde, así una nota de crédito nunca aparece titulada como factura.",
  },
  {
    question: "¿Qué pasa si mi XML es de otra versión?",
    answer:
      "El visor lee la versión 4.4. Si el archivo es de otra versión, de otro país o no es un XML válido, te dice qué detectó en vez de mostrar datos a medias.",
  },
  {
    question: "¿Cómo guardo el XML en PDF?",
    answer:
      "Con el documento abierto, tocá «Imprimir o guardar PDF» y elegí «Guardar como PDF» como destino del diálogo de impresión. Se imprime solo el documento, sin botones. La guía para guardar una factura XML en PDF explica los pasos en celular y en computadora.",
  },
  {
    question: "¿El visor dice si la factura es válida?",
    answer:
      "No. Es una vista informativa: no verifica la firma digital, no consulta a Hacienda y no revisa reglas fiscales. Si el tipo del comprobante no coincide con su número consecutivo, te lo advierte, sin pronunciarse sobre su validez.",
  },
  {
    question: "¿Por qué no veo los productos del archivo?",
    answer:
      "Seguramente abriste un mensaje y no el comprobante. La respuesta de Hacienda y la confirmación del receptor solo informan un resultado sobre otro comprobante; los artículos están en el XML del comprobante original, que suele venir en el mismo correo.",
  },
  {
    question: "¿Cuesta algo?",
    answer: "No. Es gratis, no pide cuenta ni registro y el código es abierto.",
  },
];
