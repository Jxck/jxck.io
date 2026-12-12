export { format } from "./formatter.js";
export type Heading = {
    level: number;
    id: string;
    hashed: string;
    count: number;
    text: string;
};
/**
 * @typedef {Object} Heading
 * @property {number} level
 * @property {string} id
 * @property {string} hashed
 * @property {number} count
 * @property {string} text
 */
/**
 * @param {number} indent
 * @returns {string}
 */
export declare function spaces(indent: number): string;
/**
 * to map
 * @param {Object} obj
 * @returns {Map<string, string>}
 */
export declare function map(obj: Object): Map<string, string>;
/**
 * @param {string} str
 * @returns {string}
 */
export declare function hsc(str: string): string;
/**
 * unescape markdown syntax
 * @param {string} str
 * @returns {string}
 */
export declare function unescape(str: string): string;
/**
 * @param {Node} node
 * @returns {string}
 */
export declare function serialize_child_text(node: Node): string;
/**
 * @param {Node} h
 * @returns {string}
 */
export declare function create_id_from_text(h: Node): string;
/**
 * Headings の配列を <ul>/<ol> リストに組み直す
 * @param {Array.<Node>} headings
 * @param {{list:string}} opt
 */
export declare function to_toc(headings: Array<Node>, opt?: {
    list: string;
}): Node;
export type Attr = Map<string, string | null>;
export type NodeParam = {
    name: string;
    type: string;
    parent?: Node;
    children?: Array<Node>;
    level?: number;
    text?: string;
    attr?: Attr;
    aligns?: Array<"center" | "left" | "right">;
};
/**
 * @typedef {Object} NodeParam
 * @prop {string} name
 * @prop {string} type
 * @prop {Node} [parent]
 * @prop {Array.<Node>} [children]
 * @prop {number} [level]
 * @prop {string} [text]
 * @prop {Attr} [attr]
 * @prop {Array.<"center" | "left" | "right">} [aligns]
 */
/**
 * @param {NodeParam} param
 * @returns {Node}
 */
export declare function node({ name, type, parent, children, level, text, attr, aligns }: NodeParam): Node;
export declare class Node {
    name: string;
    type: string;
    parent: Node;
    level: number;
    text: string;
    attr: Attr;
    aligns: ("center" | "left" | "right")[];
    /**@type{Array.<Node>}*/
    children: Array<Node>;
    /**
     * @param {NodeParam} param
     */
    constructor({ name, type, parent, children, level, text, attr, aligns }: NodeParam);
    /**
     * @param {Node} child
     */
    appendChild(child: Node): void;
    /**
     * @param {Array.<Node>} children
     */
    appendChildren(children: Array<Node>): void;
    /**
     * @returns {Node}
     */
    lastChild(): Node;
    /**
     * @param {string} text
     */
    addText(text: string): void;
}
export type EncodeOption = {
    indent?: number;
};
/**
 * @typedef {Object} EncodeOption
 * @prop {number} [indent]
 */
/**
 * Convert Markdown AST to HTML
 * @param {Node} node
 * @param {EncodeOption} [option]
 * @returns {string}
 */
export declare function encode(node: Node, option?: EncodeOption): string;
/**
 * Parse Markdown text to AST
 * @param {string} md
 * @returns {Node}
 */
export declare function decode(md: string): Node;
export type Plugin = {
    enter: (node: Node) => Node;
    leave: (node: Node) => Node;
};
/**
 * @typedef {Object} Plugin
 * @property {(node: Node) => Node} enter
 * @property {(node: Node) => Node} leave
 */
/**
 * Traverse Node Tree
 * @param {Node} ast
 * @param {Plugin} plugin
 */
export declare function traverse(ast: Node, plugin: Plugin): Node;
/**
 * dump for debug
 * @param {Node} ast
 */
export declare function dump(ast: Node): void;
