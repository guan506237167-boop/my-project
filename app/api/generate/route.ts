import { NextResponse } from "next/server"

export const runtime = "nodejs"

type OpenRouterImage = {
  type?: string
  image_url?: { url?: string }
}

type OpenRouterMessage = {
  content?: string | Array<{ type?: string; text?: string; image_url?: { url?: string } }>
  images?: OpenRouterImage[]
}

type OpenRouterChatCompletion = {
  choices?: Array<{
    message?: OpenRouterMessage
  }>
}

function getFirstImageUrl(message: OpenRouterMessage | undefined): string | null {
  if (!message) return null

  const fromImages = message.images?.find((img) => img.image_url?.url)?.image_url?.url
  if (fromImages) return fromImages

  if (Array.isArray(message.content)) {
    const fromContent = message.content.find((c) => c.type === "image_url" && c.image_url?.url)?.image_url?.url
    if (fromContent) return fromContent
  }

  return null
}

function getText(message: OpenRouterMessage | undefined): string | null {
  if (!message) return null
  if (typeof message.content === "string") return message.content
  if (Array.isArray(message.content)) return message.content.map((c) => c.text).filter(Boolean).join("\n") || null
  return null
}

export async function POST(request: Request) {
  const apiKey = process.env.OPENROUTER_API_KEY
  if (!apiKey) {
    return NextResponse.json({ error: "Missing OPENROUTER_API_KEY" }, { status: 500 })
  }

  let formData: FormData
  try {
    formData = await request.formData()
  } catch {
    return NextResponse.json({ error: "Expected multipart/form-data" }, { status: 400 })
  }

  const prompt = formData.get("prompt")
  const image = formData.get("image")

  if (typeof prompt !== "string" || !prompt.trim()) {
    return NextResponse.json({ error: "Missing prompt" }, { status: 400 })
  }
  if (!(image instanceof File)) {
    return NextResponse.json({ error: "Missing image file" }, { status: 400 })
  }

  if (image.size > 10 * 1024 * 1024) {
    return NextResponse.json({ error: "Image too large (max 10MB)" }, { status: 400 })
  }

  const arrayBuffer = await image.arrayBuffer()
  const base64 = Buffer.from(arrayBuffer).toString("base64")
  const dataUrl = `data:${image.type || "application/octet-stream"};base64,${base64}`

  const siteUrl = process.env.OPENROUTER_SITE_URL || "http://localhost:3000"
  const title = process.env.OPENROUTER_APP_NAME || "img-editor-clone"

  const upstream = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": siteUrl,
      "X-Title": title,
    },
    body: JSON.stringify({
      model: "google/gemini-2.5-flash-image",
      modalities: ["image", "text"],
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: prompt.trim() },
            { type: "image_url", image_url: { url: dataUrl } },
          ],
        },
      ],
    }),
  })

  if (!upstream.ok) {
    const details = await upstream.text().catch(() => "")
    return NextResponse.json(
      { error: "Upstream request failed", status: upstream.status, details: details.slice(0, 2000) },
      { status: 502 },
    )
  }

  const completion = (await upstream.json()) as OpenRouterChatCompletion
  const message = completion.choices?.[0]?.message
  const imageUrl = getFirstImageUrl(message)
  const text = getText(message)

  if (!imageUrl) {
    return NextResponse.json({ error: "No image returned from model", text }, { status: 502 })
  }

  return NextResponse.json({ imageUrl, text })
}

