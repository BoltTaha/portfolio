const previews: Record<string, string> = {
  "basketball-video-analytics":
    "Basketball video analytics — from recorded games to reviewable clips",
  "basketball-clip-finder": "Basketball Clip Finder — client case study",
  "document-ai-engineer": "Document AI — prepare scans and review extraction",
  "document-ocr-preprocessing-pipeline":
    "OCR preprocessing — client case study",
  "computer-vision-engineer":
    "Computer vision and edge AI — from footage to evidence",
  "boardlens-pcb-aoi": "BoardLens — PCB anomaly inspection",
  "safesight-ppe-monitoring": "SafeSight — PPE monitoring and evidence",
  "autonomous-driving-edge-perception":
    "Road perception — Raspberry Pi CPU benchmark",
};

export function socialImage(slug: string) {
  const alt = previews[slug];
  return alt
    ? { url: `/social/${slug}.png`, width: 1200, height: 630, alt }
    : undefined;
}
