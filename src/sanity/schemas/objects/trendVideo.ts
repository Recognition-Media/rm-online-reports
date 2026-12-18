import { defineType } from 'sanity'

// Historically this schema was video-only. It now also carries static
// image standouts (e.g. the IKEA Catalogue / Norlys / OK App treatments
// on Nordics Trends 02–03), so `sourceType` can be `image` with a
// click-through link. Keeping the type name `trendVideo` avoids
// migrating existing published content.
export default defineType({
  name: 'trendVideo',
  title: 'Standout Media',
  type: 'object',
  fields: [
    {
      name: 'sourceType',
      title: 'Media Source',
      type: 'string',
      options: {
        list: [
          { title: 'Upload (video)', value: 'upload' },
          { title: 'YouTube', value: 'youtube' },
          { title: 'Image + Link', value: 'image' },
        ],
        layout: 'radio',
      },
      initialValue: 'upload',
      validation: (r) => r.required(),
    },
    {
      name: 'videoFile',
      title: 'Video File',
      type: 'file',
      options: { accept: 'video/*' },
      hidden: ({ parent }) => parent?.sourceType !== 'upload',
    },
    {
      name: 'youtubeUrl',
      title: 'YouTube URL',
      type: 'url',
      description: 'e.g. https://www.youtube.com/watch?v=...',
      hidden: ({ parent }) => parent?.sourceType !== 'youtube',
    },
    {
      name: 'image',
      title: 'Image',
      type: 'image',
      options: { hotspot: true },
      description: 'Static image used in place of a video. Clicking it opens the link below in a new tab.',
      hidden: ({ parent }) => parent?.sourceType !== 'image',
    },
    {
      name: 'linkUrl',
      title: 'Click-Through URL',
      type: 'url',
      description: 'Destination when the image is clicked (e.g. project case study page). Anthem reports: also a link under an uploaded video (e.g. the full series on YouTube).',
      // Anthem horizontal also shows it as a link under an uploaded video (2026-12-17).
      hidden: ({ parent, document }) => parent?.sourceType !== 'image' && document?.property !== 'anthem',
    },
    {
      name: 'linkedInUrl',
      title: 'LinkedIn URL (Anthem)',
      type: 'url',
      description: 'Links the person’s name under the video to their LinkedIn.',
      hidden: ({ document }) => document?.property !== 'anthem',
    },
    {
      name: 'episodeUrl',
      title: 'Full Episode URL (Anthem)',
      type: 'url',
      description: 'Links the round label badge on the video (e.g. the full Judges’ Table episode on YouTube).',
      hidden: ({ document }) => document?.property !== 'anthem',
    },
    {
      name: 'linkLabel',
      title: 'Link Text (Anthem)',
      type: 'string',
      description: 'e.g. "Watch the full series on YouTube". Shown with the Click-Through URL under the video.',
      hidden: ({ document }) => document?.property !== 'anthem',
    },
    {
      // Anthem horizontal: the cause area of the person / project — picks the cause sticker on the video's corner.
      name: 'cause',
      title: 'Cause Area (Anthem)',
      type: 'string',
      options: { list: [
        { title: 'Belonging & Inclusion', value: 'diversity' },
        { title: 'Education, Art & Culture', value: 'education' },
        { title: 'Health', value: 'health' },
        { title: 'Human & Civil Rights', value: 'human-rights' },
        { title: 'Humanitarian Action & Services', value: 'humanitarian' },
        { title: 'Sustainability, Environment & Climate', value: 'sustainability' },
        { title: 'Technology', value: 'technology' },
      ] },
      description: 'Shows that cause’s sticker on the video. Leave empty for no sticker.',
      hidden: ({ document }) => document?.property !== 'anthem',
    },
    {
      // Anthem horizontal (6th Annual Anthem report): the still shown with the play button before the clip starts.
      name: 'poster',
      title: 'Still Image (Anthem)',
      type: 'image',
      description: 'Shown with the play button before the video starts. Optional.',
      hidden: ({ parent, document }) => parent?.sourceType !== 'upload' || document?.property !== 'anthem',
    },
    {
      name: 'aspectRatio',
      title: 'Aspect Ratio',
      type: 'string',
      options: { list: ['9:16', '16:9', '1:1'], layout: 'radio' },
      initialValue: '16:9',
      validation: (r) => r.required(),
    },
    {
      name: 'name',
      title: 'Name',
      type: 'string',
      validation: (r) => r.required(),
    },
    {
      name: 'title',
      title: 'Title',
      type: 'string',
      description: 'Optional — speaker title, project subtitle, or short caption',
    },
    {
      name: 'description',
      title: 'Description',
      type: 'string',
      description: 'Optional — short context about the media',
    },
  ],
})
