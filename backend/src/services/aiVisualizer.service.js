import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import OpenAI, { toFile } from 'openai';
import {
  AI_COLOR_QUICK_COMBOS,
  AI_COLOR_ROLES,
  AI_ROOM_TYPES,
  DEFAULT_AI_COLORS,
} from '../constants/aiVisualizer.js';
import { cloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';
import { env } from '../config/env.js';
import { AiGeneration } from '../models/AiGeneration.js';
import { ApiError } from '../utils/ApiError.js';
import { buildPaginatedResult, getPagination } from '../utils/pagination.js';

const HEX_RE = /^#([0-9a-fA-F]{6})$/;

const backendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const aiUploadsDir = path.join(backendRoot, 'uploads', 'ai');
const previewUploadsDir = path.join(backendRoot, 'uploads', 'previews');

function getClient() {
  if (!env.openai.apiKey) {
    throw new ApiError(
      503,
      'OpenAI is not configured. Add OPENAI_API_KEY to the backend .env file and restart the API.',
    );
  }
  return new OpenAI({ apiKey: env.openai.apiKey });
}

function isGptImageModel(model) {
  return String(model || '').startsWith('gpt-image') || model === 'chatgpt-image-latest';
}

function resolveRoom(roomType) {
  return AI_ROOM_TYPES.find((item) => item.value === roomType) || null;
}

function normalizeHex(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  const withHash = trimmed.startsWith('#') ? trimmed : `#${trimmed}`;
  if (!HEX_RE.test(withHash)) return null;
  return withHash.toUpperCase();
}

function parseCustomColors(raw) {
  let parsed = raw;
  if (typeof raw === 'string') {
    try {
      parsed = JSON.parse(raw);
    } catch {
      throw new ApiError(400, 'Color combo must be valid JSON.');
    }
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new ApiError(400, 'Pick wall, accent, wood, and soft colors.');
  }

  const colors = {};
  for (const role of AI_COLOR_ROLES) {
    const hex = normalizeHex(parsed[role.key]);
    if (!hex) {
      throw new ApiError(400, `Choose a valid hex color for ${role.label}.`);
    }
    colors[role.key] = hex;
  }
  return colors;
}

function buildColorPrompt(colors) {
  return `primary color ${colors.primary} for walls / large planes, secondary color ${colors.secondary} for furniture, shutters, accents and textiles`;
}

function buildPrompt({ room, colors, notes }) {
  const noteLine = notes?.trim()
    ? `Additional client notes: ${notes.trim().slice(0, 400)}.`
    : '';

  return [
    `Redesign this uploaded residential interior photograph as a photorealistic ${room.label} for an Indian apartment by J&J Interiors.`,
    `Keep the same camera angle, room proportions, openings, and architectural layout where possible.`,
    `Apply this exact two-color combo: ${buildColorPrompt(colors)}.`,
    'Keep the redesign clearly two-tone — balance Color 1 and Color 2 across walls, cabinetry, furniture and soft furnishings with photorealistic materials.',
    'Use realistic furniture, layered lighting, false ceiling cove light where suitable, natural materials (wood, marble, fabric), and no people.',
    'No text overlays, watermarks, logos, or distorted architecture.',
    'Premium interior design photography quality, warm and inviting.',
    noteLine,
  ]
    .filter(Boolean)
    .join(' ');
}

async function ensureAiDir() {
  await fs.mkdir(aiUploadsDir, { recursive: true });
}

export async function persistGeneratedImage(base64, mime = 'image/png', { folder = 'ai', alt = 'AI interior concept' } = {}) {
  const buffer = Buffer.from(base64, 'base64');
  const ext = mime.includes('jpeg') || mime.includes('jpg') ? 'jpg' : 'png';
  const filename = `${folder}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  // Always keep a durable local copy so downloads never depend only on a remote CDN.
  const targetDir = folder === 'previews' ? previewUploadsDir : aiUploadsDir;
  await fs.mkdir(targetDir, { recursive: true });
  const absolute = path.join(targetDir, filename);
  await fs.writeFile(absolute, buffer);

  const localMedia = {
    src: `/uploads/${folder}/${filename}`,
    alt,
    publicId: filename,
    provider: 'local',
    mime: mime.includes('jpeg') || mime.includes('jpg') ? 'image/jpeg' : 'image/png',
  };

  if (!isCloudinaryConfigured) {
    return localMedia;
  }

  try {
    const uploaded = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: `${env.cloudinary.folder || 'jnj'}/${folder}`,
          resource_type: 'image',
          overwrite: false,
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        },
      );
      stream.end(buffer);
    });

    return {
      src: uploaded.secure_url || localMedia.src,
      alt,
      publicId: uploaded.public_id || filename,
      provider: 'cloudinary',
      mime: localMedia.mime,
      localSrc: localMedia.src,
    };
  } catch {
    return localMedia;
  }
}

async function persistSourceUpload(file) {
  if (!file?.buffer?.length) return undefined;
  const base64 = file.buffer.toString('base64');
  return persistGeneratedImage(base64, file.mimetype || 'image/jpeg', {
    folder: 'ai',
    alt: file.originalname || 'Source room photo',
  });
}

async function imageFromOpenAiResponse(response) {
  const item = response?.data?.[0];
  if (!item?.b64_json && !item?.url) {
    throw new ApiError(502, 'OpenAI did not return an image.');
  }

  if (item.b64_json) {
    return persistGeneratedImage(item.b64_json, 'image/png');
  }

  const remote = await fetch(item.url);
  if (!remote.ok) throw new ApiError(502, 'Failed to download generated image.');
  const arrayBuffer = await remote.arrayBuffer();
  const base64 = Buffer.from(arrayBuffer).toString('base64');
  return persistGeneratedImage(base64, remote.headers.get('content-type') || 'image/png');
}

function openaiErrorMessage(error) {
  return (
    error?.error?.message ||
    error?.message ||
    (typeof error === 'string' ? error : '') ||
    'Image generation failed.'
  );
}

async function generateWithImageEdit(client, file, prompt) {
  const image = await toFile(file.buffer, file.originalname || 'room.png', {
    type: file.mimetype || 'image/png',
  });

  const model = env.openai.imageModel;
  const params = {
    model,
    image,
    prompt,
    size: '1024x1024',
    quality: env.openai.imageQuality || 'low',
  };

  // GPT image models always return b64_json — do not send response_format.
  // input_fidelity helps preserve room layout on gpt-image-1 / 1.5+.
  if (isGptImageModel(model)) {
    params.input_fidelity = 'high';
  }

  const response = await client.images.edit(params);
  return imageFromOpenAiResponse(response);
}

async function generateWithVisionAndImage(client, file, prompt) {
  const dataUrl = `data:${file.mimetype || 'image/jpeg'};base64,${file.buffer.toString('base64')}`;

  const vision = await client.chat.completions.create({
    model: env.openai.visionModel,
    temperature: 0.3,
    max_tokens: 350,
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: 'Briefly describe this room layout for an interior redesign: camera angle, walls, openings, existing furniture, and what should stay consistent. 120 words max.',
          },
          { type: 'image_url', image_url: { url: dataUrl } },
        ],
      },
    ],
  });

  const layoutNotes = vision.choices?.[0]?.message?.content?.trim() || '';
  const fullPrompt = `${prompt} Existing layout reference: ${layoutNotes}`;
  const model = env.openai.imageModel;

  const params = {
    model,
    prompt: fullPrompt.slice(0, isGptImageModel(model) ? 32000 : 3900),
    size: '1024x1024',
    n: 1,
  };

  if (isGptImageModel(model)) {
    // GPT image models reject response_format and always return b64_json.
    params.quality = env.openai.imageQuality || 'low';
  } else {
    // Legacy dall-e-2 / dall-e-3 only.
    params.quality = 'standard';
    params.response_format = 'b64_json';
  }

  const response = await client.images.generate(params);
  return imageFromOpenAiResponse(response);
}

export function getAiVisualizerOptions() {
  return {
    roomTypes: AI_ROOM_TYPES,
    colorRoles: AI_COLOR_ROLES,
    quickCombos: AI_COLOR_QUICK_COMBOS,
    defaultColors: DEFAULT_AI_COLORS,
    configured: Boolean(env.openai.apiKey),
    model: env.openai.imageModel,
  };
}

export async function generateInteriorConcept({
  file,
  roomType,
  colors: rawColors,
  notes = '',
  adminId = null,
}) {
  if (!file?.buffer?.length) {
    throw new ApiError(400, 'Upload a room or wall photograph first.');
  }

  const room = resolveRoom(roomType);
  if (!room) throw new ApiError(400, 'Select a valid room type.');

  const colors = parseCustomColors(rawColors);
  const client = getClient();
  const prompt = buildPrompt({ room, colors, notes });

  let image;
  let engine = env.openai.imageModel;

  try {
    image = await generateWithImageEdit(client, file, prompt);
  } catch (error) {
    const message = openaiErrorMessage(error);
    const shouldFallback =
      /image|model|edit|not found|unsupported|invalid|unknown parameter|response_format|shut down|deprecated/i.test(
        message,
      ) ||
      error?.status === 400 ||
      error?.status === 404;

    if (!shouldFallback) {
      throw new ApiError(502, message);
    }

    try {
      image = await generateWithVisionAndImage(client, file, prompt);
      engine = `${env.openai.visionModel}+${env.openai.imageModel}`;
    } catch (fallbackError) {
      throw new ApiError(502, openaiErrorMessage(fallbackError) || message);
    }
  }

  const sourceImage = await persistSourceUpload(file).catch(() => undefined);
  const colorCombo = AI_COLOR_ROLES.map((role) => ({
    key: role.key,
    label: role.label,
    hex: colors[role.key],
  }));

  const record = await AiGeneration.create({
    type: 'ai-visualizer',
    title: `AI · ${room.label}`,
    roomType: room.value,
    roomLabel: room.label,
    colors,
    colorCombo,
    notes: notes?.trim() || '',
    prompt,
    engine,
    sourceImage,
    image: {
      src: image.src,
      alt: image.alt || `AI ${room.label} concept`,
      publicId: image.publicId || '',
      provider: image.provider || 'local',
      mime: image.mime || 'image/png',
      localSrc: image.localSrc || (image.provider === 'local' ? image.src : ''),
    },
    createdBy: adminId || null,
  });

  return {
    id: record._id,
    prompt,
    roomType: room,
    colors,
    colorCombo,
    notes: notes?.trim() || '',
    engine,
    source: {
      originalName: file.originalname || '',
      mime: file.mimetype || '',
      bytes: file.size || file.buffer.length,
    },
    sourceImage,
    image: record.image,
    downloadUrl: `/api/admin/ai/visualizer/generations/${record._id}/download`,
    createdAt: record.createdAt,
  };
}

export async function listGenerations({ query = {} } = {}) {
  const { page, limit, skip } = getPagination(query);
  const type = query.type ? String(query.type).trim() : '';
  const filter = {
    ...(type && type !== 'all' ? { type } : {}),
  };

  const [items, total] = await Promise.all([
    AiGeneration.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    AiGeneration.countDocuments(filter),
  ]);

  return buildPaginatedResult({
    items: items.map((item) => ({
      id: item._id,
      type: item.type,
      title: item.title,
      roomType: item.roomType,
      roomLabel: item.roomLabel,
      colors: item.colors,
      colorCombo: item.colorCombo,
      notes: item.notes,
      engine: item.engine,
      designSlug: item.designSlug,
      designTitle: item.designTitle,
      selections: item.selections,
      image: item.image,
      sourceImage: item.sourceImage,
      downloadUrl: `/api/admin/ai/visualizer/generations/${item._id}/download`,
      createdAt: item.createdAt,
    })),
    total,
    page,
    limit,
  });
}

export async function getGenerationById(id) {
  const item = await AiGeneration.findById(id);
  if (!item) throw new ApiError(404, 'Generated image not found.');
  return item;
}

export async function resolveGenerationFile(id) {
  const item = await getGenerationById(id);
  const candidates = [];

  if (item.image?.localSrc) candidates.push(item.image.localSrc);
  if (item.image?.src?.startsWith('/uploads/')) candidates.push(item.image.src);
  if (item.image?.publicId && item.image.provider === 'local') {
    candidates.push(`/uploads/ai/${item.image.publicId}`);
    candidates.push(`/uploads/previews/${item.image.publicId}`);
  }

  for (const candidate of candidates) {
    const relative = candidate.replace(/^\/uploads\//, '');
    const absolute = path.join(backendRoot, 'uploads', relative);
    try {
      await fs.access(absolute);
      const ext = path.extname(absolute).toLowerCase();
      const mime =
        item.image?.mime ||
        (ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg' : 'image/png');
      return {
        absolute,
        filename: `jnj-${item.type || 'ai'}-${item._id}${ext || '.png'}`,
        mime,
        record: item,
      };
    } catch {
      /* try next */
    }
  }

  if (item.image?.src && /^https?:\/\//i.test(item.image.src)) {
    const remote = await fetch(item.image.src);
    if (!remote.ok) throw new ApiError(404, 'Stored image file is missing.');
    const arrayBuffer = await remote.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const mime = remote.headers.get('content-type') || item.image.mime || 'image/png';
    const ext = mime.includes('jpeg') || mime.includes('jpg') ? '.jpg' : '.png';
    return {
      buffer,
      filename: `jnj-${item.type || 'ai'}-${item._id}${ext}`,
      mime,
      record: item,
    };
  }

  throw new ApiError(404, 'Stored image file is missing.');
}

export async function deleteGeneration(id) {
  const item = await AiGeneration.findByIdAndDelete(id);
  if (!item) throw new ApiError(404, 'Generated image not found.');

  const files = [item.image?.localSrc, item.image?.src, item.sourceImage?.src]
    .filter((src) => src && src.startsWith('/uploads/'))
    .map((src) => path.join(backendRoot, src.replace(/^\//, '')));

  await Promise.all(
    files.map((filePath) => fs.unlink(filePath).catch(() => undefined)),
  );

  return item;
}

export async function saveCustomizerPreview({
  imageBase64,
  mime = 'image/png',
  designSlug = '',
  designTitle = '',
  selections = {},
  summary = [],
  adminId = null,
}) {
  const raw = String(imageBase64 || '');
  const cleaned = raw.includes('base64,') ? raw.split('base64,').pop() : raw;
  if (!cleaned) throw new ApiError(400, 'Preview image data is required.');

  const image = await persistGeneratedImage(cleaned, mime, {
    folder: 'previews',
    alt: designTitle ? `${designTitle} customizer preview` : 'Customizer preview',
  });

  const record = await AiGeneration.create({
    type: 'customizer-preview',
    title: designTitle ? `Preview · ${designTitle}` : 'Customizer preview',
    designSlug,
    designTitle,
    selections,
    colorCombo: Array.isArray(summary) ? summary : [],
    notes: Array.isArray(summary)
      ? summary.map((item) => `${item.group || item.label}: ${item.option || item.hex || ''}`).join('; ')
      : '',
    image: {
      src: image.src,
      alt: image.alt,
      publicId: image.publicId || '',
      provider: image.provider || 'local',
      mime: image.mime || 'image/png',
      localSrc: image.localSrc || (image.provider === 'local' ? image.src : ''),
    },
    createdBy: adminId || null,
  });

  return {
    id: record._id,
    image: record.image,
    downloadUrl: `/api/admin/ai/visualizer/generations/${record._id}/download`,
    createdAt: record.createdAt,
  };
}
