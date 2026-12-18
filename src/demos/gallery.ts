import type { GalleryImage } from '@/content/schema'

export type Picture = { url: string; caption?: string }

/** The pictures of the gallery that are there, in the order project.json lists them. */
export function galleryPictures(
  images: readonly GalleryImage[],
  urls: Record<string, string>,
): Picture[] {
  return images.flatMap((image) => {
    const { file, caption } =
      typeof image === 'string' ? { file: image, caption: undefined } : image
    const url = urls[file]
    return url ? [{ url, caption }] : []
  })
}
