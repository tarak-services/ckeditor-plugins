// Plugins - Factory functions that create CKEditor plugins
import createAlignmentDefaultPlugin from './plugins/AlignmentDefaultPlugin.js';
import createBarcodePlugin from './plugins/BarcodePlugin.jsx';
import createCurlyQuotesPlugin from './plugins/CurlyQuotesPlugin.js';
import createEnglishTextPlugin from './plugins/EnglishTextPlugin.js';
import createCustomTableColumnResizePlugin from './plugins/CustomTableColumnResizePlugin.js';
import createFontDropdownLabelsPlugin from './plugins/FontDropdownLabelsPlugin.js';
import createFontFamilyEnglishLabelPlugin from './plugins/FontFamilyEnglishLabelPlugin.js';
import createFontFamilySearchPlugin from './plugins/FontFamilySearchPlugin.js';
import createFontSizeSearchPlugin from './plugins/FontSizeSearchPlugin.js';
import createFontSymbolSelectorPlugin from './plugins/FontSymbolSelectorPlugin.jsx';
import createImageDPIScalePlugin from './plugins/ImageDPIScalePlugin.js';
import createImageVerticalAlignPlugin from './plugins/ImageVerticalAlignPlugin.js';
import createKeyboardShortcutsPlugin from './plugins/KeyboardShortcutsPlugin.js';
import createLineHeightPlugin from './plugins/LineHeightPlugin.jsx';
import createMarginBottomPlugin from './plugins/MarginBottomPlugin.js';
import createMarginTopPlugin from './plugins/MarginTopPlugin.js';
import createMathLivePlugin from './plugins/MathLivePlugin.jsx';
import createQRCodePlugin from './plugins/QRCodePlugin.jsx';
import createRemoveNbspPlugin from './plugins/RemoveNbspPlugin.js';
import createSearchableDropdownPlugin from './plugins/SearchableDropdownPlugin.js';
import createSoftBreakVisibilityPlugin from './plugins/SoftBreakVisibilityPlugin.js';
import createSupSubLineHeightPlugin from './plugins/SupSubLineHeightPlugin.js';
import createTableBorderPlugin from './plugins/TableBorderPlugin.jsx';
import createTableCellBaselinePlugin from './plugins/TableCellBaselinePlugin.js';
import createTableCellBorderPlugin from './plugins/TableCellBorderPlugin.js';
import createTableColumnResizeOverridePlugin from './plugins/TableColumnResizeOverridePlugin.js';
import createTextAlignLastPlugin from './plugins/TextAlignLastPlugin.js';
import createTextDirectionPlugin from './plugins/TextDirectionPlugin.jsx';
import createUnderlineOffsetPlugin from './plugins/UnderlineOffsetPlugin.js';
import createMathMLSupportPlugin from './plugins/MathMLSupportPlugin.js';

// Re-export all plugins
export {
  createAlignmentDefaultPlugin,
  createBarcodePlugin,
  createCurlyQuotesPlugin,
  createEnglishTextPlugin,
  createCustomTableColumnResizePlugin,
  createFontDropdownLabelsPlugin,
  createFontFamilyEnglishLabelPlugin,
  createFontFamilySearchPlugin,
  createFontSizeSearchPlugin,
  createFontSymbolSelectorPlugin,
  createImageDPIScalePlugin,
  createImageVerticalAlignPlugin,
  createKeyboardShortcutsPlugin,
  createLineHeightPlugin,
  createMarginBottomPlugin,
  createMarginTopPlugin,
  createMathLivePlugin,
  createQRCodePlugin,
  createRemoveNbspPlugin,
  createSearchableDropdownPlugin,
  createSoftBreakVisibilityPlugin,
  createSupSubLineHeightPlugin,
  createTableBorderPlugin,
  createTableCellBaselinePlugin,
  createTableCellBorderPlugin,
  createTableColumnResizeOverridePlugin,
  createTextAlignLastPlugin,
  createTextDirectionPlugin,
  createUnderlineOffsetPlugin,
  createMathMLSupportPlugin
};

