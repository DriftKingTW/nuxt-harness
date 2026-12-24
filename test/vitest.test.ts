import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { agentsMap, ciBudget, commitScopes, conversationalCopy, ellipsisCopy, fillerCopy, localeKeyParity, longCopy, missingLocaleKeys, rawMotionValues, rawPaletteColours, rawRadiusValues, reducedMotionReset, transitionNames, unmarkedHeadings } from '../src/vitest.js'

function project(files: Record<string, string>) {
  const root = mkdtempSync(join(tmpdir(), 'nuxt-harness-'))
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(join(root, path, '..'), { recursive: true })
    writeFileSync(join(root, path), content)
  }
  return root
}

describe('localeKeyParity', () => {
  it('lists keys missing from any locale file, nested ones included', () => {
    const dir = join(project({
      'locales/en.json': JSON.stringify({ a: 'A', nav: { home: 'Home', about: 'About' } }),
      'locales/zh-TW.json': JSON.stringify({ a: '甲', nav: { home: '首頁' }, extra: '多' }),
    }), 'locales')
    expect(localeKeyParity({ dir }).offenders).toEqual(['en.json: extra', 'zh-TW.json: nav.about'])
  })

  it('refuses an empty folder rather than passing', () => {
    const dir = join(project({ 'locales/.keep': '' }), 'locales')
    expect(() => localeKeyParity({ dir })).toThrow('No locale files')
  })
})

describe('missingLocaleKeys', () => {
  it('lists each key a locale file lacks', () => {
    const dir = join(project({
      'locales/en.json': JSON.stringify({ errors: { not_found: 'Not found', conflict: 'Conflict' } }),
      'locales/zh-TW.json': JSON.stringify({ errors: { not_found: '找不到' } }),
    }), 'locales')
    expect(missingLocaleKeys(['errors.not_found', 'errors.conflict'], { dir }).offenders).toEqual(['zh-TW.json: errors.conflict'])
  })

  it('refuses an empty key list rather than passing', () => {
    expect(() => missingLocaleKeys([])).toThrow('got no keys')
  })
})

describe('conversationalCopy', () => {
  const file = join(project({
    'zh-TW.json': JSON.stringify({
      status: { startAs: '新增時選錯了？改成', moveTo: '改為', confirm: '確定刪除？' },
      reset: { confirm: '確定要還原成預設嗎？' },
      empty: { shops: '還沒有店家，先新增一間吧', greeting: '今天也來一碗吧' },
    }),
  }), 'zh-TW.json')

  it('lists messages that speak, with their text', () => {
    expect(conversationalCopy({ file, allowKeys: ['empty.greeting'] }).offenders).toEqual([
      `${file}: status.startAs "新增時選錯了？改成"`,
      `${file}: reset.confirm "確定要還原成預設嗎？"`,
      `${file}: empty.shops "還沒有店家，先新增一間吧"`,
    ])
  })

  it('lists allowed keys that no longer speak, or are gone, so the list only shrinks', () => {
    expect(conversationalCopy({ file, allowKeys: ['status.startAs', 'reset.confirm', 'empty.shops', 'empty.greeting', 'status.moveTo', 'gone'] }).offenders).toEqual([
      'allowKeys: status.moveTo (no spoken wording: remove it)',
      'allowKeys: gone (no spoken wording: remove it)',
    ])
  })

  it('refuses a file without messages rather than passing', () => {
    expect(() => conversationalCopy({ file: join(project({ 'zh-TW.json': '{}' }), 'zh-TW.json') })).toThrow('No messages')
  })
})

describe('ellipsisCopy', () => {
  const file = join(project({
    'zh-TW.json': JSON.stringify({
      merge: { start: '合併…', more: 'More...' },
      loading: '載入中…', uploading: '上傳中 {done}/{total}…', locating: '正在取得位置…',
      search: '搜尋車名、型號、品牌…', places: '活動, 機場…', plain: '合併',
    }),
  }), 'zh-TW.json')

  it('lists labels ending in an ellipsis that are not progress or a list', () => {
    expect(ellipsisCopy({ file }).offenders).toEqual([`${file}: merge.start "合併…"`, `${file}: merge.more "More..."`])
  })

  it('lists allowed keys that no longer end in an ellipsis, or are gone', () => {
    expect(ellipsisCopy({ file, allowKeys: ['merge.start', 'merge.more', 'plain', 'gone'] }).offenders).toEqual([
      'allowKeys: plain (no ellipsis: remove it)',
      'allowKeys: gone (no ellipsis: remove it)',
    ])
  })
})

