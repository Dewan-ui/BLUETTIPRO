
import { google } from 'googleapis';

export async function getSheetsClient() {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const rawKey = process.env.GOOGLE_PRIVATE_KEY;

  if (!email || !rawKey) {
    throw new Error('Missing Google Service Account credentials in environment variables.');
  }

  // Handle various formats of the private key (literal newlines vs escaped)
  const privateKey = rawKey
    .replace(/\\n/g, '\n')
    .replace(/"/g, '') // Remove accidental quotes from env injection
    .trim();

  try {
    const auth = new google.auth.JWT(
      email,
      undefined,
      privateKey,
      ['https://www.googleapis.com/auth/spreadsheets.readonly']
    );

    return google.sheets({ version: 'v4', auth });
  } catch (error) {
    console.error('Failed to initialize Google Sheets Auth:', error);
    throw error;
  }
}
