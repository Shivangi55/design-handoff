/* Storefront Theme — design handoff data.
   Single source for the "Sections", "Tokens" and "Log" views.
   Update this file when a section's settings change (see Developer guide → Keeping this site current). */

window.HANDOFF = {
  updated: '2026-12-19',

  tokens: [
    { name: '--color-bg',      key: 'bg',      value: '#FAF7F2', use: 'Page background (warm off-white)' },
    { name: '--color-surface', key: 'surface', value: '#FFFFFF', use: 'Cards, panels' },
    { name: '--color-primary', key: 'primary', value: '#5B7B6A', use: 'Sage green: buttons, links' },
    { name: '--color-accent',  key: 'accent',  value: '#D9A88F', use: 'Clay/peach: highlights, badges' },
    { name: '--color-text',    key: 'text',    value: '#2F3A34', use: 'Body text' },
    { name: '--color-muted',   key: 'muted',   value: '#6E7A73', use: 'Secondary text' },
    { name: '--radius',        key: 'radius',  value: '16px',    use: 'Cards, images, buttons' },
    { name: '--font-heading',  key: 'headingFont', value: 'Fraunces', use: 'Headings (serif)' },
    { name: '--font-body',     key: 'bodyFont',    value: 'Inter',    use: 'Body text, UI (sans)' }
  ],

  owners: {
    'Hero & Header': 'Announcement bar, header, hero banner, image with text',
    'Shop Sections': 'Product card, featured collection, main product, ingredients/benefits, bundles',
    'Content & Footer': 'Brand story, testimonials, FAQ, newsletter, footer'
  },

  /* settings rows: [label, id, type, default, notes]. "TBD" = not decided yet. */
  sections: [
    {
      id: 'announcement', name: 'Announcement bar', owner: 'Hero & Header', status: 'Planned',
      file: 'sections/announcement-bar.liquid',
      layout: 'Thin full-width bar above the header. Shows one message at a time and rotates. A pause button stops rotation.',
      settings: [
        ['Auto-rotate', 'TBD', 'checkbox', 'TBD', ''],
        ['Seconds per message', 'TBD', 'range', 'TBD', 'Min/max TBD'],
        ['Colour scheme', 'TBD', 'color_scheme', 'TBD', '']
      ],
      blocks: [{ name: 'Message', max: 5, settings: [
        ['Text', 'TBD', 'text', 'TBD', ''],
        ['Link', 'TBD', 'url', 'TBD', 'Optional']
      ]}],
      notes: 'Rotation stops under prefers-reduced-motion.'
    },
    {
      id: 'header', name: 'Header', owner: 'Hero & Header', status: 'Planned',
      file: 'sections/header.liquid',
      layout: 'Logo, main menu, search / account / cart icons. Optional sticky and transparent over the hero. Accessible drawer menu on mobile.',
      settings: [
        ['Logo', 'TBD', 'image_picker', 'TBD', 'Alt text from image'],
        ['Logo width (desktop)', 'TBD', 'range', 'TBD', 'px'],
        ['Logo width (mobile)', 'TBD', 'range', 'TBD', 'px'],
        ['Menu', 'TBD', 'link_list', 'TBD', 'e.g. main-menu'],
        ['Sticky style', 'TBD', 'select', 'TBD', 'off / always / hide on scroll'],
        ['Transparent over hero', 'TBD', 'checkbox', 'TBD', ''],
        ['Show search', 'TBD', 'checkbox', 'TBD', ''],
        ['Show account', 'TBD', 'checkbox', 'TBD', ''],
        ['Colour scheme', 'TBD', 'color_scheme', 'TBD', '']
      ],
      blocks: [],
      notes: 'Mobile drawer: focus trap, Esc closes, labelled toggle button.'
    },
    {
      id: 'hero', name: 'Hero banner', owner: 'Hero & Header', status: 'Planned',
      file: 'sections/hero-banner.liquid',
      layout: 'Full-width image with colour overlay. Text block (heading, subheading, up to 2 buttons) in one of 9 positions, with a separate mobile position.',
      settings: [
        ['Desktop image', 'TBD', 'image_picker', 'TBD', ''],
        ['Mobile image', 'TBD', 'image_picker', 'TBD', 'Fallback to desktop TBD'],
        ['Overlay colour', 'TBD', 'color', 'TBD', ''],
        ['Overlay opacity', 'TBD', 'range', 'TBD', '0–80 %'],
        ['Heading', 'TBD', 'inline_richtext', 'TBD', ''],
        ['Heading size', 'TBD', 'select', 'TBD', 'Options TBD'],
        ['Subheading', 'TBD', 'text', 'TBD', ''],
        ['Button 1 label / link / style', 'TBD', 'text · url · select', 'TBD', 'solid / outline'],
        ['Button 2 label / link / style', 'TBD', 'text · url · select', 'TBD', 'solid / outline'],
        ['Content position (desktop)', 'TBD', 'select', 'TBD', '9 spots'],
        ['Content position (mobile)', 'TBD', 'select', 'TBD', 'Options TBD'],
        ['Text alignment', 'TBD', 'select', 'TBD', 'left / centre / right'],
        ['Text colour', 'TBD', 'color', 'TBD', 'Check contrast vs overlay'],
        ['Height', 'TBD', 'select', 'TBD', 'small / medium / large / full screen']
      ],
      blocks: []
    },
    {
      id: 'iwt', name: 'Image with text', owner: 'Hero & Header', status: 'Planned',
      file: 'sections/image-with-text.liquid',
      layout: 'Two columns, image one side, text the other. Stacks on mobile.',
      settings: [
        ['Image', 'TBD', 'image_picker', 'TBD', ''],
        ['Image position', 'TBD', 'select', 'TBD', 'left / right'],
        ['Image ratio', 'TBD', 'select', 'TBD', 'Options TBD'],
        ['Label', 'TBD', 'text', 'TBD', 'Small text above heading'],
        ['Heading', 'TBD', 'text', 'TBD', ''],
        ['Text', 'TBD', 'richtext', 'TBD', ''],
        ['Button label / link', 'TBD', 'text · url', 'TBD', '1 button'],
        ['Vertical alignment', 'TBD', 'select', 'TBD', 'top / middle / bottom'],
        ['Background', 'TBD', 'color_scheme', 'TBD', ''],
        ['Spacing', 'TBD', 'range', 'TBD', 'Top/bottom padding']
      ],
      blocks: []
    },
    {
      id: 'card', name: 'Product card (snippet)', owner: 'Shop Sections', status: 'Planned',
      file: 'snippets/product-card.liquid',
      layout: 'Image, optional badge, title, tagline, rating, price and Quick add. A snippet: options are passed with {% render %} by the section that uses it.',
      settings: [
        ['Image ratio', 'TBD', 'parameter', 'TBD', '1:1 or 4:5'],
        ['Hover second image', 'TBD', 'parameter', 'TBD', 'Uses 2nd product image'],
        ['Badge', 'TBD', 'parameter', 'TBD', 'Sale, or product metafield (key TBD)'],
        ['Tagline', 'TBD', 'parameter', 'TBD', 'Source TBD (metafield)'],
        ['Price', '—', '—', '—', 'Shows compare-at when higher'],
        ['Rating', '—', '—', '—', 'product.metafields.reviews.rating'],
        ['Quick add', 'TBD', 'parameter', 'TBD', 'Single variant adds; others link to product']
      ],
      blocks: []
    },
    {
      id: 'fc', name: 'Featured collection', owner: 'Shop Sections', status: 'Planned',
      file: 'sections/featured-collection.liquid',
      layout: 'Heading and subheading over a grid of product cards. Mobile: grid or swipe row. Optional View all link.',
      settings: [
        ['Collection', 'TBD', 'collection', 'TBD', ''],
        ['Heading', 'TBD', 'text', 'TBD', ''],
        ['Subheading', 'TBD', 'text', 'TBD', ''],
        ['Products to show', 'TBD', 'range', 'TBD', '2–12'],
        ['Columns (desktop)', 'TBD', 'select', 'TBD', '3 / 4'],
        ['Mobile layout', 'TBD', 'select', 'TBD', 'grid / swipe'],
        ['Card toggles', 'TBD', 'checkbox', 'TBD', 'Hover image, rating, Quick add (list TBD)'],
        ['Show View all', 'TBD', 'checkbox', 'TBD', ''],
        ['Background', 'TBD', 'color_scheme', 'TBD', '']
      ],
      blocks: []
    },
    {
      id: 'product', name: 'Main product', owner: 'Shop Sections', status: 'Planned',
      file: 'sections/main-product.liquid',
      layout: 'Media gallery one side, sticky details the other. Details are reorderable blocks.',
      settings: [
        ['Gallery options', 'TBD', 'TBD', 'TBD', ''],
        ['Sticky details', 'TBD', 'checkbox', 'TBD', '']
      ],
      blocks: [
        { name: 'Title', settings: [] }, { name: 'Price', settings: [] }, { name: 'Rating', settings: [] },
        { name: 'Description', settings: [] }, { name: 'Variant picker', settings: [] }, { name: 'Quantity', settings: [] },
        { name: 'Subscription (selling plans)', settings: [] }, { name: 'Add to cart', settings: [] },
        { name: 'Benefits list', settings: [] },
        { name: 'Accordion', settings: [['Content source', 'TBD', 'select', 'TBD', 'Rich text or metafield']] },
        { name: 'Custom text', settings: [] }
      ]
    },
    {
      id: 'benefits', name: 'Ingredients / benefits', owner: 'Shop Sections', status: 'Planned',
      file: 'sections/ingredients-benefits.liquid',
      layout: 'Grid of icon + text items, optional image beside the grid.',
      settings: [
        ['Columns', 'TBD', 'range', 'TBD', ''],
        ['Icon style', 'TBD', 'select', 'TBD', 'Options TBD'],
        ['Side image', 'TBD', 'image_picker', 'TBD', 'Optional']
      ],
      blocks: [{ name: 'Item', settings: [
        ['Icon', 'TBD', 'select', 'TBD', 'leaf, drop, sun, heart, shield, sparkle'],
        ['Custom icon', 'TBD', 'image_picker', 'TBD', 'Overrides built-in icon'],
        ['Heading / text', 'TBD', 'text · richtext', 'TBD', 'No medical claims']
      ]}]
    },
    {
      id: 'bundles', name: 'Product bundles', owner: 'Shop Sections', status: 'Planned',
      file: 'sections/product-bundles.liquid',
      layout: '2–3 products together, combined price, bundle price, savings line, one Add bundle to cart button.',
      settings: [['Bundle price / discount', 'TBD', 'TBD', 'TBD', 'Mechanism is an open decision']],
      blocks: [{ name: 'Product', max: 3, settings: [['Product', 'TBD', 'product', 'TBD', '2–3 blocks']] }]
    },
    {
      id: 'story', name: 'Brand story', owner: 'Content & Footer', status: 'Planned',
      file: 'sections/brand-story.liquid',
      layout: 'Image beside text. Optional founder quote with name, role and signature.',
      settings: [
        ['Image', 'TBD', 'image_picker', 'TBD', ''],
        ['Image side', 'TBD', 'select', 'TBD', 'left / right'],
        ['Label', 'TBD', 'text', 'TBD', ''],
        ['Heading', 'TBD', 'text', 'TBD', ''],
        ['Text', 'TBD', 'richtext', 'TBD', ''],
        ['Button label / link', 'TBD', 'text · url', 'TBD', ''],
        ['Founder quote / name / role', 'TBD', 'textarea · text', 'TBD', 'Optional'],
        ['Signature', 'TBD', 'image_picker', 'TBD', 'Optional'],
        ['Background', 'TBD', 'color_scheme', 'TBD', '']
      ],
      blocks: []
    },
    {
      id: 'testimonials', name: 'Testimonials', owner: 'Content & Footer', status: 'Planned',
      file: 'sections/testimonials.liquid',
      layout: 'Heading and intro over quote cards (2–4 columns). Swipe row on mobile.',
      settings: [
        ['Heading', 'TBD', 'text', 'TBD', ''],
        ['Intro', 'TBD', 'richtext', 'TBD', ''],
        ['Columns (desktop)', 'TBD', 'range', 'TBD', '2–4'],
        ['Show stars', 'TBD', 'checkbox', 'TBD', '']
      ],
      blocks: [{ name: 'Quote', settings: [
        ['Quote', 'TBD', 'textarea', 'TBD', 'Real customer words only'],
        ['Name', 'TBD', 'text', 'TBD', ''],
        ['Detail', 'TBD', 'text', 'TBD', 'e.g. product'],
        ['Rating', 'TBD', 'range', 'TBD', '1–5'],
        ['Photo', 'TBD', 'image_picker', 'TBD', 'Optional']
      ]}]
    },
    {
      id: 'faq', name: 'FAQ', owner: 'Content & Footer', status: 'Planned',
      file: 'sections/faq.liquid',
      layout: 'Heading, intro and contact link over an accordion of questions.',
      settings: [
        ['Heading', 'TBD', 'text', 'TBD', ''],
        ['Intro', 'TBD', 'richtext', 'TBD', ''],
        ['Contact link', 'TBD', 'url', 'TBD', ''],
        ['FAQ JSON-LD', 'TBD', 'checkbox', 'TBD', 'FAQPage structured data'],
        ['One open at a time', 'TBD', 'checkbox', 'TBD', ''],
        ['First open by default', 'TBD', 'checkbox', 'TBD', '']
      ],
      blocks: [{ name: 'Question', settings: [
        ['Question', 'TBD', 'text', 'TBD', ''],
        ['Answer', 'TBD', 'richtext', 'TBD', '']
      ]}]
    },
    {
      id: 'newsletter', name: 'Newsletter signup', owner: 'Content & Footer', status: 'Planned',
      file: 'sections/newsletter.liquid',
      layout: "Heading, text, email field and button using Shopify's customer form. Background image or colour.",
      settings: [
        ['Heading', 'TBD', 'text', 'TBD', ''],
        ['Text', 'TBD', 'richtext', 'TBD', ''],
        ['Button label', 'TBD', 'text', 'TBD', ''],
        ['Success message', 'TBD', 'text', 'TBD', ''],
        ['Note', 'TBD', 'text', 'TBD', 'e.g. privacy note'],
        ['Background image', 'TBD', 'image_picker', 'TBD', ''],
        ['Background colour', 'TBD', 'color_scheme', 'TBD', '']
      ],
      blocks: []
    },
    {
      id: 'footer', name: 'Footer', owner: 'Content & Footer', status: 'Planned',
      file: 'sections/footer.liquid',
      layout: 'Columns from blocks, then social icons, payment icons, copyright and policy links.',
      settings: [
        ['Show social icons', 'TBD', 'checkbox', 'TBD', 'Links from global settings'],
        ['Show payment icons', 'TBD', 'checkbox', 'TBD', 'shop.enabled_payment_types'],
        ['Copyright text', 'TBD', 'text', 'TBD', ''],
        ['Policy menu', 'TBD', 'link_list', 'TBD', '']
      ],
      blocks: [
        { name: 'Menu column', settings: [['Heading', 'TBD', 'text', 'TBD', ''], ['Menu', 'TBD', 'link_list', 'TBD', '']] },
        { name: 'Text column', settings: [['Heading', 'TBD', 'text', 'TBD', ''], ['Text', 'TBD', 'richtext', 'TBD', '']] },
        { name: 'Mini newsletter', settings: [['Heading', 'TBD', 'text', 'TBD', ''], ['Text', 'TBD', 'text', 'TBD', '']] }
      ]
    }
  ],

  shared: [
    ['Design tokens', 'assets/theme.css (:root)', 'Every section', 'Final values; colour-scheme mapping'],
    ['Button', 'snippets/button.liquid', 'Hero, image with text, story, newsletter, product, bundles', 'Parameters (label, link, solid/outline, size)'],
    ['Social links', 'config/settings_schema.json', 'Footer (maybe header)', 'Which networks; setting ids'],
    ['Cart-update event', 'Shared JS (file TBD)', 'Quick add, add to cart, bundles, header cart count', 'Event name and payload; cart drawer or not']
  ],

  log: [
    ['2026-12-18', 'All', 'Initial plan: 14 sections planned across the three section chats. Tokens are placeholders.', 'User + section chats'],
    ['2026-12-19', 'All', 'Interactive design preview site created (docs/) for developers, hosted on GitHub Pages.', 'User (Design Handoff chat)'],
    ['2026-12-19', 'All', 'Handoff site rebuilt as an app: workspaces, projects in folders, design cards, uploads, variations and live customisation.', 'User (Design Handoff chat)']
  ]
};
