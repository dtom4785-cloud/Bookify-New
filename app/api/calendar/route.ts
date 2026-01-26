import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { google } from "googleapis";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
    const cookieStore = await cookies()

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                get(name: string) {
                    return cookieStore.get(name)?.value
                },
            },
        }
    )

    const { data: { session } } = await supabase.auth.getSession();

    if (!session || !session.provider_token) {
        // If we don't have a provider token, we can't fetch calendar.
        // Mock for now or return error?
        // Since the user asked for "ACTUAL" import, we should try.
        // If missing, we might need to tell user to re-login.
        return NextResponse.json({ error: "No Google Token found. Please re-login." }, { status: 401 });
    }

    try {
        const oauth2Client = new google.auth.OAuth2();
        oauth2Client.setCredentials({ access_token: session.provider_token });

        const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

        const response = await calendar.events.list({
            calendarId: 'primary',
            timeMin: (new Date()).toISOString(),
            maxResults: 20,
            singleEvents: true,
            orderBy: 'startTime',
        });

        const events = response.data.items?.map(event => ({
            id: event.id,
            title: event.summary,
            start: event.start?.dateTime || event.start?.date,
            end: event.end?.dateTime || event.end?.date,
            status: event.status,
            link: event.htmlLink
        })) || [];

        return NextResponse.json({ events });

    } catch (error: any) {
        console.error("Google Calendar API Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