describe('fillerCopy', () => {
  const file = join(project({
    'en.json': JSON.stringify({
      saved: 'Saved successfully', name: 'Please enter a name', help: 'Click here for help',
      ok: 'Saved', pleased: 'Pleased', simple: 'Simply drag it',
    }),
  }), 'en.json')

  it('lists messages with filler words, whole words only', () => {
    expect(fillerCopy({ file, allowKeys: ['simple'] }).offenders).toEqual([
      `${file}: saved "Saved successfully"`,
      `${file}: name "Please enter a name"`,
      `${file}: help "Click here for help"`,
    ])
  })

  it('lists allowed keys without filler, or gone', () => {
    expect(fillerCopy({ file, allowKeys: ['saved', 'name', 'help', 'simple', 'ok', 'gone'] }).offenders).toEqual([
      'allowKeys: ok (no filler: remove it)',
      'allowKeys: gone (no filler: remove it)',
    ])
  })
})

describe('longCopy', () => {
  const file = join(project({
    'zh-TW.json': JSON.stringify({
      a: { short: '短說明', hint: '這是一段超過十個字的說明文字' },
      b: { count: '共 {count} 件，{amount} 元', allowed: '允許的長說明文字超過十個字' },
    }),
  }), 'zh-TW.json')

  it('lists long messages, counting a placeholder as one character', () => {
    expect(longCopy({ file, maxChars: 10, allowKeys: ['b.allowed'] }).offenders).toEqual([`${file}: a.hint (14 characters)`])
  })

  it('lists allowed keys that are short or gone, so the list only shrinks', () => {
    expect(longCopy({ file, maxChars: 10, allowKeys: ['a.hint', 'b.allowed', 'a.short', 'gone'] }).offenders).toEqual([
      'allowKeys: a.short (not over 10 characters: remove it)',
      'allowKeys: gone (not over 10 characters: remove it)',
    ])
  })

  it('refuses a file without messages rather than passing', () => {
    expect(() => longCopy({ file: join(project({ 'en.json': '{}' }), 'en.json') })).toThrow('No messages')
  })
})

describe('unmarkedHeadings', () => {
  const file = join(project({
    'zh-TW.json': JSON.stringify({
      list: { title: '把所有收藏整理在同一個清單裡', heading: '把所有收藏\u200B整理在\u200B同一個清單裡', hint: '把所有收藏整理在同一個清單裡' },
      short: { title: '收藏清單' },
      count: { title: '共 {count} 件收藏，{amount} 元' },
      allowed: { title: '這是一個刻意不標記的長標題文字' },
    }),
  }), 'zh-TW.json')

  it('lists long headings without a mark, counting a placeholder as one character', () => {
    expect(unmarkedHeadings({ file, maxChars: 10, allowKeys: ['allowed.title'] }).offenders).toEqual([
      `${file}: list.title (14 characters, no break mark)`,
      `${file}: count.title (11 characters, no break mark)`,
    ])
  })

  it('reads only the keys it is given', () => {
    expect(unmarkedHeadings({ file, maxChars: 10, keys: /\.hint$/ }).offenders).toEqual([`${file}: list.hint (14 characters, no break mark)`])
  })

  it('lists allowed keys that are marked, short or gone, so the list only shrinks', () => {
    expect(unmarkedHeadings({ file, maxChars: 10, allowKeys: ['list.title', 'count.title', 'allowed.title', 'list.heading', 'gone'] }).offenders).toEqual([
      'allowKeys: list.heading (marked, short or gone: remove it)',
      'allowKeys: gone (marked, short or gone: remove it)',
    ])
  })

  it('refuses a file without messages rather than passing', () => {
    expect(() => unmarkedHeadings({ file: join(project({ 'zh-TW.json': '{}' }), 'zh-TW.json') })).toThrow('No messages')
  })
})

describe('rawPaletteColours', () => {
  const root = project({
    'app/Card.vue': '<div class="bg-surface text-ink hover:bg-blue-500 dark:text-white/70 shadow-black/20"></div>',
    'app/chips.ts': 'export const red = "bg-red-100 text-red-800"',
    'app/Fine.vue': '<div class="bg-accent text-danger border-line"></div>',
  })

  it('finds palette colours with variants, shades and opacity', () => {
    const { offenders } = rawPaletteColours({ files: `${root}/app/**/*.{vue,ts}`, allowFiles: [`${root}/app/chips.ts`] })
    expect(offenders.map(o => o.slice(root.length + 1))).toEqual([
      'app/Card.vue: bg-blue-500',
      'app/Card.vue: text-white/70',
      'app/Card.vue: shadow-black/20',
    ])
  })

  it('allows listed classes', () => {
    const { offenders } = rawPaletteColours({ files: `${root}/app/Card.vue`, allowClasses: ['bg-blue-500', 'text-white/70', 'shadow-black/20'] })
    expect(offenders).toEqual([])
  })
})

