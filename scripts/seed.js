import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function seed() {
  try {
    // Seed admin user
    const adminEmail = process.env.NUXT_ADMIN_EMAIL || process.env.ADMIN_EMAIL || 'danniflaire2009@gmail.com'
    const adminPassword = process.env.NUXT_ADMIN_PASSWORD || process.env.ADMIN_PASSWORD || 'danniflaire2009'
    const passwordHash = await bcrypt.hash(adminPassword, 12)

    await prisma.admin.upsert({
      where: { email: adminEmail.toLowerCase() },
      update: { passwordHash },
      create: {
        email: adminEmail.toLowerCase(),
        passwordHash,
      },
    })

    // Seed profile
    await prisma.profile.upsert({
      where: { id: 'default' },
      update: {},
      create: {
        id: 'default',
        displayName: 'Danni Flaire',
        professionalTitle: 'Software Engineer / AI Engineer',
        shortBio: 'Software Engineer and AI/ML Engineer focused on high-throughput distributed systems, modern interface architecture, and applied machine learning models.',
        about: 'I am Danni Flaire, a software engineer and AI/ML practitioner working at the intersection of robust backend infrastructure, intelligent systems, and ultra-refined user interfaces.\n\nMy engineering philosophy is rooted in restraint, performance, and deterministic behavior. I build systems where every abstraction is justified, every query is predictable, and every millisecond counts—from distributed training pipelines and low-latency inference endpoints to minimal, server-rendered web applications.\n\nI treat software development as an exact craft: zero visual noise, clean monochromatic design, resilient database models, and meticulous attention to accessibility, technical SEO, and developer ergonomics.',
        githubUrl: 'https://github.com/danni-flaire',
        linkedinUrl: 'https://linkedin.com/in/danniflaire',
        email: 'akinlabidaniel2009@gmail.com',
        available: true,
        availabilityLabel: 'Available for engineering roles & select contracts',
        // Hero page fields
        heroName: 'Danni Flaire',
        heroTitle: 'Software Engineer · AI Engineer',
        heroSummary: 'Building low-latency LLM systems, intelligent agent architectures, and resilient distributed backends with mathematical rigor and visual restraint.',
        focusPills: ['LLM Systems', 'AI Agents', 'Distributed Backends', 'Strict Schema Inference', 'Nuxt 4 / Vue 3'],
        heroButton1Label: 'Explore Projects',
        heroButton1Url: '/projects',
        heroButton2Label: 'Get in Touch',
        heroButton2Url: '/contact',
        heroButton3Label: 'GitHub',
        heroButton3Url: 'https://github.com/danni-flaire',
        heroImage1: '',
        heroImage2: '',
        // Contact page fields
        contactTitle: "Let's build something extraordinary.",
        contactSubtitle: 'Available for selected senior engineering roles, LLM systems architecture, and specialized technical contracts.',
      },
    })

    // Seed SEO settings
    await prisma.seoSettings.upsert({
      where: { id: 'default' },
      update: {},
      create: {
        id: 'default',
        homeTitle: 'Danni Flaire — Software Engineer & AI Engineer',
        homeDescription: 'Danni Flaire is a software engineer focused on AI engineering, LLM systems, machine learning and building practical software.',
        ogTitle: 'Danni Flaire — Software Engineer & AI Engineer',
        ogDescription: 'Danni Flaire is a software engineer focused on AI engineering, LLM systems, machine learning and building practical software.',
        canonicalUrl: 'https://danni-flaire.vercel.app',
        indexable: true,
        googleVerification: 'a6ec85b552cbf948',
        bingVerification: '',
      },
    })

    // Seed tools
    await prisma.tool.createMany({
      skipDuplicates: true,
      data: [
        {
          id: 'cmwqofofc0000jt08rn9o68ay',
          name: 'Fastapi',
          description: 'Used to build and deploy AI applications and backend',
          category: 'AI & Backend',
          websiteUrl: 'https://fastapi.tiangolo.com/',
          docsUrl: '',
          displayOrder: 0,
        },
        {
          id: 'cmwqokz9h0002jt08hyrh6ktd',
          name: 'VUE JS',
          description: 'Used for Optimized Client Side Interfaces',
          category: 'Frontend',
          websiteUrl: 'https://vuejs.org/',
          docsUrl: '',
          displayOrder: 1,
        },
      ],
    })

    // Seed projects
    await prisma.project.createMany({
      skipDuplicates: true,
      data: [
        {
          id: 'cmwqoji0p0001jt08ujmdqpaz',
          name: 'Meeting Action Summarizer',
          slug: 'meeting-action-summarizer',
          shortDescription: 'Turn unstructured meeting transcripts into deterministic JSON with AI',
          detailedDescription: 'Technical Specification\nA production-grade pipeline structured around strict schema validation and ultra-fast Groq hardware acceleration.\n\nInference Engine\nQwen (qwen/qwen3.8-27b) via Groq API\nOperates in Strict JSON Mode (`response_format: {\"type\": \"json_object\"}`) on Groq LPUs with a 2,048 token limit (`max_completion_tokens: 2048`).\n\nValidation Layer\nPydantic v2 Schema Enforcement\nStrict typing via MeetingInput and MeetingOutput data contracts.\n\nBackend Framework\nFastAPI asynchronous REST endpoint\nHigh-concurrency ASGI pipeline running on Uvicorn with auto-generated OpenAPI documentation.\n\nLatency Target\nSub-second extraction for standard 1,500-word transcripts\nEngineered for real-time executive summaries with zero queuing overhead.\n\nClient Architecture\nVue 3 Composition API + Tailwind CSS\nZero external UI component bloat. Clean reactive state management and native Fetch API streaming.',
          technologies: ['Python', 'FastAPI', 'VUEJS', 'JavaScript'],
          status: 'COMPLETED',
          liveUrl: 'https://meeting-action-summarizer.vercel.app/',
          githubUrl: 'https://github.com/danni-flaire/Meeting-Action-Summarizer',
          seoTitle: 'Meeting-Action-Summarizer',
          seoDescription: 'Turn unstructured meeting transcripts into deterministic JSON',
          featured: true,
          published: true,
        },
      ],
    })

    console.log('Database seeded successfully')
  } catch (error) {
    console.error('Error seeding database:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

seed()