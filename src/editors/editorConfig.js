/**
 * Factory function to create editor configuration with CKEditor from CDN
 * @param {Object} CKEditor - CKEditor instance from CDN
 * @param {Object} customPlugins - Object containing custom plugin classes
 * @param {Array} mentionFeeds - Optional array of mention feeds (only for makesets/subject pages)
 * @param {string} licenseKey - CKEditor license key (required)
 * @returns {Object} { sharedPlugins, sharedDefaultConfig }
 */
export function createEditorConfig(CKEditor, customPlugins = {}, mentionFeeds = null, licenseKey = null) {
  // Extract all needed CKEditor components
  const {
    Essentials,
    Bold,
    Italic,
    Underline,
    Strikethrough,
    Superscript,
    Subscript,
    Font,
    FontFamily,
    FontSize,
    Link,
    List,
    Paragraph,
    Typing,
    Heading,
    Alignment,
    RemoveFormat,
    Highlight,
    Widget,
    Mention,
    Table,
    TableToolbar,
    TableProperties,
    TableCellProperties,
    TableCaption,
    TableLayout, // Premium feature for layout tables
    PlainTableOutput, // Removes figure wrapper from tables
    ImageInline,
    ImageInsert,
    ImageToolbar,
    ImageResize, // Main resize plugin (includes buttons)
    ImageResizeEditing,
    ImageResizeHandles,
    ImageUpload,
    SimpleUploadAdapter,
    SourceEditing,
    GeneralHtmlSupport
  } = CKEditor;

  // Shared plugins configuration
  const sharedPlugins = [
    Essentials,
    Bold,
    Italic,
    Underline,
    Strikethrough,
    Superscript,
    Subscript,
    Font,
    FontFamily,
    FontSize,
    List,
    Paragraph,
    Typing,
    Heading,
    Alignment,
    RemoveFormat,
    Highlight,
    Widget,
    Mention,
    PlainTableOutput, // MUST come before Table to remove figure wrapper
    Table,
    TableToolbar,
    TableProperties,
    TableCellProperties,
    TableCaption,
    TableLayout, // Premium feature for layout tables
    ImageInline,
    ImageInsert,
    ImageToolbar,
    ImageResize,
    ImageResizeEditing,
    ImageResizeHandles,
    ImageUpload,
    SimpleUploadAdapter,
    SourceEditing,
    GeneralHtmlSupport,
    // Add custom plugins
    ...(customPlugins.MathLivePlugin ? [customPlugins.MathLivePlugin] : []),
    ...(customPlugins.TableBorderPlugin ? [customPlugins.TableBorderPlugin] : []),
    ...(customPlugins.QRCodePlugin ? [customPlugins.QRCodePlugin] : []),
    ...(customPlugins.BarcodePlugin ? [customPlugins.BarcodePlugin] : []),
    ...(customPlugins.FontFamilySearchPlugin ? [customPlugins.FontFamilySearchPlugin] : []),
    ...(customPlugins.FontSizeSearchPlugin ? [customPlugins.FontSizeSearchPlugin] : []),
    ...(customPlugins.LineHeightPlugin ? [customPlugins.LineHeightPlugin] : []),
    ...(customPlugins.TextDirectionPlugin ? [customPlugins.TextDirectionPlugin] : []),
    ...(customPlugins.AlignmentDefaultPlugin ? [customPlugins.AlignmentDefaultPlugin] : []),
    ...(customPlugins.TextAlignLastPlugin ? [customPlugins.TextAlignLastPlugin] : []),
    ...(customPlugins.ImageDPIScalePlugin ? [customPlugins.ImageDPIScalePlugin] : []),
    ...(customPlugins.ImageVerticalAlignPlugin ? [customPlugins.ImageVerticalAlignPlugin] : []),
    ...(customPlugins.TableCellBaselinePlugin ? [customPlugins.TableCellBaselinePlugin] : []),
    ...(customPlugins.TableCellBorderPlugin ? [customPlugins.TableCellBorderPlugin] : []),
    ...(customPlugins.FontSymbolSelectorPlugin ? [customPlugins.FontSymbolSelectorPlugin] : []),
    ...(customPlugins.UnderlineOffsetPlugin ? [customPlugins.UnderlineOffsetPlugin] : []),
    ...(customPlugins.TableColumnResizeOverridePlugin ? [customPlugins.TableColumnResizeOverridePlugin] : []),
    ...(customPlugins.CustomTableColumnResizePlugin ? [customPlugins.CustomTableColumnResizePlugin] : []),
    ...(customPlugins.SoftBreakVisibilityPlugin ? [customPlugins.SoftBreakVisibilityPlugin] : []),
    ...(customPlugins.SupSubLineHeightPlugin ? [customPlugins.SupSubLineHeightPlugin] : []),
    ...(customPlugins.CurlyQuotesPlugin ? [customPlugins.CurlyQuotesPlugin] : []),
    ...(customPlugins.EnglishTextPlugin ? [customPlugins.EnglishTextPlugin] : []),
    ...(customPlugins.FontDropdownLabelsPlugin ? [customPlugins.FontDropdownLabelsPlugin] : []),
    ...(customPlugins.FontFamilyEnglishLabelPlugin ? [customPlugins.FontFamilyEnglishLabelPlugin] : []),
    ...(customPlugins.MarginBottomPlugin ? [customPlugins.MarginBottomPlugin] : []),
    ...(customPlugins.MarginTopPlugin ? [customPlugins.MarginTopPlugin] : []),
    ...(customPlugins.KeyboardShortcutsPlugin ? [customPlugins.KeyboardShortcutsPlugin] : []),
    ...(customPlugins.MathMLSupportPlugin ? [customPlugins.MathMLSupportPlugin] : []),
    ...(customPlugins.RemoveNbspPlugin ? [customPlugins.RemoveNbspPlugin] : [])
  ];

  // Shared default configuration
  const sharedDefaultConfig = {
    licenseKey: licenseKey,
    simpleUpload: {
      uploadUrl: '/api/upload-image',
      withCredentials: true
    },
    // Force all paste operations to be plain text (Ctrl+V = plain text)
    clipboard: {
      pasteAsPlainText: true
    },
    toolbar: {
      items: [
        'fontFamily', 'fontSize', 'lineHeight', '|',
        'bold', 'italic', 'underlineOffset', 'strikethrough', 'superscript', 'subscript', 'supSubLineHeight', 'highlight', '|',
        'alignment', 'textAlignLast', 'textDirectionLTR', 'textDirectionRTL', '|',
        'bulletedList', 'numberedList', '|',
        'insertTableLayout', 'tableStyles', 'tableCellBorders', '|',
        'MathLive', 'FontSymbolSelector', 'curlyQuotes', 'keyboardShortcuts', '|',
        'imageUpload', 'insertQRCode', '|',
        'sourceEditing', '|',
        'marginTop', 'marginBottom', '|',
        'removeFormat', 'removeNbsp'
      ],
      shouldNotGroupWhenFull: true
    },
    // Only include mention configuration if mentionFeeds is provided (for makesets/subject pages)
    ...(mentionFeeds && {
      mention: {
        feeds: mentionFeeds
      }
    }),
    table: {
      contentToolbar: [
        'tableColumn',
        'tableRow',
        'mergeTableCells',
        'tableProperties',
        'tableCellProperties',
        'tableCellBorders',
        'tableCellVerticalAlignmentBaseline',
        'toggleTableCaption',
        'marginTop',
        'marginBottom'
      ],
      tableCellProperties: {
        defaultProperties: {
          horizontalAlignment: 'left',
          padding: '0'
        }
      },
      tableLayout: {
        preferredExternalTableType: 'layout' // Default to layout tables (no borders/padding)
      },
      // Allow columns to be resized to very small widths (remove default 40px minimum)
      tableColumnResize: {
        minColumnWidth: '1px'
      },
      // Disable figure wrapper for tables
      tableWidget: {
        tableToolbar: ['tableColumn', 'tableRow', 'mergeTableCells']
      }
    },
    image: {
      insert: {
        type: 'inline'
      },
      resizeUnit: 'px',
      toolbar: [
        'imageTextAlternative',
        '|',
        'imageResize',
        '|',
        'imageVerticalAlign:top',
        'imageVerticalAlign:middle',
        'imageVerticalAlign:bottom',
        'imageVerticalAlign:baseline',
        '|',
        'imageTopOffset',
        '|',
        'marginTop',
        'marginBottom',
        '|',
        'imageDPIScale'
      ]
    },
    htmlSupport: {
      allow: [
        {
          name: /.*/,
          attributes: true,
          classes: true,
          styles: true
        },
        {
          name: 'math',
          attributes: true,
          classes: true,
          styles: true
        },
        {
          name: /^(semantics|mrow|mi|mo|mn|annotation)$/,
          attributes: true,
          classes: true,
          styles: true
        }
      ],
      // Let our custom QR/Barcode plugins own these attributes; otherwise
      // GHS independently stores stale copies in htmlImgAttributes and
      // overwrites our updates during view re-render (e.g. user changes
      // QR size 15 -> 20 but GHS writes 15 back).
      disallow: [
        {
          name: 'img',
          attributes: [
            'data-qrcode-value',
            'data-qrcode-size',
            'data-qrcode-style',
            'data-barcode-value',
            'data-barcode-format',
            'data-barcode-height',
            'data-barcode-showtext',
            'data-barcode-module-mm'
          ]
        }
      ]
    },
    alignment: {
      options: [
        { name: 'left', className: 'text-align-left' },
        { name: 'center', className: 'text-align-center' },
        { name: 'right', className: 'text-align-right' },
        { name: 'justify', className: 'text-align-justify' }
      ]
    }
  };

  return { sharedPlugins, sharedDefaultConfig };
}
