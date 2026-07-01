/*
 * Copyright 2026 Clancig FullstackWeb
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { verifyCourseOwnership } from '@/lib/auth/ownership';
import { getCoursesCollection } from '@/lib/mongodb/collections';

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

// Generate random 8-character alphanumeric code
function generateJoinCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Removed confusing chars like 0, O, 1, I
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

// POST /api/courses/[id]/join-code - Generate or regenerate join code
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const courseId = new ObjectId(id);
    const userId = session.user.id;

    const isOwner = await verifyCourseOwnership(courseId, userId);
    if (!isOwner) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const coursesCollection = await getCoursesCollection();

    // Generate unique code
    let joinCode: string;
    let isUnique = false;

    while (!isUnique) {
      joinCode = generateJoinCode();
      const existing = await coursesCollection.findOne({ joinCode });
      if (!existing) {
        isUnique = true;
      }
    }

    // Calculate expiration date (2 hours from now)
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 2);

    // Update course with new join code and enable join requests
    await coursesCollection.updateOne(
      { _id: courseId },
      {
        $set: {
          joinCode: joinCode!,
          joinCodeExpiresAt: expiresAt,
          allowJoinRequests: true
        }
      }
    );

    return NextResponse.json({ joinCode: joinCode!, joinCodeExpiresAt: expiresAt.toISOString() });
  } catch (error) {
    console.error('Error generating join code:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE /api/courses/[id]/join-code - Disable join requests
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const courseId = new ObjectId(id);
    const userId = session.user.id;

    const isOwner = await verifyCourseOwnership(courseId, userId);
    if (!isOwner) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const coursesCollection = await getCoursesCollection();

    // Disable join requests and remove expiration
    await coursesCollection.updateOne(
      { _id: courseId },
      { 
        $set: { allowJoinRequests: false },
        $unset: { joinCodeExpiresAt: "" }
      }
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error disabling join requests:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