describe('agentsMap', () => {
  const commits = '## Commits\n\n| scope | area |\n|---|---|\n| `app` | pages |\n| `e2e` | specs |\n\n## Language\n\n| `not-a-scope` | x |\n'

  it('reads the scopes from the Commits table only', () => {
    expect(commitScopes(`# AGENTS.md\n\n${commits}`)).toEqual(['app', 'e2e'])
  })

  it('accepts a short map with a scope table', () => {
    const root = project({ 'AGENTS.md': `# AGENTS.md\n\n${commits}` })
    expect(agentsMap({ file: join(root, 'AGENTS.md') }).offenders).toEqual([])
  })

  it('flags a long map without a scope table, or a missing one', () => {
    const root = project({ 'AGENTS.md': `# AGENTS.md\n${'line\n'.repeat(120)}` })
    const file = join(root, 'AGENTS.md')
    expect(agentsMap({ file }).offenders).toEqual([`${file}: 121 lines (limit 100)`, `${file}: no "## Commits" section with a scope table`])
    expect(agentsMap({ file: join(root, 'missing.md') }).offenders).toEqual([`${join(root, 'missing.md')} is missing`])
  })
})

describe('rawMotionValues', () => {
  const root = project({
    'app/Reel.vue': '<div class="transition-transform duration-[2400ms] ease-[cubic-bezier(0.12,0.8,0.2,1)] motion-safe:delay-[50ms]"></div>',
    'app/Fine.vue': '<div class="transition duration-200 duration-(--duration-base) ease-(--ease-out) ease-out"></div>',
  })

  it('finds literal times and curves, with variants', () => {
    const { offenders } = rawMotionValues({ files: `${root}/app/**/*.vue` })
    expect(offenders.map(o => o.slice(root.length + 1))).toEqual([
      'app/Reel.vue: duration-[2400ms]',
      'app/Reel.vue: ease-[cubic-bezier(0.12,0.8,0.2,1)]',
      'app/Reel.vue: delay-[50ms]',
    ])
  })

  it('allows listed classes', () => {
    const { offenders } = rawMotionValues({ files: `${root}/app/Reel.vue`, allowClasses: ['duration-[2400ms]', 'ease-[cubic-bezier(0.12,0.8,0.2,1)]', 'delay-[50ms]'] })
    expect(offenders).toEqual([])
  })
})

describe('rawRadiusValues', () => {
  const root = project({
    'app/Chip.vue': '<span class="rounded-[0.5rem] sm:rounded-t-[6px] rounded-[calc(var(--radius-control)-2px)] rounded-full rounded-card"></span>',
  })

  it('finds literal radii, sides and variants included; token-derived radii pass', () => {
    const { offenders } = rawRadiusValues({ files: `${root}/app/**/*.vue` })
    expect(offenders.map(o => o.slice(root.length + 1))).toEqual(['app/Chip.vue: rounded-[0.5rem]', 'app/Chip.vue: rounded-t-[6px]'])
  })

  it('allows listed classes', () => {
    expect(rawRadiusValues({ files: `${root}/app/Chip.vue`, allowClasses: ['rounded-[0.5rem]', 'rounded-t-[6px]'] }).offenders).toEqual([])
  })

  describe('Tailwind\'s own scale', () => {
    const scaled = project({
      'app/Card.vue': [
        '<!-- rounded corners, like the card -->',
        '<div class="rounded sm:rounded-t-xl rounded-card rounded-full rounded-none rounded-[calc(var(--radius-card)-2px)]">',
        '  <img :class="{ \'rounded-md\': small }">',
        '  <span :class="wide ? `rounded-lg p-2` : \'rounded-control\'" />',
        '</div>',
        '<script setup lang="ts">',
        'const rounded = (n: number) => Math.round(n)',
        '</script>',
      ].join('\n'),
    })

    it('finds it in class attributes and :class strings, not in comments or code', () => {
      const { offenders } = rawRadiusValues({ files: `${scaled}/app/**/*.vue` })
      expect(offenders.map(o => o.slice(scaled.length + 1))).toEqual(['app/Card.vue: rounded', 'app/Card.vue: rounded-t-xl', 'app/Card.vue: rounded-md', 'app/Card.vue: rounded-lg'])
    })

    it('allows listed classes', () => {
      expect(rawRadiusValues({ files: `${scaled}/app/**/*.vue`, allowClasses: ['rounded', 'rounded-t-xl', 'rounded-md', 'rounded-lg'] }).offenders).toEqual([])
    })
  })
})

