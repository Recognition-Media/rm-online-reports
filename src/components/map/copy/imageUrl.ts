// Sanity CDN URL for a headshot uploaded in the "Interactive Map" tab (416px = 2x the 104px circle).
import { createImageUrlBuilder } from '@sanity/image-url'
import { projectId, dataset } from '@/sanity/config'
import type { CmsImage } from './types'

const builder = createImageUrlBuilder({ projectId, dataset })

export function cmsImageUrl(img: CmsImage): string | undefined {
  return img?.asset?._ref ? builder.image(img as { asset: { _ref: string } }).width(416).height(416).fit('crop').url() : undefined
}
