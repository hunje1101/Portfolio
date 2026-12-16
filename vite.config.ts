import { defineConfig, type Plugin } from 'vite'
import path from 'path'
import fs from 'fs'
import { projectSlug } from './src/content/slug'

/**
 * After build, writes dist/<slug>/index.html for every project (and /about), so
 * eunjeheo.com/handz-up loads directly (status 200) with that project's title and
 * link-preview tags. dist/404.html catches any other path.
 */
function projectPages(): Plugin {
  const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
  let dist = path.resolve(__dirname, 'dist')
  return {
    name: 'project-pages',
    apply: 'build',
    configResolved(config) { dist = path.resolve(config.root, config.build.outDir) },
    closeBundle() {
      const indexPath = path.join(dist, 'index.html')
      if (!fs.existsSync(indexPath)) return
      const html = fs.readFileSync(indexPath, 'utf8')
      const domain = fs.readFileSync(path.resolve(__dirname, 'public/CNAME'), 'utf8').trim()
      const write = (slug: string, title: string, description: string, image?: string) => {
        const tags = [
          `<meta property="og:title" content="${esc(title)}" />`,
          `<meta property="og:url" content="https://${domain}/${slug}" />`,
          description && `<meta name="description" content="${esc(description)}" />`,
          description && `<meta property="og:description" content="${esc(description)}" />`,
          image && `<meta property="og:image" content="https://${domain}/${slug}/${image}" />`,
          image && `<meta name="twitter:card" content="summary_large_image" />`,
        ].filter(Boolean).join('\n    ')
        const page = html
          .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
          .replace('</head>', `  ${tags}\n  </head>`)
        fs.mkdirSync(path.join(dist, slug), { recursive: true })
        fs.writeFileSync(path.join(dist, slug, 'index.html'), page)
      }

      const root = path.resolve(__dirname, 'src/content/projects')
      for (const folder of fs.readdirSync(root)) {
        if (!/^\d/.test(folder)) continue
        const metaPath = path.join(root, folder, 'meta.json')
        if (!fs.existsSync(metaPath)) continue
        const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'))
        const slug = projectSlug(folder, meta.slug)
        const overview: string = meta.overview_en || meta.overview || ''
        const description = (overview.split('\n').find(l => l.trim() && !/^\*\*.*\*\*$/.test(l.trim())) ?? '')
          .replace(/\*\*/g, '').trim().split(/(?<=\.)\s/)[0]
        const thumb = fs.readdirSync(path.join(root, folder)).find(f => /^thumb\.(jpe?g|png|webp)$/i.test(f))
        let image: string | undefined
        if (thumb) {
          image = 'og' + path.extname(thumb).toLowerCase()
          fs.mkdirSync(path.join(dist, slug), { recursive: true })
          fs.copyFileSync(path.join(root, folder, thumb), path.join(dist, slug, image))
        }
        // skip stubs like "-" or "DOWNTOWN." that make a poor preview line
        write(slug, `${meta.projectName} — EUNJE HEO`, description.length >= 20 ? description : '', image)
      }
      write('about', 'About — EUNJE HEO', '')
      fs.copyFileSync(indexPath, path.join(dist, '404.html'))
    },
  }
}
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [
    // The React and Tailwind plugins are both required for Make, even if
    // Tailwind is not being actively used – do not remove them
    react(),
    tailwindcss(),
    projectPages(),
  ],
  resolve: {
    alias: {
      // Alias @ to the src directory
      '@': path.resolve(__dirname, './src'),
    },
  },

  // File types to support raw imports. Never add .css, .tsx, or .ts files to this.
  assetsInclude: ['**/*.svg', '**/*.csv', '**/*.mp4', '**/*.webm', '**/*.mov'],
})
