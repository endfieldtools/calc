import { registerHooks } from 'node:module'
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

// Run integration checks against the application modules without generating JS beside the source.
registerHooks({
    resolve(specifier, context, nextResolve) {
        if (specifier.startsWith('.') && context.parentURL) {
            const url = new URL(specifier, context.parentURL)
            for (const extension of ['.ts', '.tsx']) {
                if (existsSync(fileURLToPath(url) + extension)) {
                    return nextResolve(url.href + extension, context)
                }
            }
        }
        return nextResolve(specifier, context)
    },
    load(url, context, nextLoad) {
        if (/\.(png|jpe?g|webp|svg|gif)$/.test(url)) {
            return { format: 'module', source: `export default ${JSON.stringify(url)}`, shortCircuit: true }
        }
        if (/\.tsx?$/.test(url)) {
            const source = ts.transpileModule(readFileSync(new URL(url), 'utf8'), {
                fileName: fileURLToPath(url),
                compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
            }).outputText
            return { format: 'module', source, shortCircuit: true }
        }
        if (url.endsWith('.css')) return { format: 'module', source: 'export default {}', shortCircuit: true }
        return nextLoad(url, context)
    },
})
