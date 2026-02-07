import { ImageResponse } from 'next/og'
import { createClient } from '@supabase/supabase-js'

export const runtime = 'edge'

export const alt = 'Portfolio'
export const size = {
    width: 1200,
    height: 630,
}
export const contentType = 'image/png'

function getSupabaseClient() {
    return createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params
    const supabase = getSupabaseClient()

    const { data: profile } = await supabase
        .from('profiles')
        .select('raw_json')
        .eq('slug', slug)
        .single()

    const data = profile?.raw_json || {}
    const name = data.full_name || 'OwnFolio User'
    const headline = data.headline || 'Portfolio'

    return new ImageResponse(
        (
            <div
                style={{
                    height: '100%',
                    width: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: '#09090b',
                    color: 'white',
                    fontFamily: 'sans-serif',
                    position: 'relative',
                    overflow: 'hidden',
                }}
            >
                {/* Mesh Gradient Background */}
                <svg
                    style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                    }}
                    viewBox="0 0 1200 630"
                    preserveAspectRatio="none"
                >
                    <defs>
                        <radialGradient id="g1" cx="20%" cy="30%" r="50%">
                            <stop offset="0%" stopColor="rgba(139,92,246,0.25)" />
                            <stop offset="100%" stopColor="rgba(9,9,11,0)" />
                        </radialGradient>
                        <radialGradient id="g2" cx="80%" cy="70%" r="50%">
                            <stop offset="0%" stopColor="rgba(59,130,246,0.2)" />
                            <stop offset="100%" stopColor="rgba(9,9,11,0)" />
                        </radialGradient>
                        <radialGradient id="g3" cx="60%" cy="20%" r="40%">
                            <stop offset="0%" stopColor="rgba(236,72,153,0.15)" />
                            <stop offset="100%" stopColor="rgba(9,9,11,0)" />
                        </radialGradient>
                        <radialGradient id="g4" cx="10%" cy="80%" r="45%">
                            <stop offset="0%" stopColor="rgba(34,211,238,0.12)" />
                            <stop offset="100%" stopColor="rgba(9,9,11,0)" />
                        </radialGradient>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#g1)" />
                    <rect width="100%" height="100%" fill="url(#g2)" />
                    <rect width="100%" height="100%" fill="url(#g3)" />
                    <rect width="100%" height="100%" fill="url(#g4)" />
                </svg>

                {/* Grid Pattern Overlay */}
                <div
                    style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundImage: `linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)`,
                        backgroundSize: '60px 60px',
                    }}
                />

                {/* Content */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 10, padding: '40px' }}>
                    {/* Name - Large & Bold */}
                    <h1
                        style={{
                            fontSize: 88,
                            fontWeight: 900,
                            textAlign: 'center',
                            marginBottom: 16,
                            background: 'linear-gradient(135deg, #fff 0%, #e4e4e7 50%, #a1a1aa 100%)',
                            backgroundClip: 'text',
                            color: 'transparent',
                            letterSpacing: '-2px',
                            lineHeight: 1.1,
                        }}
                    >
                        {name}
                    </h1>

                    {/* Headline */}
                    <p
                        style={{
                            fontSize: 32,
                            textAlign: 'center',
                            color: '#a1a1aa',
                            maxWidth: '900px',
                            marginBottom: 50,
                            fontWeight: 500,
                        }}
                    >
                        {headline}
                    </p>

                    {/* CTA Button */}
                    <div
                        style={{
                            background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
                            color: 'white',
                            padding: '18px 56px',
                            borderRadius: '14px',
                            fontSize: 26,
                            fontWeight: 700,
                            display: 'flex',
                            alignItems: 'center',
                            boxShadow: '0 12px 40px rgba(139,92,246,0.4), 0 4px 12px rgba(0,0,0,0.3)',
                            border: '1px solid rgba(255,255,255,0.1)',
                        }}
                    >
                        View Portfolio →
                    </div>
                </div>

                {/* Powered by OwnFolio Badge - Bottom Right */}
                <div
                    style={{
                        position: 'absolute',
                        bottom: 30,
                        right: 40,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: '12px 20px',
                        borderRadius: '10px',
                        background: 'rgba(255,255,255,0.05)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        backdropFilter: 'blur(10px)',
                    }}
                >
                    <div
                        style={{
                            width: 28,
                            height: 28,
                            borderRadius: '8px',
                            background: 'linear-gradient(135deg, #8b5cf6 0%, #3b82f6 100%)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 14,
                            fontWeight: 700,
                        }}
                    >
                        O
                    </div>
                    <span style={{ color: '#71717a', fontSize: 16, fontWeight: 500 }}>
                        Powered by <span style={{ color: '#a1a1aa', fontWeight: 600 }}>OwnFolio</span>
                    </span>
                </div>
            </div>
        ),
        {
            ...size,
        }
    )
}