// Editor components
export { default as RichTextEditor } from './editors/RichTextEditor.jsx';
export { createEditorConfig } from './editors/editorConfig.js';

// Hooks
export { useCKEditorFonts } from './hooks/useCKEditorFonts.js';

// Utilities
export * from './utils/ckeditorUtils.js';
export * from './utils/dropdownSearchUtils.js';
export { findNbspEdits, cleanNbspText } from './utils/nbspCleanup.js';
export {
  prepareMathLatexForRender,
  replaceFracWithCfrac,
  replaceIntWithIntop,
  replaceNeWithGlyph,
  NOT_EQUAL_MACROS,
  isKokilaFontFamily
} from './utils/fracReplace.js';
export {
  applyMathLatexMarginStyles,
  extractMathMarginsFromElement,
  extractMathMarginsFromView,
  findMathLatexElement,
  syncMathMarginDataAttributes
} from './utils/mathMarginUtils.js';

// Helper to create all plugins at once
// Options:
//   - getAvailableFonts: Function to fetch available fonts (for FontSymbolSelectorPlugin)
//   - getFontSupportedGlyphs: Function to fetch font glyphs (for FontSymbolSelectorPlugin)
//   - mathRenderFormat: 'markup' (default) or 'mathml' — controls MathLive output format
export function createAllPlugins(CKEditor, options = {}) {
  const { getAvailableFonts, getFontSupportedGlyphs, mathLiveFonts, mathRenderFormat } = options;

  return {
    AlignmentDefaultPlugin: createAlignmentDefaultPlugin(CKEditor),
    BarcodePlugin: createBarcodePlugin(CKEditor),
    CurlyQuotesPlugin: createCurlyQuotesPlugin(CKEditor),
    EnglishTextPlugin: createEnglishTextPlugin(CKEditor),
    CustomTableColumnResizePlugin: createCustomTableColumnResizePlugin(CKEditor),
    FontDropdownLabelsPlugin: createFontDropdownLabelsPlugin(CKEditor),
    FontFamilyEnglishLabelPlugin: createFontFamilyEnglishLabelPlugin(CKEditor),
    FontFamilySearchPlugin: createFontFamilySearchPlugin(CKEditor),
    FontSizeSearchPlugin: createFontSizeSearchPlugin(CKEditor),
    FontSymbolSelectorPlugin: createFontSymbolSelectorPlugin(CKEditor, { getAvailableFonts, getFontSupportedGlyphs }),
    ImageDPIScalePlugin: createImageDPIScalePlugin(CKEditor),
    ImageVerticalAlignPlugin: createImageVerticalAlignPlugin(CKEditor),
    KeyboardShortcutsPlugin: createKeyboardShortcutsPlugin(CKEditor),
    LineHeightPlugin: createLineHeightPlugin(CKEditor),
    MarginBottomPlugin: createMarginBottomPlugin(CKEditor),
    MarginTopPlugin: createMarginTopPlugin(CKEditor),
    MathLivePlugin: createMathLivePlugin(CKEditor, { availableFonts: mathLiveFonts, getAvailableFonts, mathRenderFormat }),
    QRCodePlugin: createQRCodePlugin(CKEditor),
    RemoveNbspPlugin: createRemoveNbspPlugin(CKEditor),
    SoftBreakVisibilityPlugin: createSoftBreakVisibilityPlugin(CKEditor),
    SupSubLineHeightPlugin: createSupSubLineHeightPlugin(CKEditor),
    TableBorderPlugin: createTableBorderPlugin(CKEditor),
    TableCellBaselinePlugin: createTableCellBaselinePlugin(CKEditor),
    TableCellBorderPlugin: createTableCellBorderPlugin(CKEditor),
    TableColumnResizeOverridePlugin: createTableColumnResizeOverridePlugin(CKEditor),
    TextAlignLastPlugin: createTextAlignLastPlugin(CKEditor),
    TextDirectionPlugin: createTextDirectionPlugin(CKEditor),
    UnderlineOffsetPlugin: createUnderlineOffsetPlugin(CKEditor),
    MathMLSupportPlugin: createMathMLSupportPlugin(CKEditor),
  };
}
