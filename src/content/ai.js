// 04 "AI build": the section about mini Kizz, the figure walking the guide line.
// The stage poster is the still the 3D figure replaces once live.
// \u00a0 is a no-break space: it keeps a figure with its unit (1.7 MB) on one line.
export const ai = {
  index: '04',
  label: 'AI build',
  title: 'The one walking with you is me.',
  intro: 'I keep up with new AI models by building real things with them. This figure went from my photos to a rigged 3D model in three days, with no paid 3D tools or assets.',
  no: '04.1',
  kicker: 'Built with AI tools · Dec\u00a02026',
  points: [
    'Photos to 3D: a drawing made with Gemini, an open image-to-3D model on a free GPU, then Python scripts for Blender, written with Claude Code, to fix the face, hair and glasses.',
    'An open skeleton with 19 animations, compressed to 1.7\u00a0MB and drawn with three.js.',
    "It loads after the page and only on desktop. He hops to whatever you stop to read, and stops drawing when you can't see him. Phones get a still image.",
  ],
  link: { label: 'How I made him', href: '#case/kizz' },
  fig: 'Fig. 6',
  // Two captions for the stage. The live one only shows while the 3D figure is really
  // drawn on the page; every other time the stage shows a still, and says so.
  caption: 'Real 3D, drawn live in your browser.',
  captionStill: 'A still of the 3D figure.',
  // The drawing's own annotations.
  stage: { name: 'STAGE', height: 'H', width: 'Ø', turns: 'turns' },
  // Three-quarter still: feet on the bottom edge, so it can stand on the turntable.
  poster: { src: '/kizz/poster-34.webp', width: 216, height: 400 },
  // Phones see this still instead of the 3D figure, so it carries real alt text.
  stillAlt: 'Mini Kizz, a small 3D figure of Kshitiz, standing on the stage',
}
