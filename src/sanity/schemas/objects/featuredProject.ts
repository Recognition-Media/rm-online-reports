import { defineType } from 'sanity'

export default defineType({
  name: 'featuredProject',
  title: 'Featured Project',
  type: 'object',
  fields: [
    { name: 'title', title: 'Title', type: 'string', validation: (r) => r.required() },
    { name: 'url', title: 'URL', type: 'url' },
    { name: 'image', title: 'Image', type: 'image', options: { hotspot: true } },
    // Anthem horizontal (6th Annual Anthem report): shown on the project cards
    { name: 'organization', title: 'Organization (Anthem)', type: 'string', hidden: ({ document }) => document?.property !== 'anthem' },
    { name: 'award', title: 'Award (Anthem)', type: 'string', options: { list: ['Gold', 'Silver', 'Bronze'], layout: 'radio' }, hidden: ({ document }) => document?.property !== 'anthem' },
    { name: 'category', title: 'Category (Anthem)', type: 'string', description: 'e.g. "Product"', hidden: ({ document }) => document?.property !== 'anthem' },
  ],
})
