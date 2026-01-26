import Link from 'next/link'

export default function AuthCodeError() {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-background text-foreground">
            <div className="w-full max-w-md p-8 space-y-6 bg-white dark:bg-zinc-900 rounded-xl border border-black/10 dark:border-white/10 shadow-xl">
                <h1 className="text-2xl font-bold text-red-500">Authentication Error</h1>
                <p className="text-sm text-muted-foreground">
                    There was an error verifying your login code. This can happen if the link has expired or has already been used.
                </p>
                <Link
                    href="/login"
                    className="block w-full text-center px-4 py-2 bg-black text-white dark:bg-white dark:text-black rounded-lg hover:opacity-90 transition-opacity"
                >
                    Return to Login
                </Link>
            </div>
        </div>
    )
}
