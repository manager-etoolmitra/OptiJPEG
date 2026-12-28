export interface TargetFaq {
  question: string;
  answer: string;
}

export interface TargetPageData {
  slug: string;
  targetKb: number;
  label: string;
  shortUse: string;
  unit: 'KB' | 'MB';
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  h1: string;
  heroLead: string;
  recommendedDims: string;
  idealQualityRange: string;
  bestFor: string[];
  whyTitle: string;
  whyParagraphs: string[];
  steps: { title: string; detail: string }[];
  mistakes: { issue: string; fix: string }[];
  faqs: TargetFaq[];
}

export const TARGET_PAGES: TargetPageData[] = [
  {
    slug: 'compress-jpeg-to-20kb',
    targetKb: 20,
    label: '20 KB',
    shortUse: 'Signature & Thumb',
    unit: 'KB',
    metaTitle: 'Compress JPEG to 20KB Online Free (Sharp Signature & Form Photo)',
    metaDescription:
      'Reduce JPG/JPEG size to 20KB or under without blurring signatures or thumb scans. Free mobile-first tool with Smart Auto-Resize and zero server uploads.',
    keywords:
      'compress jpeg to 20kb, reduce jpg to 20kb, signature compress 20kb, ssc signature 20kb, upsc signature compressor, resize image under 20kb',
    h1: 'Compress JPEG to 20 KB Online',
    heroLead:
      'Quickly shrink signatures, thumb impressions, and small form scans safely under 20 KB using Smart Auto-Resize—private, instant, and watermark-free.',
    recommendedDims: '250 × 100 px – 420 × 180 px',
    idealQualityRange: 'Q35 – Q72 (auto-scaled)',
    bestFor: [
      'SSC, UPSC, IBPS, RRB & state PSC signature uploads',
      'Left thumb impression scans for exam applications',
      'Strict university portal micro-avatar limits',
      'Low-bandwidth form attachments requiring crisp ink contrast'
    ],
    whyTitle: 'How to hit 20 KB cleanly without unreadable ink',
    whyParagraphs: [
      'Online recruitment and examination portals across India routinely cap signature and thumb-impression files between 10 KB and 20 KB. Because a smartphone photo starts at 2–5 MB, simply dragging a quality slider down to 10% produces heavy blocky smudges that can get an application rejected.',
      'OptiJPEG solves this with two-stage Smart Auto-Resize. First it searches for the highest readable JPEG quality that fits safely at or under 20 KB. When high pixel dimensions block that target, it gently steps the image width down using multi-pass resampling and applies subtle sharpening so black or blue pen strokes stay razor clear against white paper.'
    ],
    steps: [
      {
        title: 'Crop tightly around the signature',
        detail:
          'Before compressing, crop out extra desk background or shadows so every kilobyte goes toward the pen strokes instead of empty paper.'
      },
      {
        title: 'Upload your JPG, PNG, or scan',
        detail:
          'Tap Select Photos above. This page already locks the target budget to 20 KB with Smart Auto-Resize turned on.'
      },
      {
        title: 'Verify legibility & download',
        detail:
          'Check the Split slider or 100% zoom preview to confirm your signature reads clearly, then save the file ready for upload.'
      }
    ],
    mistakes: [
      {
        issue: 'Uploading a shadowed phone photo of yellow paper',
        fix: 'Shoot in bright daylight or scan directly so the paper background compresses efficiently into clean white blocks.'
      },
      {
        issue: 'Leaving 4000px camera dimensions intact',
        fix: 'Keep Smart Auto-Resize enabled so OptiJPEG scales oversized scans down to portal-friendly 300–450 px widths automatically.'
      },
      {
        issue: 'File rejected at 20.4 KB',
        fix: 'OptiJPEG targets ≤ 20,480 bytes (20 KB strict upper bound) so your file clears portal validation on the first attempt.'
      }
    ],
    faqs: [
      {
        question: 'Will my signature look blurry when compressed to 20 KB?',
        answer:
          'No—when Smart Auto-Resize is active, OptiJPEG avoids extreme low-quality artifacts by pairing crisp downsampling with readable JPEG quality (typically Q35–Q72) and subtle sharpening.'
      },
      {
        question: 'Can I convert a PNG signature scan to a 20 KB JPEG?',
        answer:
          'Yes. Drop your PNG file here and OptiJPEG places a clean white background matte behind transparent areas and outputs a standards-compliant JPEG under 20 KB.'
      },
      {
        question: 'Is it safe to compress official exam signatures here?',
        answer:
          'Completely safe. Compression happens 100% locally in your browser using HTML5 Canvas. Your signature is never uploaded or stored on any server.'
      },
      {
        question: 'What if a portal requires between 10 KB and 20 KB?',
        answer:
          'Check the exact output readout right below the preview. If your compressed scan falls slightly below 10 KB, raise the Custom target box to 16 KB or 18 KB for extra sharpness.'
      }
    ]
  },
  {
    slug: 'compress-jpeg-to-50kb',
    targetKb: 50,
    label: '50 KB',
    shortUse: 'Passport & Exam Photo',
    unit: 'KB',
    metaTitle: 'Compress JPEG to 50KB Online Free (Passport & Govt Form Photo)',
    metaDescription:
      'Compress passport photos, visa pictures, and exam form images to 50KB or less while keeping faces sharp. Private browser-based tool with Smart Auto-Resize.',
    keywords:
      'compress jpeg to 50kb, reduce jpg to 50kb, passport photo 50kb, ssc photo 50kb, pan card photo 50kb, image compressor 50kb online',
    h1: 'Compress JPEG to 50 KB Online',
    heroLead:
      'Optimize passport photos, admit-card headshots, and government application images strictly under 50 KB without washing out facial detail.',
    recommendedDims: '350 × 450 px – 650 × 850 px',
    idealQualityRange: 'Q40 – Q78 (auto-scaled)',
    bestFor: [
      'Passport, visa, PAN card, and driving licence photos',
      'SSC, UPSC, NEET, JEE, and university exam photographs',
      'HR onboarding portals and employee ID badges',
      'Clean profile photos for low-limit application forms'
    ],
    whyTitle: 'Getting crisp passport photos under 50 KB',
    whyParagraphs: [
      'Fifty kilobytes is the most common file-size ceiling for passport-style photo uploads. Modern phone cameras save portrait photos at 3–8 MB packed with high-frequency noise and hidden EXIF/GPS metadata—far heavier than portals allow.',
      'OptiJPEG strips all non-essential EXIF, thumbnail, and XMP bytes first, giving 100% of your 50 KB budget to the actual image pixels. Then our Smart Auto-Resize solver balances dimension scaling with JPEG quality so eyes, skin tones, and edges stay clean and recognizable.'
    ],
    steps: [
      {
        title: 'Choose your portrait photo',
        detail:
          'Tap Select Photos to load any JPG, PNG, or WebP headshot. This page pre-selects the 50 KB limit automatically.'
      },
      {
        title: 'Let Smart Auto-Resize balance quality',
        detail:
          'If your original file is very large (e.g., 4000px wide), OptiJPEG scales dimensions progressively so facial clarity remains sharp inside 50 KB.'
      },
      {
        title: 'Inspect at 100% & download',
        detail:
          'Use the Split comparison slider to double-check face edges and background smoothness, then download your ready-to-upload JPEG.'
      }
    ],
    mistakes: [
      {
        issue: 'Leaving heavy camera EXIF & embedded thumbnails attached',
        fix: 'Re-encoding via OptiJPEG removes 20–80 KB of hidden metadata automatically so your photo looks sharper under the same 50 KB cap.'
      },
      {
        issue: 'Distorting portrait aspect ratio (squished face)',
        fix: 'OptiJPEG keeps Aspect Ratio Lock enabled by default so headshots never stretch or distort.'
      },
      {
        issue: 'Uploading over 50 KB by a few bytes',
        fix: 'Our binary-search solver guarantees output stays safely at or under 50 KB (51,200 bytes).'
      }
    ],
    faqs: [
      {
        question: 'Can I compress a 4 MB phone photo down to 50 KB?',
        answer:
          'Yes. With Smart Auto-Resize enabled, a 4 MB photo is smoothly resized to roughly 500–850 px wide and encoded at readable JPEG quality so it lands comfortably below 50 KB.'
      },
      {
        question: 'Does OptiJPEG preserve my photo’s privacy?',
        answer:
          'Yes. Everything executes inside your browser with zero uploads, making it ideal for sensitive passport photos, PAN cards, and personal IDs.'
      },
      {
        question: 'What if the portal says my photo must be 20 KB to 50 KB?',
        answer:
          'Target 45–50 KB (default on this page). Our solver aims for the highest quality just below 50 KB so you stay squarely inside the 20–50 KB acceptance band.'
      },
      {
        question: 'Can I also set exact pixel dimensions like 200 × 230 px?',
        answer:
          'Yes. Expand Dimensions (Resize), unlock the aspect-ratio toggle if needed, type your exact width and height, and OptiJPEG will optimize the image strictly under 50 KB at those exact dimensions.'
      }
    ]
  },
  {
    slug: 'compress-jpeg-to-100kb',
    targetKb: 100,
    label: '100 KB',
    shortUse: 'ID Proof & Portal',
    unit: 'KB',
    metaTitle: 'Compress JPEG to 100KB Online Free (ID Proof, Aadhaar & Portals)',
    metaDescription:
      'Reduce JPG, PNG & WebP photos to 100KB or under while keeping text and ID card details legible. Fast, free, private in-browser JPEG compressor.',
    keywords:
      'compress jpeg to 100kb, reduce jpg to 100kb, aadhaar compress 100kb, pan document 100kb, image compressor under 100kb, photo size reducer 100kb',
    h1: 'Compress JPEG to 100 KB Online',
    heroLead:
      'Keep Aadhaar scans, ID cards, admission forms, and web cards sharp and readable while strictly fitting under 100 KB.',
    recommendedDims: '600 × 400 px – 1100 × 800 px',
    idealQualityRange: 'Q50 – Q82 (balanced)',
    bestFor: [
      'ID proof scans (Aadhaar, voter ID, driving licence, PAN)',
      'College & scholarship portal document uploads',
      'Product thumbnails and fast e-commerce catalog cards',
      'Messaging attachments that open instantly on mobile data'
    ],
    whyTitle: 'Why 100 KB is the sweet spot for documents and portals',
    whyParagraphs: [
      'At 100 KB, a carefully optimized JPEG holds plenty of headroom for crisp printed typography, QR codes, seals, and portraits—without bloating page loads or hitting government upload rejections.',
      'By combining EXIF stripping, stepped 0.5× downsampling, and binary-search quality tuning, OptiJPEG consistently packs far more readable detail into 100 KB than generic single-pass converters.'
    ],
    steps: [
      {
        title: 'Add one or multiple ID scans',
        detail:
          'Upload a single JPEG or batch-select front and back sides together—this page defaults to 100 KB.'
      },
      {
        title: 'Confirm QR codes & small text',
        detail:
          'Toggle 100% zoom or Side view to confirm every digit, name, and QR pattern remains crisp and scannable.'
      },
      {
        title: 'Download individually or as ZIP',
        detail:
          'Save a single file or tap Download ZIP to grab your whole batch of 100 KB JPEGs at once.'
      }
    ],
    mistakes: [
      {
        issue: 'Blurry fine print on ID numbers',
        fix: 'Try turning on Subtle Sharpen inside the Resize section to crisp up dark text edges on white scans.'
      },
      {
        issue: 'Uploading screenshots saved as huge PNGs',
        fix: 'OptiJPEG converts heavy 2 MB PNG screenshots directly into clean 100 KB JPEGs with a white matte.'
      }
    ],
    faqs: [
      {
        question: 'Will QR codes on an Aadhaar or ID card still scan at 100 KB?',
        answer:
          'Yes. At 100 KB with crisp dimensions around 700–1000 px wide, QR codes and printed text remain sharp and easily scannable.'
      },
      {
        question: 'Is uploading Aadhaar or ID documents safe?',
        answer:
          'Your documents are never uploaded anywhere. OptiJPEG runs entirely inside your device’s browser memory and even strips hidden GPS/EXIF metadata before saving.'
      },
      {
        question: 'How do I make an image smaller than 100 KB AND larger than 50 KB?',
        answer:
          'Keep the 100 KB target selected—our solver picks the highest quality that stays right below 100 KB (typically 90–99 KB for detailed photos).'
      }
    ]
  },
  {
    slug: 'compress-jpeg-to-200kb',
    targetKb: 200,
    label: '200 KB',
    shortUse: 'Docs & Certificates',
    unit: 'KB',
    metaTitle: 'Compress JPEG to 200KB Online Free (Certificates, Docs & Web)',
    metaDescription:
      'Shrink scanned certificates, marksheets, resumes, and product photos to 200KB or less with crystal-clear text. Free local JPEG optimizer, no uploads.',
    keywords:
      'compress jpeg to 200kb, reduce jpg to 200kb, marksheet compress 200kb, certificate jpg 200kb, compress image to 200kb online',
    h1: 'Compress JPEG to 200 KB Online',
    heroLead:
      'Optimize scanned certificates, marksheets, invoices, and sharp website photography safely under 200 KB without sacrificing legibility.',
    recommendedDims: '900 × 650 px – 1450 × 1000 px',
    idealQualityRange: 'Q62 – Q86 (high clarity)',
    bestFor: [
      'Degree certificates, school marksheets, and transcripts',
      'Passport pages, visa letters, and supporting PDFs converted to JPG',
      'High-resolution e-commerce product images',
      'Blog article visuals targeting fast Core Web Vitals (LCP)'
    ],
    whyTitle: 'High-clarity compression for documents and product shots',
    whyParagraphs: [
      'Two hundred kilobytes gives full-page A4 document scans and crisp product photographs the space they need to stay tack-sharp on Retina screens while loading rapidly on mobile connections.',
      'Unlike basic compressors that over-soften edges, OptiJPEG finds the highest quality setting just below 200 KB and reports real PSNR and SSIM fidelity scores so you can trust the visual outcome before downloading.'
    ],
    steps: [
      {
        title: 'Select your document or photo',
        detail:
          'Upload any full-page scan or batch of photos—this page pre-selects the 200 KB target limit.'
      },
      {
        title: 'Check fidelity with Diff Map',
        detail:
          'Switch to Diff map to inspect where compression removed redundant data while preserving dark text and fine product textures.'
      },
      {
        title: 'Save clean, metadata-free JPEGs',
        detail:
          'Tap Download JPEG (or Download ZIP for multiple certificates) to get fast, compliant files immediately.'
      }
    ],
    mistakes: [
      {
        issue: 'Leaving scanned A4 sheets at 4000×5600 px',
        fix: 'Smart Auto-Resize smoothly brings oversized scans to 1000–1400 px wide where text stays razor legible under 200 KB.'
      },
      {
        issue: 'Unnecessary PNG format for photographed documents',
        fix: 'Converting camera scans from PNG to JPEG cuts file size by 75–90% immediately with negligible visual loss.'
      }
    ],
    faqs: [
      {
        question: 'Can I read small marksheet text after compressing to 200 KB?',
        answer:
          'Yes. 200 KB easily supports clear full-page marksheets and certificates with sharp numerals, stamps, and signatures.'
      },
      {
        question: 'Should I use JPEG or WebP for a 200 KB website photo?',
        answer:
          'Choose JPEG for application portals and documents. Choose WebP for websites where modern browsers reward roughly 25–35% better detail at the same 200 KB budget.'
      },
      {
        question: 'Can I compress 10 certificates at once to 200 KB each?',
        answer:
          'Yes. Drop all 10 files onto the page, tap Apply to all in the queue bar, and download a single ZIP containing every optimized file.'
      }
    ]
  },
  {
    slug: 'compress-jpeg-to-500kb',
    targetKb: 500,
    label: '500 KB',
    shortUse: 'Email & Web Hero',
    unit: 'KB',
    metaTitle: 'Compress JPEG to 500KB Online Free (Email, Blog & HD Web)',
    metaDescription:
      'Reduce high-resolution JPG photos to 500KB or under for email attachments, blog hero banners, and portals. Private, instant, zero quality loss look.',
    keywords:
      'compress jpeg to 500kb, reduce jpg to 500kb, image compressor 500kb, compress photo under 500kb, email photo compressor',
    h1: 'Compress JPEG to 500 KB Online',
    heroLead:
      'Turn bulky 5–12 MB camera originals into fast, sharp 500 KB images ideal for email attachments, blog banners, and real-estate listings.',
    recommendedDims: '1280 × 720 px – 1920 × 1280 px',
    idealQualityRange: 'Q75 – Q88 (sweet spot)',
    bestFor: [
      'Full-width website hero images and article banners',
      'Email attachments that send instantly without bounce limits',
      'Property listings, marketplace uploads, and client decks',
      'High-detail multi-page document scans'
    ],
    whyTitle: 'Why 500 KB delivers near-original photographic quality',
    whyParagraphs: [
      'At 500 KB, a modern 1280px–1920px photograph sits squarely inside JPEG’s perceptual sweet spot. You typically eliminate 85–92% of the raw camera byte weight while retaining clean sky gradients, natural textures, and crisp architectural edges.',
      'For websites, hitting ≤ 500 KB on hero images improves Largest Contentful Paint (LCP), reduces mobile data consumption, and keeps search rankings healthy.'
    ],
    steps: [
      {
        title: 'Drop your HD photos',
        detail:
          'Load single or batch photos straight from your phone camera or DSLR export—500 KB is pre-selected.'
      },
      {
        title: 'Compare side-by-side',
        detail:
          'Drag the Split handle or zoom to 200% to confirm gradients and fine textures look indistinguishable from the original.'
      },
      {
        title: 'Export web-ready files',
        detail:
          'Save directly as JPEG or switch to WebP for maximum web performance.'
      }
    ],
    mistakes: [
      {
        issue: 'Sending raw 8 MB attachments by email',
        fix: 'Compressing a set of 10 photos to 500 KB each shrinks an 80 MB email down to just 5 MB.'
      },
      {
        issue: 'Using quality 98% for web banners',
        fix: 'Above Q90 file size triples rapidly with almost no perceptible benefit on standard screens.'
      }
    ],
    faqs: [
      {
        question: 'Will 500 KB look sharp on a full-HD laptop screen?',
        answer:
          'Yes. A 1600–1920 px wide photograph at 500 KB typically achieves high PSNR/SSIM scores and appears virtually identical to the uncompressed original.'
      },
      {
        question: 'Can I batch-compress a whole folder of listing photos?',
        answer:
          'Yes. Select all photos together, apply the 500 KB preset to the queue, and export them in one instant ZIP download.'
      }
    ]
  },
  {
    slug: 'compress-jpeg-to-1mb',
    targetKb: 1024,
    label: '1 MB',
    shortUse: 'HD Photography',
    unit: 'MB',
    metaTitle: 'Compress JPEG to 1MB Online Free (Keep HD Photography Crisp)',
    metaDescription:
      'Reduce large 5MB–20MB DSLR and smartphone photos down to 1MB or under with near-lossless visual quality. Free, fast, private browser tool.',
    keywords:
      'compress jpeg to 1mb, reduce jpg to 1mb, compress photo to 1mb, image size reducer 1mb, reduce image below 1mb online',
    h1: 'Compress JPEG to 1 MB Online',
    heroLead:
      'Shrink massive DSLR, RAW-exported, or 48 MP smartphone photos cleanly below 1 MB while preserving rich photographic detail.',
    recommendedDims: '1920 × 1280 px – 3000 × 2000 px',
    idealQualityRange: 'Q82 – Q94 (near-lossless)',
    bestFor: [
      'Photographer client previews and online portfolios',
      'CMS, WordPress, and newsroom 1 MB upload limits',
      'High-resolution presentation decks and brochure drafts',
      'Sharing crisp travel albums across cloud links & chat apps'
    ],
    whyTitle: 'Shrinking heavy camera files below 1 MB cleanly',
    whyParagraphs: [
      'Many content management systems, client review portals, and university research forms cap individual photo uploads at 1 MB (1024 KB). Unoptimized smartphone and mirrorless camera JPEGs easily exceed 6–15 MB simply from excessive quality encoding and bundled sensor metadata.',
      'OptiJPEG strips redundant headers and finds the highest possible JPEG quality right under 1 MB so your photography stays gallery-worthy while passing strict upload limits effortlessly.'
    ],
    steps: [
      {
        title: 'Add your high-res originals',
        detail:
          'Select JPG, PNG, or WebP exports up to full camera resolution—this page locks the limit to 1 MB (1024 KB).'
      },
      {
        title: 'Inspect at 200% zoom',
        detail:
          'Use the built-in 200% loupe zoom and pan controls to inspect fine foliage, skin, and fabric textures.'
      },
      {
        title: 'Download with zero watermarks',
        detail:
          'Save your optimized 1 MB image or batch ZIP directly to your device.'
      }
    ],
    mistakes: [
      {
        issue: 'Exporting 100% quality JPEGs from photo editors',
        fix: 'Q88–Q92 looks indistinguishable from Q100 while cutting file sizes by 60–80%.'
      },
      {
        issue: 'Keeping large ICC/EXIF camera maker notes',
        fix: 'OptiJPEG cleans unnecessary header bytes automatically during optimization.'
      }
    ],
    faqs: [
      {
        question: 'Can I keep original resolution under 1 MB?',
        answer:
          'For most 2000–3000 px photos, yes—OptiJPEG hits ≤ 1 MB using pure quality tuning without shrinking dimensions. For massive 48 MP photos, Smart Auto-Resize steps dimensions down gently to protect clarity.'
      },
      {
        question: 'Is there a daily file count limit?',
        answer:
          'No limits, no sign-ups, and no watermarks. Because processing runs on your own device, you can optimize as many photos as you need.'
      }
    ]
  }
];

export function getTargetPageBySlug(slug: string): TargetPageData | undefined {
  return TARGET_PAGES.find((p) => p.slug === slug);
}
