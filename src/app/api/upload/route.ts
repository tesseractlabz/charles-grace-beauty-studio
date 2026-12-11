import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { uploadStudioMedia } from "@/lib/cloudinary";

export async function POST(request: Request) {
  const admin = await requireAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Expected multipart/form-data file upload." },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "No media file provided." },
      { status: 400 }
    );
  }

  try {
    const result = await uploadStudioMedia(file);
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Unable to upload media file.",
      },
      { status: 400 }
    );
  }
}
