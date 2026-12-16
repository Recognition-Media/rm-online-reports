import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { DynamoDBDocumentClient, PutCommand } from '@aws-sdk/lib-dynamodb'
import { randomUUID } from 'crypto'

const ddbClient = new DynamoDBClient({ region: process.env.AWS_REGION || 'us-east-1' })
const docClient = DynamoDBDocumentClient.from(ddbClient)
const TABLE_NAME = process.env.DYNAMODB_TABLE_NAME || 'webby-report-signups'

const CIO_SITE_ID = process.env.CUSTOMERIO_SITE_ID
const CIO_API_KEY = process.env.CUSTOMERIO_API_KEY
const CIO_TRACK_URL = 'https://track.customer.io/api/v2/entity'

export const ALLOWED_ORIGINS = [
  'https://reports.webbyawards.com',
  'https://reports.anthemawards.com',
  'https://reports.lovieawards.com',
  'https://reports.tellyawards.com',
  'https://reports.communicatorawards.com',
  'http://localhost:3000',
  'http://localhost:3001',
]

const PROPERTY_DISPLAY_NAMES = {
  webby: 'Webby Awards',
  anthem: 'Anthem Awards',
  lovie: 'Lovie Awards',
  telly: 'Telly Awards',
  communicator: 'Communicator Awards',
}

export function corsHeaders(origin) {
  const allowed = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0]
  return {
    'Access-Control-Allow-Origin': allowed,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  }
}

function response(statusCode, body, origin) {
  return {
    statusCode,
    headers: { 'Content-Type': 'application/json', ...corsHeaders(origin) },
    body: JSON.stringify(body),
  }
}

export function buildIdentifyPayload({ cioIdentity, property, consented, consentedAt }) {
  return {
    type: 'person',
    identifiers: { email: cioIdentity.email },
    action: 'identify',
    attributes: {
      firstName: cioIdentity.firstName || '',
      lastName: cioIdentity.lastName || '',
      organizationName: cioIdentity.company || '',
      job_title: cioIdentity.jobTitle || '',
      property: property || '',
      consented: consented === true,
      consentedAt: consentedAt || '',
    },
  }
}

export function buildEventPayload({ cioIdentity, property, reportSlug, reportTitle, specifier, privateLink, shareLink }) {
  return {
    type: 'person',
    identifiers: { email: cioIdentity.email },
    action: 'event',
    name: 'form_submitted',
    attributes: {
      reportSlug: reportSlug || '',
      reportTitle: reportTitle || '',
      propertyName: PROPERTY_DISPLAY_NAMES[property] || '',
      source: reportTitle || '',
      specifier: specifier || '',
      // Links for the triggered emails: privateLink carries the gate
      // bypass so the recipient lands straight in the report without
      // filling the form again, shareLink is the plain URL so anyone they
      // forward it to still hits the gate and becomes a new lead.
      privateLink: privateLink || '',
      shareLink: shareLink || '',
    },
  }
}

export async function syncToCustomerIo({ cioIdentity, property, reportSlug, reportTitle, consented, consentedAt, specifier, privateLink, shareLink }) {
  if (!cioIdentity?.email) return

  if (!CIO_SITE_ID || !CIO_API_KEY) {
    console.warn('Customer.io sync skipped: CUSTOMERIO_SITE_ID/CUSTOMERIO_API_KEY not configured')
    return
  }

  const authHeader = 'Basic ' + Buffer.from(`${CIO_SITE_ID}:${CIO_API_KEY}`).toString('base64')
  const payloads = [
    buildIdentifyPayload({ cioIdentity, property, consented, consentedAt }),
    buildEventPayload({ cioIdentity, property, reportSlug, reportTitle, specifier, privateLink, shareLink }),
  ]

  for (const payload of payloads) {
    try {
      const res = await fetch(CIO_TRACK_URL, {
        method: 'POST',
        headers: { Authorization: authHeader, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!res.ok) {
        console.error('Customer.io sync failed', res.status, await res.text())
      }
    } catch (err) {
      console.error('Customer.io sync error', err)
    }
  }
}

export async function handler(event) {
  const origin = event.headers?.origin || ''
  const method = event.requestContext?.http?.method || event.httpMethod
  const path = event.requestContext?.http?.path || event.rawPath || ''

  if (method === 'OPTIONS') {
    return response(200, {}, origin)
  }

  try {
    if (method === 'POST' && path.endsWith('/signup')) {
      const body = JSON.parse(event.body || '{}')
      const { reportSlug, reportTitle, property, formData, cioIdentity, consented, consentedAt, specifier, privateLink, shareLink } = body

      if (!reportSlug || !formData) {
        return response(400, { error: 'Missing required fields' }, origin)
      }

      await docClient.send(new PutCommand({
        TableName: TABLE_NAME,
        Item: {
          id: randomUUID(),
          reportSlug,
          formData,
          consented: consented === true,
          consentedAt: consentedAt || null,
          timestamp: new Date().toISOString(),
          ip: event.headers?.['x-forwarded-for'] || 'unknown',
          userAgent: event.headers?.['user-agent'] || 'unknown',
        },
      }))

      await syncToCustomerIo({ cioIdentity, property, reportSlug, reportTitle, consented, consentedAt, specifier, privateLink, shareLink })

      return response(200, { success: true }, origin)
    }

    // The public GET /signups (list every sign-up) and DELETE /signup routes were removed 2026-12-04:
    // they had no login and exposed sign-up personal data. Their API Gateway routes are deleted too.
    // Need a list? Customer.io, or ask for a DynamoDB export.

    return response(404, { error: 'Not found' }, origin)
  } catch (err) {
    console.error('Lambda error:', err)
    return response(500, { error: 'Internal server error' }, origin)
  }
}
