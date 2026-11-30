import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import OpenAI, { toFile } from 'openai';
import {
  AI_MATERIAL_LIBRARIES,
  AI_SUGGESTED_CHIPS,
  AI_TARGET_REGIONS,
} from '../constants/aiMaterials.js';
import {
  AI_COLOR_QUICK_COMBOS,
  AI_COLOR_ROLES,
  AI_ROOM_TYPES,
  DEFAULT_AI_COLORS,
} from '../constants/aiVisualizer.js';
import { env } from '../config/env.js';
import { AiGeneration } from '../models/AiGeneration.js';
import { AiStudioSession } from '../models/AiStudioSession.js';
import { ApiError } from '../utils/ApiError.js';
import * as aiVisualizerService from './aiVisualizer.service.js';

const backendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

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

function resolveRegion(region) {
  return AI_TARGET_REGIONS.find((item) => item.value === region) || AI_TARGET_REGIONS[0];
}

function materialPrompts(materialIds = []) {
  const all = AI_MATERIAL_LIBRARIES.flatMap((lib) => lib.items);
  return materialIds
    .map((id) => all.find((item) => item.id === id))
    .filter(Boolean)
    .map((item) => item.prompt);
}

function flattenMaterials() {
  return AI_MATERIAL_LIBRARIES.flatMap((lib) =>
    lib.items.map((item) => ({ ...item, libraryId: lib.id, libraryLabel: lib.label })),
  );
}

export function getStudioOptions() {
  return {
    ...aiVisualizerService.getAiVisualizerOptions(),
    regions: AI_TARGET_REGIONS,
    materialLibraries: AI_MATERIAL_LIBRARIES,
    materials: flattenMaterials(),
    suggestedChips: AI_SUGGESTED_CHIPS,
    limitations: {
      regionEdit:
        'Region edits use OpenAI image edit with an optional PNG mask (transparent = editable). Results are strong but not guaranteed pixel-perfect segmentation.',
      maskHint:
        'Paint the area you want changed. Transparent mask regions are rewritten; opaque regions are preserved as closely as the model allows.',
    },
  };
}