describe('transitionNames', () => {
  const root = project({
    'app/assets/css/main.css': '.fade-enter-active, .fade-leave-active { transition: opacity 200ms; }\n.sheet-enter-from { transform: translateY(100%); }',
    'app/Page.vue': '<Transition name="fade"><p v-if="a" /></Transition><Transition mode="out-in" name="pop"><p v-if="b" /></Transition><TransitionGroup tag="ul" name="sheet"><li /></TransitionGroup>',
  })

  it('lists transition names without classes in the stylesheet', () => {
    const { offenders } = transitionNames({ files: `${root}/app/**/*.vue`, css: `${root}/app/assets/css/main.css` })
    expect(offenders.map(o => o.slice(root.length + 1))).toEqual(['app/Page.vue: pop'])
  })
})

describe('reducedMotionReset', () => {
  it('passes when the stylesheet shortens transitions and animations for reduced motion', () => {
    const root = project({ 'main.css': '@media (prefers-reduced-motion: reduce) {\n  *, ::before, ::after { transition-duration: 1ms !important; animation-duration: 1ms !important; }\n}\n' })
    expect(reducedMotionReset({ css: `${root}/main.css` }).offenders).toEqual([])
  })

  it('fails without the block, or when it only resets one of the two', () => {
    const none = project({ 'main.css': '.a { transition: opacity 200ms; }\n' })
    const half = project({ 'main.css': '@media (prefers-reduced-motion: reduce) {\n  * { transition-duration: 1ms !important; }\n}\n' })
    expect(reducedMotionReset({ css: `${none}/main.css` }).offenders).toHaveLength(1)
    expect(reducedMotionReset({ css: `${half}/main.css` }).offenders).toHaveLength(1)
  })
})

describe('ciBudget', () => {
  const lean = `
on:
  pull_request:
    types: [opened, synchronize, reopened, ready_for_review]
  workflow_dispatch:
concurrency:
  group: ci-\${{ github.ref }}
  cancel-in-progress: true
jobs:
  scan:
    if: \${{ !github.event.pull_request.draft }}
    runs-on: ubuntu-latest
    timeout-minutes: 5
    steps:
      - run: yarn nuxt-harness require-local-e2e --sha x
  check:
    needs: scan
    runs-on: ubuntu-latest
    timeout-minutes: 20
    steps:
      - run: yarn check
      - if: contains(github.event.pull_request.labels.*.name, 'ci:e2e')
        run: yarn e2e
`

  it('passes a workflow that skips drafts, repeats and unasked e2e', () => {
    const dir = join(project({ 'wf/ci.yml': lean }), 'wf')
    expect(ciBudget({ dir }).offenders).toEqual([])
  })

  it('lists each way a pull request workflow spends minutes', () => {
    const dir = join(project({ 'wf/ci.yml': `
on:
  pull_request:
  push:
    branches: [main]
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - run: yarn e2e
` }), 'wf')
    const file = join(dir, 'ci.yml')
    expect(ciBudget({ dir }).offenders).toEqual([
      `${file}: runs on push to main as well as on pull requests (the merged PR already passed)`,
      `${file}: pull_request.types lacks ready_for_review (a draft marked ready would not run)`,
      `${file}: job check runs on draft pull requests`,
      `${file}: no concurrency with cancel-in-progress: true (superseded runs keep going)`,
      `${file}: job check has no timeout-minutes`,
      `${file}: job check runs e2e on every run`,
    ])
  })

  it('leaves other workflows to the timeout rule, and push to other branches alone', () => {
    const dir = join(project({
      'wf/backup.yml': 'on:\n  schedule:\n    - cron: "0 3 * * *"\njobs:\n  backup:\n    runs-on: ubuntu-latest\n    timeout-minutes: 20\n    steps:\n      - run: echo\n  ping:\n    runs-on: ubuntu-latest\n    steps:\n      - run: echo\n',
      'wf/ci.yml': lean.replace('  workflow_dispatch:', '  push:\n    branches: [release]'),
    }), 'wf')
    expect(ciBudget({ dir }).offenders).toEqual([`${join(dir, 'backup.yml')}: job ping has no timeout-minutes`])
  })

  it('refuses a folder without workflows rather than passing', () => {
    expect(() => ciBudget({ dir: join(project({ 'wf/.keep': '' }), 'wf') })).toThrow('No workflows')
  })

  it('passes the CI example in the README', () => {
    const readme = readFileSync(join(import.meta.dirname, '..', 'README.md'), 'utf8')
    const example = /## CI budget[\s\S]*?```yaml\n([\s\S]*?)```/.exec(readme)![1]!
    expect(ciBudget({ dir: join(project({ 'wf/ci.yml': example }), 'wf') }).offenders).toEqual([])
  })
})
