import { qrCodeDataUrl } from '../utils/qrCode.js';
import { getDoubleClickObserver } from './doubleClickObserver.js';

/**
 * Utility to dispatch custom alert events that can be caught by AlertContext
 */
const dispatchAlert = (message, type = 'error') => {
  // Dispatch a custom event that AlertProvider can listen to
  window.dispatchEvent(new CustomEvent('showAlert', {
    detail: { message, type }
  }));
};

/** QR styles offered in the popup, saved on the image as data-qrcode-style. The default saves no attribute. */
const QR_STYLES = {
  '': 'Default (automatic)',
  '4-H': 'Client style (version 4, error correction H)'
};

/**
 * Factory function to create QRCodePlugin with CKEditor from CDN
 * @param {Object} CKEditor - CKEditor instance from CDN
 * @returns {Class} QRCodePlugin class
 */
export default function createQRCodePlugin(CKEditor) {
  const { Plugin } = CKEditor;
  const { ButtonView } = CKEditor;
  const DoubleClickObserver = getDoubleClickObserver(CKEditor);

  class QRCodePlugin extends Plugin {
  static get pluginName() {
    return 'QRCode';
  }

  static get requires() {
    return [];
  }

  init() {
    const editor = this.editor;

    // Register custom configuration properties
    editor.config.define('qrCodeVariables', []);
    editor.config.define('variables', []);

    // Configure schema to allow custom QR code attributes on images
    const schema = editor.model.schema;

    // Allow data-qrcode-value and data-qrcode-size on imageInline
    schema.extend('imageInline', {
      allowAttributes: ['data-qrcode-value', 'data-qrcode-size', 'data-qrcode-style']
    });

    // Also allow on imageBlock if it exists
    if (schema.isRegistered('imageBlock')) {
      schema.extend('imageBlock', {
        allowAttributes: ['data-qrcode-value', 'data-qrcode-size', 'data-qrcode-style']
      });
    }

    // Set up converters to preserve these attributes in the HTML output
    const conversion = editor.conversion;

    // Downcast (model -> view): Add attributes to the img element
    conversion.for('downcast').add(dispatcher => {
      dispatcher.on('attribute:data-qrcode-value:imageInline', (evt, data, conversionApi) => {
        if (!conversionApi.consumable.consume(data.item, evt.name)) {
          return;
        }
        const viewWriter = conversionApi.writer;
        let viewElement = conversionApi.mapper.toViewElement(data.item);
        
        if (viewElement) {
          // In CKEditor 5, the view element for imageInline is a span wrapping an img
          // We need to find the actual img element
          let img = null;
          if (viewElement.is('element', 'img')) {
            img = viewElement;
          } else {
            for (const child of viewElement.getChildren()) {
              if (child.is('element', 'img')) {
                img = child;
                break;
              }
            }
          }

          if (img) {
            if (data.attributeNewValue) {
              viewWriter.setAttribute('data-qrcode-value', data.attributeNewValue, img);
            } else {
              viewWriter.removeAttribute('data-qrcode-value', img);
            }
          }
        }
      });

      dispatcher.on('attribute:data-qrcode-size:imageInline', (evt, data, conversionApi) => {
        if (!conversionApi.consumable.consume(data.item, evt.name)) {
          return;
        }
        const viewWriter = conversionApi.writer;
        let viewElement = conversionApi.mapper.toViewElement(data.item);
        
        if (viewElement) {
          // Find the actual img element
          let img = null;
          if (viewElement.is('element', 'img')) {
            img = viewElement;
          } else {
            for (const child of viewElement.getChildren()) {
              if (child.is('element', 'img')) {
                img = child;
                break;
              }
            }
          }

          if (img) {
            if (data.attributeNewValue) {
              viewWriter.setAttribute('data-qrcode-size', data.attributeNewValue, img);
            } else {
              viewWriter.removeAttribute('data-qrcode-size', img);
            }
          }
        }
      });
      
      // Also handle imageBlock
      dispatcher.on('attribute:data-qrcode-value:imageBlock', (evt, data, conversionApi) => {
        if (!conversionApi.consumable.consume(data.item, evt.name)) {
          return;
        }
        const viewWriter = conversionApi.writer;
        let viewElement = conversionApi.mapper.toViewElement(data.item);
        
        if (viewElement) {
          let img = null;
          if (viewElement.is('element', 'img')) {
            img = viewElement;
          } else {
            for (const child of viewElement.getChildren()) {
              if (child.is('element', 'img')) {
                img = child;
                break;
              }
            }
          }

          if (img) {
            if (data.attributeNewValue) {
              viewWriter.setAttribute('data-qrcode-value', data.attributeNewValue, img);
            } else {
              viewWriter.removeAttribute('data-qrcode-value', img);
            }
          }
        }
      });

      dispatcher.on('attribute:data-qrcode-size:imageBlock', (evt, data, conversionApi) => {
        if (!conversionApi.consumable.consume(data.item, evt.name)) {
          return;
        }
        const viewWriter = conversionApi.writer;
        let viewElement = conversionApi.mapper.toViewElement(data.item);
        
        if (viewElement) {
          let img = null;
          if (viewElement.is('element', 'img')) {
            img = viewElement;
          } else {
            for (const child of viewElement.getChildren()) {
              if (child.is('element', 'img')) {
                img = child;
                break;
              }
            }
          }

          if (img) {
            if (data.attributeNewValue) {
              viewWriter.setAttribute('data-qrcode-size', data.attributeNewValue, img);
            } else {
              viewWriter.removeAttribute('data-qrcode-size', img);
            }
          }
        }
      });

      ['imageInline', 'imageBlock'].forEach(name => {
        dispatcher.on(`attribute:data-qrcode-style:${name}`, (evt, data, conversionApi) => {
          if (!conversionApi.consumable.consume(data.item, evt.name)) {
            return;
          }
          const viewElement = conversionApi.mapper.toViewElement(data.item);
          if (!viewElement) return;

          const img = viewElement.is('element', 'img')
            ? viewElement
            : Array.from(viewElement.getChildren()).find(child => child.is('element', 'img'));
          if (!img) return;

          if (data.attributeNewValue) {
            conversionApi.writer.setAttribute('data-qrcode-style', data.attributeNewValue, img);
          } else {
            conversionApi.writer.removeAttribute('data-qrcode-style', img);
          }
        });
      });
    });

    // Upcast (view -> model): Read attributes from the img element
    conversion.for('upcast').add(dispatcher => {
      dispatcher.on('element:img', (evt, data, conversionApi) => {
        const viewItem = data.viewItem;
        const modelRange = data.modelRange;

        if (!modelRange) return;

        const modelElement = modelRange.start.nodeAfter;
        if (!modelElement) return;

        const qrValue = viewItem.getAttribute('data-qrcode-value');
        let qrSize = viewItem.getAttribute('data-qrcode-size');

        // Fallback to width attribute if data-qrcode-size is missing
        if (!qrSize) {
          qrSize = viewItem.getAttribute('width');
        }

        if (qrValue) {
          conversionApi.writer.setAttribute('data-qrcode-value', qrValue, modelElement);
        }
        if (qrSize) {
          conversionApi.writer.setAttribute('data-qrcode-size', qrSize, modelElement);
        }
        const qrStyle = viewItem.getAttribute('data-qrcode-style');
        if (qrValue && qrStyle) {
          conversionApi.writer.setAttribute('data-qrcode-style', qrStyle, modelElement);
        }
      }, { priority: 'low' });
    });

    // Add QR code button to toolbar
    editor.ui.componentFactory.add('insertQRCode', locale => {
      const view = new ButtonView(locale);

      view.set({
        label: 'Insert QR Code',
        icon: this._getQRCodeIcon(),
        tooltip: true
      });

      view.on('execute', () => {
        this._showQRCodeDialog(editor);
      });

      return view;
    });
  }

  afterInit() {
    const editor = this.editor;
    const editingView = editor.editing.view;

    // Register the DoubleClickObserver
    editingView.addObserver(DoubleClickObserver);

    // Listen for double-click events
    this.listenTo(editingView.document, 'dblclick', (evt, data) => {
      try {
        const domEvent = data.domEvent;
        const domTarget = data.domTarget;

        if (!domTarget || domTarget.tagName !== 'IMG') {
          return;
        }

        // Get the view element from the DOM element
        const viewElement = editingView.domConverter.domToView(domTarget);
        if (!viewElement) {
          return;
        }

        // Try different ways to get the model element
        let modelElement = null;

        // Method 1: Use editing.mapper
        try {
          modelElement = editor.editing.mapper.toModelElement(viewElement);
        } catch (e) {
          console.log('Method 1 failed:', e);
        }

        // Method 2: Use view.mapper if available
        if (!modelElement && editingView.mapper) {
          try {
            modelElement = editingView.mapper.toModelElement(viewElement);
          } catch (e) {
            console.log('Method 2 failed:', e);
          }
        }

        // Method 3: Get from selection if image is selected
        if (!modelElement) {
          const selection = editor.model.document.selection;
          const selectedElement = selection.getSelectedElement();
          if (selectedElement && selectedElement.name === 'imageInline') {
            modelElement = selectedElement;
          }
        }

        // Method 4: Find by traversing from view element's position
        if (!modelElement) {
          const viewPosition = editingView.createPositionAt(viewElement, 0);
          const modelPosition = editor.editing.mapper.toModelPosition(viewPosition);
          if (modelPosition) {
            const modelItem = modelPosition.parent;
            if (modelItem && modelItem.name === 'imageInline') {
              modelElement = modelItem;
            }
          }
        }

        if (!modelElement || modelElement.name !== 'imageInline') {
          return;
        }

        // Check if it's a QR code image - try model first, then DOM as fallback
        let qrCodeValue = modelElement.getAttribute('data-qrcode-value');
        let alt = modelElement.getAttribute('alt') || '';

        if (!qrCodeValue) {
          qrCodeValue = domTarget.getAttribute('data-qrcode-value');
        }
        if (!alt) {
          alt = domTarget.getAttribute('alt') || '';
        }

        // Size: prefer the live width attribute (source of truth in CKEditor,
        // updated natively and visible to the user). Fall back to height,
        // then to legacy data-qrcode-size, then to default 15.
        let sizeAttr =
          modelElement.getAttribute('width') ||
          domTarget.getAttribute('width') ||
          modelElement.getAttribute('height') ||
          domTarget.getAttribute('height') ||
          modelElement.getAttribute('data-qrcode-size') ||
          domTarget.getAttribute('data-qrcode-size');

        // Check alt attribute for QR code marker
        if (!qrCodeValue && alt && alt.startsWith('QR Code: ')) {
          qrCodeValue = alt.substring('QR Code: '.length);
        }

        // If we found a QR code value, open the dialog
        if (qrCodeValue) {
          const text = qrCodeValue;
          // Parse size, defaulting to 15 if not found or invalid
          let size = 15;
          if (sizeAttr) {
            const parsedSize = parseInt(sizeAttr, 10);
            if (!isNaN(parsedSize) && parsedSize > 0) {
              size = parsedSize;
            }
          }

          evt.stop();

          // Select the image element so we can find it later when updating
          editor.model.change(writer => {
            const range = writer.createRangeOn(modelElement);
            writer.setSelection(range);
          });

          this._showQRCodeDialog(editor, {
            text: text,
            size: size,
            style: modelElement.getAttribute('data-qrcode-style') || '',
            imageElement: modelElement
          });
        }
      } catch (error) {
        console.error('Error handling QR code double-click:', error);
      }
    }, { priority: 'high' });
  }

  _getQRCodeIcon() {
    return '<svg viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="2" width="6" height="6" fill="currentColor"/><rect x="12" y="2" width="2" height="2" fill="currentColor"/><rect x="16" y="2" width="2" height="2" fill="currentColor"/><rect x="12" y="6" width="2" height="2" fill="currentColor"/><rect x="16" y="6" width="2" height="2" fill="currentColor"/><rect x="2" y="12" width="2" height="2" fill="currentColor"/><rect x="6" y="12" width="2" height="2" fill="currentColor"/><rect x="12" y="12" width="6" height="6" fill="currentColor"/><rect x="2" y="16" width="2" height="2" fill="currentColor"/><rect x="6" y="16" width="2" height="2" fill="currentColor"/></svg>';
  }

  _showQRCodeDialog(editor, editOptions = null) {
    const isEditing = editOptions !== null;
    const initialText = editOptions?.text || '';
    const initialSize = editOptions?.size || 15;
    // "4-H-6" is the first name of the client style
    const initialStyle = /^4-H(-6)?$/.test(editOptions?.style) ? '4-H' : '';
    const existingImageElement = editOptions?.imageElement || null;

    // Get variables from editor config (qrCodeVariables or from mention config)
    let rawVariables = editor.config.get('qrCodeVariables') || editor.config.get('variables') || [];
    
    // Normalize variables to {key, label} format
    const qrCodeVariables = rawVariables.map(v => {
      if (typeof v === 'string') {
        // Convert camelCase or SCREAMING_SNAKE_CASE to Title Case for label
        const label = v.replace(/_/g, ' ')
                       .replace(/([A-Z])/g, ' $1')
                       .replace(/^./, str => str.toUpperCase())
                       .trim();
        return { key: v, label };
      }
      return v;
    });

    // Create a simple modal dialog
    const modal = document.createElement('div');
    modal.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 10000;
    `;

    const dialog = document.createElement('div');
    dialog.style.cssText = `
      background: white;
      padding: 24px;
      border-radius: 8px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      min-width: 450px;
      max-width: 550px;
    `;

    const hasVariables = qrCodeVariables.length > 0;

    dialog.innerHTML = `
      <h2 style="margin: 0 0 20px 0; font-size: 20px; font-weight: 600;">${isEditing ? 'Edit QR Code' : 'Insert QR Code'}</h2>
      <div style="margin-bottom: 16px; position: relative;">
        <label style="display: block; margin-bottom: 8px; font-weight: 500;">Text/URL:${hasVariables ? ' <span style="font-weight: normal; color: #666; font-size: 12px;">(Type @ to insert variables)</span>' : ''}</label>
        <input type="text" id="qrcode-text" placeholder="${hasVariables ? 'Type @ to insert variables, e.g. @parcel_id' : 'Enter text or URL...'}"
               style="width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px; font-size: 14px; box-sizing: border-box;" autocomplete="off" />
        <div id="qrcode-dropdown" style="display: none; position: absolute; top: 100%; left: 0; right: 0; max-height: 200px; overflow-y: auto; background: white; border: 1px solid #ddd; border-top: none; border-radius: 0 0 4px 4px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); z-index: 10001;"></div>
      </div>
      <div style="margin-bottom: 16px;">
        <label style="display: block; margin-bottom: 8px; font-weight: 500;">Size (pixels):</label>
        <input type="number" id="qrcode-size" min="1" max="1000" step="1"
               style="width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px; font-size: 14px; box-sizing: border-box;" />
      </div>
      <div style="margin-bottom: 20px;">
        <label for="qrcode-style" style="display: block; margin-bottom: 8px; font-weight: 500;">QR style:</label>
        <select id="qrcode-style" style="width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px; font-size: 14px; box-sizing: border-box;">
          ${Object.entries(QR_STYLES).map(([key, label]) => `<option value="${key}" ${key === initialStyle ? 'selected' : ''}>${label}</option>`).join('')}
        </select>
      </div>
      <div style="display: flex; gap: 10px; justify-content: flex-end;">
        <button id="qrcode-cancel" style="padding: 8px 16px; border: 1px solid #ddd; background: white; color: black; border-radius: 4px; cursor: pointer; font-size: 14px;">Cancel</button>
        <button id="qrcode-insert" style="padding: 8px 16px; border: none; background: #007bff; color: white; border-radius: 4px; cursor: pointer; font-size: 14px;">${isEditing ? 'Update' : 'Insert'}</button>
      </div>
    `;

    modal.appendChild(dialog);
    document.body.appendChild(modal);

    const textInput = dialog.querySelector('#qrcode-text');
    const sizeInput = dialog.querySelector('#qrcode-size');
    const styleSelect = dialog.querySelector('#qrcode-style');
    const cancelBtn = dialog.querySelector('#qrcode-cancel');
    const insertBtn = dialog.querySelector('#qrcode-insert');
    const dropdown = dialog.querySelector('#qrcode-dropdown');

    // Saved document values must only ever be assigned as properties, never
    // interpolated into the markup above.
    textInput.value = String(initialText);
    sizeInput.value = String(initialSize);

    // Variable autocomplete state
    let selectedIndex = -1;
    let filteredVariables = [];
    let mentionStartPos = -1;

    const showDropdown = (variables) => {
      filteredVariables = variables;
      selectedIndex = variables.length > 0 ? 0 : -1;

      if (variables.length === 0) {
        dropdown.style.display = 'none';
        return;
      }

      dropdown.replaceChildren(...variables.map((v, idx) => {
        const item = document.createElement('div');
        item.className = 'qrcode-var-item';
        item.dataset.index = String(idx);
        item.style.cssText = `padding: 8px 12px; cursor: pointer; border-bottom: 1px solid #eee; ${idx === selectedIndex ? 'background: #e6f4ff;' : ''}`;
        const keyEl = document.createElement('div');
        keyEl.style.cssText = 'font-weight: 500; color: #1677ff;';
        keyEl.textContent = `@${v.key}`;
        const labelEl = document.createElement('div');
        labelEl.style.cssText = 'font-size: 11px; color: #666;';
        labelEl.textContent = v.label || v.key;
        item.append(keyEl, labelEl);
        return item;
      }));
      dropdown.style.display = 'block';

      // Add click handlers
      dropdown.querySelectorAll('.qrcode-var-item').forEach(item => {
        item.addEventListener('click', () => {
          const idx = parseInt(item.dataset.index, 10);
          selectVariable(filteredVariables[idx]);
        });
        item.addEventListener('mouseenter', () => {
          selectedIndex = parseInt(item.dataset.index, 10);
          updateDropdownHighlight();
        });
      });
    };

    const hideDropdown = () => {
      dropdown.style.display = 'none';
      filteredVariables = [];
      selectedIndex = -1;
      mentionStartPos = -1;
    };

    const updateDropdownHighlight = () => {
      dropdown.querySelectorAll('.qrcode-var-item').forEach((item, idx) => {
        item.style.background = idx === selectedIndex ? '#e6f4ff' : '';
      });
    };

    const selectVariable = (variable) => {
      if (!variable) return;

      const value = textInput.value;
      const beforeMention = value.substring(0, mentionStartPos);
      const afterCursor = value.substring(textInput.selectionStart);

      textInput.value = beforeMention + '@' + variable.key + afterCursor;
      const newPos = beforeMention.length + variable.key.length + 1;
      textInput.setSelectionRange(newPos, newPos);
      textInput.focus();
      hideDropdown();
    };

    // Handle input for @ mentions
    const handleInput = () => {
      if (!hasVariables) return;

      const value = textInput.value;
      const cursorPos = textInput.selectionStart;

      // Find the @ symbol before cursor
      let atPos = -1;
      for (let i = cursorPos - 1; i >= 0; i--) {
        if (value[i] === '@') {
          atPos = i;
          break;
        }
        // Stop if we hit a space or special char (not part of variable name)
        if (value[i] === ' ' || value[i] === '\n' || value[i] === '\t') {
          break;
        }
      }

      if (atPos === -1) {
        hideDropdown();
        return;
      }

      mentionStartPos = atPos;
      const searchText = value.substring(atPos + 1, cursorPos).toLowerCase();

      // Filter variables
      const matches = qrCodeVariables.filter(v =>
        v.key.toLowerCase().includes(searchText) ||
        (v.label && v.label.toLowerCase().includes(searchText))
      );

      showDropdown(matches);
    };

    textInput.addEventListener('input', handleInput);

    // Handle keyboard navigation in dropdown
    textInput.addEventListener('keydown', (e) => {
      if (dropdown.style.display === 'none') {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          insertQRCode();
        }
        return;
      }

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        selectedIndex = Math.min(selectedIndex + 1, filteredVariables.length - 1);
        updateDropdownHighlight();
        // Scroll into view
        const item = dropdown.children[selectedIndex];
        if (item) item.scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        selectedIndex = Math.max(selectedIndex - 1, 0);
        updateDropdownHighlight();
        const item = dropdown.children[selectedIndex];
        if (item) item.scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter' || e.key === 'Tab') {
        if (selectedIndex >= 0 && filteredVariables[selectedIndex]) {
          e.preventDefault();
          selectVariable(filteredVariables[selectedIndex]);
        }
      } else if (e.key === 'Escape') {
        hideDropdown();
      }
    });

    // Hide dropdown on blur (with delay to allow click)
    textInput.addEventListener('blur', () => {
      setTimeout(() => {
        if (!dropdown.contains(document.activeElement)) {
          hideDropdown();
        }
      }, 150);
    });

    // Focus on text input and select all if editing
    textInput.focus();
    if (isEditing) {
      textInput.select();
    }

    const closeModal = () => {
      document.body.removeChild(modal);
    };

    const insertQRCode = async () => {
      const text = textInput.value.trim();
      const size = parseInt(sizeInput.value, 10);

      if (!text) {
        dispatchAlert('Please enter text or URL for the QR code.', 'warning');
        return;
      }

      if (isNaN(size) || size < 1 || size > 1000) {
        dispatchAlert('Please enter a valid size between 1 and 1000 pixels.', 'warning');
        return;
      }

      // For preview in editor, use the variable string itself so the user sees what it encodes
      // The actual QR will be regenerated at render time with real values
      const qrText = text;

      const style = styleSelect.value;
      const dataUrl = await qrCodeDataUrl(qrText, ` width="${size}" data-qrcode-style="${style}"`, size);

      editor.model.change(writer => {
        if (isEditing) {
          const selection = editor.model.document.selection;
          let elementToReplace = existingImageElement;

          if (!elementToReplace) {
            // Try to find the image element to replace
            const selectedElement = selection.getSelectedElement();
            if (selectedElement && (selectedElement.name === 'imageInline' || selectedElement.name === 'imageBlock')) {
              elementToReplace = selectedElement;
            } else {
              // Check nodes near the selection
              const position = selection.getFirstPosition();
              const nodeBefore = position.nodeBefore;
              const nodeAfter = position.nodeAfter;

              if (nodeBefore && (nodeBefore.name === 'imageInline' || nodeBefore.name === 'imageBlock')) {
                elementToReplace = nodeBefore;
              } else if (nodeAfter && (nodeAfter.name === 'imageInline' || nodeAfter.name === 'imageBlock')) {
                elementToReplace = nodeAfter;
              }
            }
          }

          if (elementToReplace) {
            // Update attributes on the existing element
            writer.setAttribute('src', dataUrl, elementToReplace);
            writer.setAttribute('alt', `QR Code: ${text}`, elementToReplace);
            writer.setAttribute('width', size.toString(), elementToReplace);
            writer.setAttribute('height', size.toString(), elementToReplace);
            writer.setAttribute('data-qrcode-value', text, elementToReplace);
            writer.setAttribute('data-qrcode-size', size.toString(), elementToReplace);
            if (style) {
              writer.setAttribute('data-qrcode-style', style, elementToReplace);
            } else {
              writer.removeAttribute('data-qrcode-style', elementToReplace);
            }
          } else {
            // If we can't find the element, just insert a new one
            const imageElement = writer.createElement('imageInline', {
              src: dataUrl,
              alt: `QR Code: ${text}`,
              width: size.toString(),
              height: size.toString(),
              'data-qrcode-value': text,
              'data-qrcode-size': size.toString(),
              ...(style && { 'data-qrcode-style': style })
            });
            const insertPosition = selection.getFirstPosition();
            editor.model.insertContent(imageElement, insertPosition);
          }
        } else {
          // Insert new image
          const imageElement = writer.createElement('imageInline', {
            src: dataUrl,
            alt: `QR Code: ${text}`,
            width: size.toString(),
            height: size.toString(),
            'data-qrcode-value': text,
            'data-qrcode-size': size.toString(),
            ...(style && { 'data-qrcode-style': style })
          });

          // Insert at the current selection position
          const selection = editor.model.document.selection;
          const insertPosition = selection.getFirstPosition();

          editor.model.insertContent(imageElement, insertPosition);
        }
      });

      closeModal();

    };

    cancelBtn.addEventListener('click', closeModal);
    insertBtn.addEventListener('click', insertQRCode);

    // Close on escape key
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        if (dropdown.style.display !== 'none') {
          hideDropdown();
        } else {
          closeModal();
          document.removeEventListener('keydown', handleEscape);
        }
      }
    };
    document.addEventListener('keydown', handleEscape);

    // Track where mousedown started to prevent closing when dragging from inside to outside
    let clickStartedInDialog = false;
    let preventModalClose = false;

    // Track mousedown - if it starts in dialog, mark it
    modal.addEventListener('mousedown', (e) => {
      // Check if mousedown started inside the dialog (not on modal background)
      clickStartedInDialog = dialog.contains(e.target) || e.target === dialog;
    });

    // Track mouseup - if mousedown was in dialog but mouseup is outside, prevent close
    modal.addEventListener('mouseup', (e) => {
      // If mousedown started in dialog but mouseup is on modal background, prevent close
      if (clickStartedInDialog && e.target === modal) {
        preventModalClose = true;
      }
      clickStartedInDialog = false; // Reset for next interaction
    });

    // Close on background click (but not on dialog content)
    modal.addEventListener('click', (e) => {
      // Only close if clicking directly on the modal background, not on dialog or its children
      if (e.target === modal) {
        // Check if we should prevent closing (due to drag from inside to outside)
        if (preventModalClose) {
          preventModalClose = false;
          return;
        }
        closeModal();
      }
    });

    // Prevent clicks inside dialog from closing the modal
    dialog.addEventListener('click', (e) => {
      e.stopPropagation();
    });
  }
  }

  return QRCodePlugin;
}