async function readLocalUpload(src) {
  if (!src?.startsWith('/uploads/')) return null;
  const absolute = path.join(backendRoot, src.replace(/^\//, ''));
  const buffer = await fs.readFile(absolute);
  const ext = path.extname(absolute).toLowerCase();
  const mime =
    ext === '.jpg' || ext === '.jpeg'
      ? 'image/jpeg'
      : ext === '.webp'
        ? 'image/webp'
        : 'image/png';
  return { buffer, mime, filename: path.basename(absolute) };
}

async function mediaToUploadable(media, fallbackName = 'image.png') {
  if (!media?.src) throw new ApiError(400, 'Reference image is required.');

  const local = await readLocalUpload(media.localSrc || media.src).catch(() => null);
  if (local) {
    return toFile(local.buffer, local.filename || fallbackName, { type: local.mime });
  }

  if (/^https?:\/\//i.test(media.src)) {
    const remote = await fetch(media.src);
    if (!remote.ok) throw new ApiError(502, 'Could not load reference image.');
    const arrayBuffer = await remote.arrayBuffer();
    const mime = remote.headers.get('content-type') || 'image/png';
    const ext = mime.includes('jpeg') ? 'jpg' : mime.includes('webp') ? 'webp' : 'png';
    return toFile(Buffer.from(arrayBuffer), fallbackName.replace(/\.\w+$/, `.${ext}`), { type: mime });
  }

  throw new ApiError(400, 'Unsupported reference image source.');
}

async function base64ToUploadable(raw, filename = 'mask.png') {
  const cleaned = String(raw || '').includes('base64,')
    ? String(raw).split('base64,').pop()
    : String(raw || '');
  if (!cleaned) return null;
  const buffer = Buffer.from(cleaned, 'base64');
  return toFile(buffer, filename, { type: 'image/png' });
}

function buildInitialPrompt({ room, colors, materials, region, notes }) {
  const mats = materialPrompts(materials);
  const regionMeta = resolveRegion(region);
  return [
    `You are redesigning a residential ${room.label} photograph for J&J Interiors (Ameenpur, Hyderabad).`,
    'Photorealistic furniture-focused redesign: wardrobes, cupboards, modular kitchens, TV units and shutters.',
    `Focus region: ${regionMeta.label}. ${regionMeta.hint}.`,
    colors?.primary && colors?.secondary
      ? `Colour direction: Color 1 ${colors.primary}, Color 2 ${colors.secondary}.`
      : '',
    mats.length ? `Material direction: ${mats.join('; ')}.` : '',
    'CRITICAL: Preserve exact camera angle, room geometry, walls, windows, doors, ceiling, floor, lighting direction and non-selected furniture.',
    'Do not invent a different room. Do not change layout proportions. Only redesign the requested furniture finishes/materials.',
    'No people, no text overlays, no watermarks.',
    notes?.trim() ? `Notes: ${notes.trim().slice(0, 500)}` : '',
  ]
    .filter(Boolean)
    .join(' ');
}

function buildEditPrompt({ instruction, room, region, materials, colors, previousInstruction }) {
  const mats = materialPrompts(materials);
  const regionMeta = resolveRegion(region);
  return [
    `Iterative interior furniture edit for a ${room?.label || 'residential'} photograph by J&J Interiors.`,
    `User instruction: ${instruction.trim()}`,
    `Edit region: ${regionMeta.label}. ${regionMeta.hint}.`,
    previousInstruction ? `Previous design direction: ${previousInstruction.slice(0, 300)}` : '',
    mats.length ? `Active materials: ${mats.join('; ')}.` : '',
    colors?.primary && colors?.secondary
      ? `Active colours: ${colors.primary} / ${colors.secondary}.`
      : '',
    'Use the provided latest design image as the base. If a mask is provided, edit ONLY transparent mask areas.',
    'Preserve all unmasked areas, room structure, camera perspective, openings and lighting as closely as possible.',
    'Photorealistic cabinetry/laminate/acrylic finishes. No text overlays.',
  ]
    .filter(Boolean)
    .join(' ');
}

async function runImageEdit({ imageUploadable, maskUploadable, prompt, n = 1 }) {
  const client = getClient();
  const model = env.openai.imageModel;
  const params = {
    model,
    image: imageUploadable,
    prompt: prompt.slice(0, isGptImageModel(model) ? 32000 : 1000),
    size: '1024x1024',
    quality: env.openai.imageQuality || 'low',
    n: Math.min(Math.max(Number(n) || 1, 1), 3),
  };
  if (isGptImageModel(model)) {
    params.input_fidelity = 'high';
  }
  if (maskUploadable) {
    params.mask = maskUploadable;
  }

  const response = await client.images.edit(params);
  const images = [];
  for (const item of response.data || []) {
    if (item.b64_json) {
      images.push(
        await aiVisualizerService.persistGeneratedImage(item.b64_json, 'image/png', {
          folder: 'ai',
          alt: 'AI studio design',
        }),
      );
    } else if (item.url) {
      const remote = await fetch(item.url);
      const arrayBuffer = await remote.arrayBuffer();
      const base64 = Buffer.from(arrayBuffer).toString('base64');
      images.push(
        await aiVisualizerService.persistGeneratedImage(base64, 'image/png', {
          folder: 'ai',
          alt: 'AI studio design',
        }),
      );
    }
  }
  if (!images.length) throw new ApiError(502, 'OpenAI did not return an edited image.');
  return { images, engine: model };
}

function serializeSession(session) {
  const obj = session.toObject({ virtuals: true });
  return {
    id: obj._id,
    title: obj.title,
    roomType: obj.roomType,
    roomLabel: obj.roomLabel,
    originalImage: obj.originalImage,
    activeVersionIndex: obj.activeVersionIndex,
    versions: obj.versions || [],
    chat: obj.chat || [],
    config: obj.config || {},
    status: obj.status,
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt,
    activeVersion: (obj.versions || [])[obj.activeVersionIndex] || null,
  };
}

async function storeGenerationRecord({
  image,
  session,
  instruction,
  engine,
  adminId,
  sourceImage,
}) {
  return AiGeneration.create({
    type: 'ai-visualizer',
    title: session.title || `Studio · ${session.roomLabel || 'Design'}`,
    roomType: session.roomType,
    roomLabel: session.roomLabel,
    colors: session.config?.colors || {},
    notes: instruction || '',
    engine,
    sourceImage,
    image: {
      src: image.src,
      alt: image.alt || 'AI studio design',
      publicId: image.publicId || '',
      provider: image.provider || 'local',
      mime: image.mime || 'image/png',
      localSrc: image.localSrc || '',
    },
    createdBy: adminId || null,
  });
}

export async function createStudioSession({
  file,
  roomType,
  colors,
  materials = [],
  region = 'full-wardrobe',
  notes = '',
  adminId = null,
}) {
  if (!file?.buffer?.length) throw new ApiError(400, 'Upload a room or furniture photograph first.');
  const room = resolveRoom(roomType);
  if (!room) throw new ApiError(400, 'Select a valid room type.');

  let parsedColors = DEFAULT_AI_COLORS;
  try {
    const raw =
      colors && typeof colors === 'object'
        ? colors
        : typeof colors === 'string'
          ? JSON.parse(colors)
          : DEFAULT_AI_COLORS;
    if (raw?.primary && raw?.secondary) parsedColors = raw;
  } catch {
    parsedColors = DEFAULT_AI_COLORS;
  }

  const materialIds = Array.isArray(materials)
    ? materials
    : typeof materials === 'string'
      ? JSON.parse(materials || '[]')
      : [];

  const originalImage = await aiVisualizerService.persistGeneratedImage(
    file.buffer.toString('base64'),
    file.mimetype || 'image/jpeg',
    { folder: 'ai', alt: file.originalname || 'Original studio upload' },
  );

  const prompt = buildInitialPrompt({
    room,
    colors: parsedColors,
    materials: materialIds,
    region,
    notes,
  });

  const imageUploadable = await toFile(file.buffer, file.originalname || 'room.png', {
    type: file.mimetype || 'image/png',
  });

  let images;
  let engine;
  try {
    ({ images, engine } = await runImageEdit({ imageUploadable, prompt, n: 1 }));
  } catch (error) {
    // Fallback to visualizer generate path
    const fallback = await aiVisualizerService.generateInteriorConcept({
      file,
      roomType,
      colors: parsedColors,
      notes: `${notes}\n${prompt}`.slice(0, 900),
      adminId,
    });
    images = [fallback.image];
    engine = fallback.engine;
  }

  const generation = await storeGenerationRecord({
    image: images[0],
    session: {
      title: `Studio · ${room.label}`,
      roomType: room.value,
      roomLabel: room.label,
      config: { colors: parsedColors },
    },
    instruction: 'Initial redesign',
    engine,
    adminId,
    sourceImage: originalImage,
  });

  const session = await AiStudioSession.create({
    title: `Studio · ${room.label}`,
    roomType: room.value,
    roomLabel: room.label,
    originalImage,
    activeVersionIndex: 0,
    versions: [
      {
        index: 0,
        image: images[0],
        instruction: 'Initial redesign',
        region,
        materials: materialIds,
        colors: parsedColors,
        prompt,
        engine,
        generationId: generation._id,
        status: 'ready',
      },
    ],
    chat: [
      {
        role: 'assistant',
        content:
          'Initial redesign ready. Select a region or material, or describe what to change next. Masked edits preserve unselected areas as closely as the model allows.',
        versionIndex: 0,
      },
    ],
    config: {
      colors: parsedColors,
      materials: materialIds,
      region,
      notes,
    },
    status: 'ready',
    createdBy: adminId,
  });

  return serializeSession(session);
}

export async function getStudioSession(id) {
  const session = await AiStudioSession.findById(id);
  if (!session) throw new ApiError(404, 'Studio session not found.');
  return serializeSession(session);
}

export async function listStudioSessions({ limit = 12 } = {}) {
  const items = await AiStudioSession.find({})
    .sort({ updatedAt: -1 })
    .limit(Math.min(Number(limit) || 12, 40));
  return items.map(serializeSession);
}

export async function editStudioSession({
  sessionId,
  instruction,
  region,
  materials,
  colors,
  maskBase64,
  n = 1,
  adminId = null,
}) {
  const session = await AiStudioSession.findById(sessionId);
  if (!session) throw new ApiError(404, 'Studio session not found.');
  if (!instruction?.trim()) throw new ApiError(400, 'Describe what you want to change.');

  const active = session.versions[session.activeVersionIndex];
  if (!active?.image?.src) throw new ApiError(400, 'No active design to edit.');

  const nextRegion = region || session.config?.region || 'custom-mask';
  const nextMaterials = Array.isArray(materials)
    ? materials
    : session.config?.materials || [];
  const nextColors = colors || session.config?.colors || {};

  const prompt = buildEditPrompt({
    instruction,
    room: { label: session.roomLabel || session.roomType },
    region: nextRegion,
    materials: nextMaterials,
    colors: nextColors,
    previousInstruction: active.instruction,
  });

  session.status = 'generating';
  session.chat.push({ role: 'user', content: instruction.trim() });
  await session.save();

  try {
    const imageUploadable = await mediaToUploadable(active.image, 'latest-design.png');
    const maskUploadable = maskBase64
      ? await base64ToUploadable(maskBase64, 'edit-mask.png')
      : null;

    // Also pass original as second reference image when GPT models support arrays.
    let imageField = imageUploadable;
    try {
      const originalUploadable = await mediaToUploadable(session.originalImage, 'original.png');
      if (isGptImageModel(env.openai.imageModel)) {
        imageField = [imageUploadable, originalUploadable];
      }
    } catch {
      imageField = imageUploadable;
    }

    const { images, engine } = await runImageEdit({
      imageUploadable: imageField,
      maskUploadable,
      prompt,
      n,
    });

    let maskImage;
    if (maskBase64) {
      maskImage = await aiVisualizerService.persistGeneratedImage(
        String(maskBase64).includes('base64,')
          ? String(maskBase64).split('base64,').pop()
          : maskBase64,
        'image/png',
        { folder: 'ai', alt: 'Edit mask' },
      );
    }

    const startIndex = session.versions.length;
    const newVersions = [];
    for (let i = 0; i < images.length; i += 1) {
      const generation = await storeGenerationRecord({
        image: images[i],
        session,
        instruction: instruction.trim(),
        engine,
        adminId,
        sourceImage: active.image,
      });
      newVersions.push({
        index: startIndex + i,
        image: images[i],
        maskImage,
        instruction: instruction.trim(),
        region: nextRegion,
        materials: nextMaterials,
        colors: nextColors,
        prompt,
        engine,
        generationId: generation._id,
        status: 'ready',
      });
    }

    session.versions.push(...newVersions);
    // Drop versions after previous active if user had undone (branching)
    // Already appending after full list; set active to first new variation
    session.activeVersionIndex = newVersions[0].index;
    session.config = {
      ...session.config,
      region: nextRegion,
      materials: nextMaterials,
      colors: nextColors,
    };
    session.status = 'ready';
    session.chat.push({
      role: 'assistant',
      content:
        images.length > 1
          ? `Generated ${images.length} variations. Active version updated. You can keep refining.`
          : 'Updated design from your instruction while using the latest image as reference.',
      versionIndex: session.activeVersionIndex,
    });
    await session.save();
    return serializeSession(session);
  } catch (error) {
    session.status = 'failed';
    session.chat.push({
      role: 'assistant',
      content: `Edit failed: ${error?.message || 'Unknown error'}. Try a clearer instruction or adjust the mask.`,
    });
    await session.save();
    throw new ApiError(502, error?.message || 'Studio edit failed.');
  }
}

export async function setStudioActiveVersion(sessionId, versionIndex) {
  const session = await AiStudioSession.findById(sessionId);
  if (!session) throw new ApiError(404, 'Studio session not found.');
  const idx = Number(versionIndex);
  if (!session.versions.some((item) => item.index === idx)) {
    throw new ApiError(400, 'Version not found in this session.');
  }
  session.activeVersionIndex = idx;
  await session.save();
  return serializeSession(session);
}
