import { createRequire } from 'node:module';
import sharp from 'sharp';

const require = createRequire(import.meta.url);

const { mathjax } = require('mathjax-full/js/mathjax.js');
const { TeX } = require('mathjax-full/js/input/tex.js');
const { SVG } = require('mathjax-full/js/output/svg.js');
const { liteAdaptor } = require('mathjax-full/js/adaptors/liteAdaptor.js');
const { RegisterHTMLHandler } = require('mathjax-full/js/handlers/html.js');
const { AllPackages } = require('mathjax-full/js/input/tex/AllPackages.js');

const adaptor = liteAdaptor();
RegisterHTMLHandler(adaptor);

const tex = new TeX({
  packages: AllPackages
});

const svgOutput = new SVG({
  fontCache: 'none'
});

const mathDocument = mathjax.document('', {
  InputJax: tex,
  OutputJax: svgOutput
});

export async function renderLatex(expression, options = {}) {
  if (typeof expression !== 'string' || !expression.trim()) {
    throw new TypeError('Ekspresi LaTeX tidak boleh kosong');
  }

  const width = options.width || 1200;
  const padding = options.padding ?? 40;

  if (!Number.isFinite(width) || width < 100) {
    throw new TypeError('Width minimal 100');
  }

  if (!Number.isFinite(padding) || padding < 0) {
    throw new TypeError('Padding tidak valid');
  }

  const node = mathDocument.convert(expression, {
    display: true
  });

  const svgNode = adaptor.tags(node, 'svg')[0];

  if (!svgNode) {
    throw new Error('MathJax gagal menghasilkan SVG');
  }

  const svg = adaptor.outerHTML(svgNode);

  return sharp(Buffer.from(svg))
    .resize({
      width: Math.round(width),
      fit: 'inside'
    })
    .flatten({ background: '#ffffff' })
    .extend({
      top: padding,
      bottom: padding,
      left: padding,
      right: padding,
      background: '#ffffff'
    })
    .png()
    .toBuffer();
}

function validateSocket(sock) {
  if (!sock || typeof sock.sendMessage !== 'function') {
    throw new TypeError('Socket tidak valid');
  }
}

function validateJid(jid) {
  if (typeof jid !== 'string' || !jid.trim()) {
    throw new TypeError('JID tidak valid');
  }
}

export async function sendLatex(sock, jid, expression, options = {}) {
  validateSocket(sock);
  validateJid(jid);

  return sock.sendMessage(
    jid,
    { text: `\\[${expression}\\]` },
    options.sendOptions || {}
  );
}

export async function sendLatexImage(sock, jid, expression, options = {}) {
  validateSocket(sock);
  validateJid(jid);

  const buffer = await renderLatex(expression, options);

  return sock.sendMessage(
    jid,
    {
      image: buffer,
      caption: options.caption || ''
    },
    options.sendOptions || {}
  );
}

export async function sendLatexInlineImage(
  sock,
  jid,
  expression,
  caption = '',
  options = {}
) {
  validateSocket(sock);
  validateJid(jid);

  const buffer = await renderLatex(expression, options);

  return sock.sendMessage(
    jid,
    {
      image: buffer,
      caption
    },
    options.sendOptions || {}
  );
}
