// lib/google-auth.ts - Persistent Google Authentication
import { google } from 'googleapis';

// Store tokens in memory (in production, use database)
let cachedTokens: any = null;

export async function getGoogleAuth() {
    const oauth2Client = new google.auth.OAuth2(
        process.env.GOOGLE_CLIENT_ID,
        process.env.GOOGLE_CLIENT_SECRET,
        `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/google/callback`
    );

    // If we have cached tokens, use them
    if (cachedTokens) {
        oauth2Client.setCredentials(cachedTokens);
        return oauth2Client;
    }

    return oauth2Client;
}

export function setGoogleTokens(tokens: any) {
    cachedTokens = tokens;
}

export function getAuthUrl() {
    const oauth2Client = new google.auth.OAuth2(
        process.env.GOOGLE_CLIENT_ID,
        process.env.GOOGLE_CLIENT_SECRET,
        `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/google/callback`
    );

    const scopes = [
        'https://www.googleapis.com/auth/spreadsheets',
        'https://www.googleapis.com/auth/userinfo.email'
    ];

    return oauth2Client.generateAuthUrl({
        access_type: 'offline',
        scope: scopes,
        prompt: 'consent' // Force to get refresh token
    });
}

export async function getTokensFromCode(code: string) {
    const oauth2Client = new google.auth.OAuth2(
        process.env.GOOGLE_CLIENT_ID,
        process.env.GOOGLE_CLIENT_SECRET,
        `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/google/callback`
    );

    const { tokens } = await oauth2Client.getToken(code);
    setGoogleTokens(tokens);
    return tokens;
}
