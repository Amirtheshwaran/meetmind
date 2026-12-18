import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const ALLOWED_AUDIO_EXTS = new Set(['.webm', '.mp4', '.m4a', '.wav', '.ogg', '.mp3']);

function resolveSafeUploadPath(storagePath: string): string | null {
  if (!storagePath || storagePath.includes('\0') || path.isAbsolute(storagePath)) {
    return null;
  }
  const normalized = storagePath.replace(/\\/g, '/');
  if (normalized.split('/').some((part) => part === '..' || part === '')) {
    return null;
  }
  const ext = path.extname(normalized).toLowerCase();
  if (!ALLOWED_AUDIO_EXTS.has(ext)) {
    return null;
  }
  const uploadsRoot = path.resolve(process.cwd(), 'public', 'uploads');
  const target = path.resolve(uploadsRoot, normalized);
  if (!target.startsWith(uploadsRoot + path.sep)) {
    return null;
  }
  return target;
}

export async function PUT(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const meetingId = searchParams.get('meetingId');
    const storagePath = searchParams.get('storagePath');

    if (!meetingId || !storagePath) {
      return NextResponse.json({ error: 'Missing meetingId or storagePath' }, { status: 400 });
    }

    const targetFilePath = resolveSafeUploadPath(storagePath);
    if (!targetFilePath) {
      return NextResponse.json({ error: 'Invalid storagePath' }, { status: 400 });
    }

    const arrayBuffer = await req.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const targetDir = path.dirname(targetFilePath);

    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }

    fs.writeFileSync(targetFilePath, buffer);

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
