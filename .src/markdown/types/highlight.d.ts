/**
 * コードをハイライトして HTML を返す
 * @param {string} code
 * @param {string} lang
 * @param {Object} [opts]
 * @param {string} [opts.path]
 * @returns {string}
 */
export declare function highlight(code: string, lang: string, { path }?: {
    path?: string;
}): string;
