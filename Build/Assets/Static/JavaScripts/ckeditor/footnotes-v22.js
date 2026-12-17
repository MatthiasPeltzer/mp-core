import {Command, Plugin} from '@ckeditor/ckeditor5-core';
import {addListToDropdown, createDropdown} from '@ckeditor/ckeditor5-ui';
import {Collection} from '@ckeditor/ckeditor5-utils';
import {ViewModel} from '@ckeditor/ckeditor5-ui';
import {
  getNextFootnoteNumber,
  parseFootnoteReference,
  parseFootnoteTarget
} from './footnotes-utils-v2.js';

const FOOTNOTES_HEADING_ID = 'footnotes-heading';
const FOOTNOTES_SECTION = 'footnotesSection';
const FOOTNOTES_HEADING = 'footnotesHeading';
const FOOTNOTE_LIST = 'footnoteList';
const FOOTNOTE_ITEM = 'footnoteItem';
const FOOTNOTE_REFERENCE = 'footnoteReference';
const FOOTNOTE_SUPERSCRIPT = 'footnoteSuperscript';
const FOOTNOTE_BACKLINK = 'footnoteBacklink';
const FOOTNOTE_NUMBER = 'footnoteNumber';
const FOOTNOTE_PLACEMENT = 'footnotePlacement';

const FOOTNOTE_PLACEMENT_ARTICLE = 'article';
const FOOTNOTE_PLACEMENT_CONTENT = 'content';
const FOOTNOTE_PLACEMENT_ATTRIBUTE = 'data-footnotes-placement';
const FOOTNOTE_REFERENCE_ATTRIBUTE = 'data-footnote-reference';

const FOOTNOTE_ICON = '<svg viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path d="M3 3h14v2H3V3zm0 5h10v2H3V8zm0 5h6v2H3v-2zm10 0h2v4h2v-4h2l-3-3-3 3z"/></svg>';

function getFootnotesLabel(editor, key, fallback) {
  const config = editor.config.get('footnotes') ?? {};
  return config.labels?.[key] || editor.t(fallback);
}

function isFootnotesSectionView(element) {
  return element?.is?.('element') === true
    && element.name === 'section'
    && element.getAttribute('aria-labelledby') === FOOTNOTES_HEADING_ID;
}

function isFootnotesHeadingView(element) {
  return element?.is?.('element') === true
    && element.name === 'h2'
    && element.getAttribute('id') === FOOTNOTES_HEADING_ID;
}

function isFootnoteListView(element) {
  return element?.is?.('element') === true
    && element.name === 'ol'
    && element.parent
    && isFootnotesSectionView(element.parent);
}

function isFootnoteItemView(element) {
  if (element?.is?.('element') !== true) {
    return false;
  }

  const number = parseFootnoteTarget(`#${element.getAttribute('id')}`);
  let parent = element.parent;

  while (parent && !isFootnotesSectionView(parent)) {
    parent = parent.parent;
  }

  return element.name === 'li'
    && element.getAttribute('role') === 'note'
    && number !== null
    && element.parent?.name === 'ol'
    && parent !== null;
}

function matchFootnotesSection(element) {
  return isFootnotesSectionView(element)
    ? {name: true, attributes: ['aria-labelledby']}
    : null;
}

function matchFootnotesHeading(element) {
  return isFootnotesHeadingView(element)
    ? {name: true, attributes: ['id']}
    : null;
}

function matchFootnoteList(element) {
  return isFootnoteListView(element) ? {name: true} : null;
}

function matchFootnoteItem(element) {
  return isFootnoteItemView(element)
    ? {name: true, attributes: ['id', 'role']}
    : null;
}

function getFootnoteItemPlacement(element) {
  const itemPlacement = element.getAttribute(FOOTNOTE_PLACEMENT_ATTRIBUTE);

  if (
    itemPlacement === FOOTNOTE_PLACEMENT_ARTICLE
    || itemPlacement === FOOTNOTE_PLACEMENT_CONTENT
  ) {
    return itemPlacement;
  }

  let parent = element.parent;

  while (parent && !isFootnotesSectionView(parent)) {
    parent = parent.parent;
  }

  return parent?.getAttribute(FOOTNOTE_PLACEMENT_ATTRIBUTE)
    === FOOTNOTE_PLACEMENT_CONTENT
    ? FOOTNOTE_PLACEMENT_CONTENT
    : FOOTNOTE_PLACEMENT_ARTICLE;
}

function matchFootnoteReference(element) {
  if (element?.is?.('element') !== true) {
    return null;
  }

  const number = parseFootnoteTarget(element.getAttribute('href'));

  if (
    element.name !== 'a'
    || number === null
    || element.getAttribute('id') !== `fnref-${number}`
    || element.getAttribute('aria-describedby') !== FOOTNOTES_HEADING_ID
  ) {
    return null;
  }

  return {
    name: true,
    attributes: ['href', 'id', 'aria-describedby']
  };
}

function matchFootnoteBacklink(element) {
  if (element?.is?.('element') !== true) {
    return null;
  }

  const number = parseFootnoteReference(element.getAttribute('href'));

  if (
    element.name !== 'a'
    || number === null
    || !element.hasAttribute('aria-label')
  ) {
    return null;
  }

  return {
    name: true,
    attributes: ['href', 'aria-label']
  };
}

function findElement(element, elementName) {
  for (const child of element.getChildren()) {
    if (child.is('element', elementName)) {
      return child;
    }

    if (child.is('element')) {
      const result = findElement(child, elementName);

      if (result) {
        return result;
      }
    }
  }

  return null;
}

function collectFootnoteNumbers(element, numbers = []) {
  for (const child of element.getChildren()) {
    if (child.is('$text') && child.hasAttribute(FOOTNOTE_REFERENCE)) {
      numbers.push(child.getAttribute(FOOTNOTE_REFERENCE));
    }

    if (child.is('element', FOOTNOTE_ITEM) && child.hasAttribute(FOOTNOTE_NUMBER)) {
      numbers.push(child.getAttribute(FOOTNOTE_NUMBER));
    }

    if (child.is('element')) {
      collectFootnoteNumbers(child, numbers);
    }
  }

  return numbers;
}

function hasFootnoteReference(item) {
  return (
    item?.is?.('$text') === true
    || item?.is?.('$textProxy') === true
  ) && item.hasAttribute(FOOTNOTE_REFERENCE);
}

function findFootnoteItem(element, footnoteNumber) {
  for (const child of element.getChildren()) {
    if (
      child.is('element', FOOTNOTE_ITEM)
      && child.getAttribute(FOOTNOTE_NUMBER) === footnoteNumber
    ) {
      return child;
    }

    if (child.is('element')) {
      const result = findFootnoteItem(child, footnoteNumber);

      if (result) {
        return result;
      }
    }
  }

  return null;
}

function getSelectedFootnoteReferenceNumber(model) {
  const selection = model.document.selection;
  const position = selection.getFirstPosition();
  const candidates = position
    ? [position.textNode, position.nodeBefore, position.nodeAfter]
    : [];

  for (const item of candidates) {
    if (hasFootnoteReference(item)) {
      return item.getAttribute(FOOTNOTE_REFERENCE);
    }
  }

  for (const range of selection.getRanges()) {
    for (const item of range.getItems()) {
      if (hasFootnoteReference(item)) {
        return item.getAttribute(FOOTNOTE_REFERENCE);
      }
    }
  }

  return null;
}

function getSelectedFootnoteItem(model) {
  let element =   model.document.selection.getFirstPosition()?.parent;

  while (element && !element.is('element', FOOTNOTE_ITEM)) {
    element = element.parent;
  }

  if (element) {
    return element;
  }

  const root = model.document.getRoot();
  const referenceNumber = getSelectedFootnoteReferenceNumber(model);

  return root && referenceNumber !== null
    ? findFootnoteItem(root, referenceNumber)
    : null;
}

function getViewFootnoteReferenceNumber(target) {
  let element = target;

  while (element) {
    if (
      element?.is?.('element')
      && typeof element.getAttribute === 'function'
    ) {
      const reference = element.getAttribute(FOOTNOTE_REFERENCE_ATTRIBUTE);
      const match = typeof reference === 'string'
        ? reference.match(/^([1-9][0-9]*)$/)
        : null;

      if (match) {
        return Number.parseInt(match[1], 10);
      }
    }

    element = element?.parent;
  }

  return null;
}

function getPlacementNumbers(model, root, selectedItem) {
  const list = root ? findElement(root, FOOTNOTE_LIST) : null;

  if (!list || !selectedItem) {
    return {};
  }

  const items = Array.from(list.getChildren());
  const result = {};
  const referenceOrder = new Map();
  let referenceIndex = 0;

  for (const {item} of model.createRangeIn(root)) {
    if (item.is('$textProxy') && item.hasAttribute(FOOTNOTE_REFERENCE)) {
      const number = item.getAttribute(FOOTNOTE_REFERENCE);

      if (!referenceOrder.has(number)) {
        referenceOrder.set(number, referenceIndex);
        referenceIndex += 1;
      }
    }
  }

  for (const targetPlacement of [
    FOOTNOTE_PLACEMENT_ARTICLE,
    FOOTNOTE_PLACEMENT_CONTENT
  ]) {
    const getPlacement = item => item === selectedItem
      ? targetPlacement
      : item.getAttribute(FOOTNOTE_PLACEMENT)
        ?? FOOTNOTE_PLACEMENT_ARTICLE;
    const sortedItems = [...items].sort((left, right) => {
      const leftLocal = getPlacement(left) === FOOTNOTE_PLACEMENT_CONTENT;
      const rightLocal = getPlacement(right) === FOOTNOTE_PLACEMENT_CONTENT;

      if (leftLocal !== rightLocal) {
        return Number(leftLocal) - Number(rightLocal);
      }

      return (
        referenceOrder.get(left.getAttribute(FOOTNOTE_NUMBER))
          ?? Number.MAX_SAFE_INTEGER
      ) - (
        referenceOrder.get(right.getAttribute(FOOTNOTE_NUMBER))
          ?? Number.MAX_SAFE_INTEGER
      );
    });
    const counters = {
      [FOOTNOTE_PLACEMENT_ARTICLE]: 0,
      [FOOTNOTE_PLACEMENT_CONTENT]: 0
    };

    for (const item of sortedItems) {
      const placement = getPlacement(item);
      counters[placement] += 1;

      if (item === selectedItem) {
        result[targetPlacement] = counters[placement];
        break;
      }
    }
  }

  return result;
}

class InsertFootnoteCommand extends Command {
  execute() {
    const model = this.editor.model;
    const root = model.document.getRoot();

    if (!root) {
      return;
    }

    const footnoteNumber = getNextFootnoteNumber(collectFootnoteNumbers(root));
    const placeholder = getFootnotesLabel(
      this.editor,
      'placeholder',
      'Enter footnote text.'
    );

    model.change(writer => {
      const content = writer.createDocumentFragment();
      writer.appendText(' ', content);
      writer.appendText(
        `[${footnoteNumber}]`,
        {
          [FOOTNOTE_REFERENCE]: footnoteNumber,
          [FOOTNOTE_SUPERSCRIPT]: true
        },
        content
      );
      model.insertContent(content);

      let section = findElement(root, FOOTNOTES_SECTION);
      let list = section ? findElement(section, FOOTNOTE_LIST) : null;

      if (!section) {
        section = writer.createElement(FOOTNOTES_SECTION, {
          [FOOTNOTE_PLACEMENT]: FOOTNOTE_PLACEMENT_ARTICLE
        });
        const heading = writer.createElement(FOOTNOTES_HEADING);
        list = writer.createElement(FOOTNOTE_LIST);

        writer.append(heading, section);
        writer.append(list, section);
        writer.append(section, root);
      } else if (!list) {
        list = writer.createElement(FOOTNOTE_LIST);
        writer.append(list, section);
      }

      const item = writer.createElement(FOOTNOTE_ITEM, {
        [FOOTNOTE_NUMBER]: footnoteNumber,
        [FOOTNOTE_PLACEMENT]: FOOTNOTE_PLACEMENT_ARTICLE
      });
      const backlinkLabel = getFootnotesLabel(
        this.editor,
        'backlink',
        'Back to reference'
      );

      writer.appendText(placeholder, item);
      writer.appendText(' ', item);
      writer.appendText('↩', {
        [FOOTNOTE_BACKLINK]: {
          number: footnoteNumber,
          label: `${backlinkLabel} ${footnoteNumber}`
        }
      }, item);
      writer.append(item, list);

      const start = writer.createPositionAt(item, 0);
      const end = writer.createPositionAt(item, placeholder.length);
      writer.setSelection(writer.createRange(start, end));
    });
  }

  refresh() {
    const model = this.editor.model;
    this.isEnabled = model.schema.checkAttributeInSelection(
      model.document.selection,
      FOOTNOTE_REFERENCE
    );
  }
}

class SetFootnotesPlacementCommand extends Command {
  selectedItem = null;
  placementNumbers = {};

  constructor(editor) {
    super(editor);
    this.listenTo(editor.model.document.selection, 'change:range', () => {
      const element = getSelectedFootnoteItem(editor.model);

      if (element) {
        this.selectedItem = element;
      }
    });
    this.listenTo(editor.editing.view.document, 'mousedown', (event, data) => {
      const referenceNumber = getViewFootnoteReferenceNumber(data.target);
      const root = editor.model.document.getRoot();

      if (referenceNumber === null || !root) {
        return;
      }

      const item = findFootnoteItem(root, referenceNumber);

      if (item) {
        this.selectedItem = item;
        this.refresh();
      }
    });
  }

  execute(placement) {
    if (
      placement !== FOOTNOTE_PLACEMENT_ARTICLE
      && placement !== FOOTNOTE_PLACEMENT_CONTENT
    ) {
      return;
    }

    const model = this.editor.model;
    const element = getSelectedFootnoteItem(model)
      ?? this.selectedItem;

    if (!element) {
      return;
    }

    model.change(writer => {
      writer.setAttribute(FOOTNOTE_PLACEMENT, placement, element);
    });
  }

  refresh() {
    const element = getSelectedFootnoteItem(this.editor.model);

    if (element) {
      this.selectedItem = element;
    } else if (this.selectedItem?.root === null) {
      this.selectedItem = null;
    }

    this.isEnabled = (element ?? this.selectedItem) !== null;
    const selectedItem = element ?? this.selectedItem;
    this.value = selectedItem?.getAttribute(FOOTNOTE_PLACEMENT)
      ?? FOOTNOTE_PLACEMENT_ARTICLE;
    this.placementNumbers = getPlacementNumbers(
      this.editor.model,
      this.editor.model.document.getRoot(),
      selectedItem
    );
  }
}

class FootnotesEditing extends Plugin {
  static get pluginName() {
    return 'FootnotesEditing';
  }

  init() {
    const {conversion, commands, model} = this.editor;
    const {schema} = model;

    schema.register(FOOTNOTES_SECTION, {
      allowAttributes: FOOTNOTE_PLACEMENT,
      allowChildren: [FOOTNOTES_HEADING, FOOTNOTE_LIST],
      allowIn: '$root',
      isBlock: true,
      isLimit: true
    });
    schema.register(FOOTNOTES_HEADING, {
      allowIn: FOOTNOTES_SECTION,
      isBlock: true,
      isObject: true
    });
    schema.register(FOOTNOTE_LIST, {
      allowChildren: FOOTNOTE_ITEM,
      allowIn: FOOTNOTES_SECTION,
      isBlock: true
    });
    schema.register(FOOTNOTE_ITEM, {
      allowAttributes: [FOOTNOTE_NUMBER, FOOTNOTE_PLACEMENT],
      allowIn: FOOTNOTE_LIST,
      allowContentOf: '$block',
      inheritAllFrom: '$block'
    });
    schema.extend('$text', {
      allowAttributes: [
        FOOTNOTE_REFERENCE,
        FOOTNOTE_SUPERSCRIPT,
        FOOTNOTE_BACKLINK
      ]
    });

    conversion.for('upcast').elementToElement({
      view: matchFootnotesSection,
      model: (viewElement, {writer}) => {
        const placement = viewElement.getAttribute(FOOTNOTE_PLACEMENT_ATTRIBUTE);
        return writer.createElement(FOOTNOTES_SECTION, {
          [FOOTNOTE_PLACEMENT]:
            placement === FOOTNOTE_PLACEMENT_CONTENT
              ? FOOTNOTE_PLACEMENT_CONTENT
              : FOOTNOTE_PLACEMENT_ARTICLE
        });
      },
      converterPriority: 'highest'
    });
    conversion.for('upcast').elementToElement({
      view: matchFootnoteList,
      model: FOOTNOTE_LIST,
      converterPriority: 'highest'
    });
    conversion.for('upcast').add(dispatcher => {
      dispatcher.on('element:h2', (event, data, conversionApi) => {
        const match = matchFootnotesHeading(data.viewItem);

        if (
          match === null
          || !conversionApi.consumable.test(data.viewItem, match)
        ) {
          return;
        }

        const heading = conversionApi.writer.createElement(FOOTNOTES_HEADING);

        if (!conversionApi.safeInsert(heading, data.modelCursor)) {
          return;
        }

        conversionApi.consumable.consume(data.viewItem, match);
        conversionApi.updateConversionResult(heading, data);
        event.stop();
      }, {priority: 'highest'});

      dispatcher.on('element:ol', (event, data, conversionApi) => {
        const nestedList = data.viewItem;
        let parent = nestedList.parent;

        if (
          parent?.name !== 'ol'
          || !conversionApi.consumable.test(nestedList, {name: true})
        ) {
          return;
        }

        while (parent && !isFootnotesSectionView(parent)) {
          parent = parent.parent;
        }

        if (!parent) {
          return;
        }

        conversionApi.consumable.consume(nestedList, {name: true});

        for (const child of nestedList.getChildren()) {
          if (!isFootnoteItemView(child)) {
            conversionApi.consumable.consume(child, {name: true});
          }
        }

        const result = conversionApi.convertChildren(
          nestedList,
          data.modelCursor
        );
        data.modelRange = result.modelRange;
        data.modelCursor = result.modelCursor;
        event.stop();
      }, {priority: 'highest'});

      dispatcher.on('element:li', (event, data, conversionApi) => {
        const match = matchFootnoteItem(data.viewItem);

        if (
          match === null
          || !conversionApi.consumable.test(data.viewItem, match)
        ) {
          return;
        }

        const modelElement = conversionApi.writer.createElement(FOOTNOTE_ITEM, {
          [FOOTNOTE_NUMBER]: parseFootnoteTarget(
            `#${data.viewItem.getAttribute('id')}`
          ),
          [FOOTNOTE_PLACEMENT]:
            getFootnoteItemPlacement(data.viewItem)
        });

        if (!conversionApi.safeInsert(modelElement, data.modelCursor)) {
          return;
        }

        conversionApi.consumable.consume(data.viewItem, match);
        conversionApi.convertChildren(data.viewItem, modelElement);
        conversionApi.updateConversionResult(modelElement, data);
        event.stop();
      }, {priority: 'highest'});
    });
    conversion.for('upcast').elementToAttribute({
      view: matchFootnoteReference,
      model: {
        key: FOOTNOTE_REFERENCE,
        value: viewElement => parseFootnoteTarget(
          viewElement.getAttribute('href')
        )
      },
      converterPriority: 'highest'
    });
    conversion.for('upcast').elementToAttribute({
      view: matchFootnoteBacklink,
      model: {
        key: FOOTNOTE_BACKLINK,
        value: (viewElement) => ({
          number: parseFootnoteReference(viewElement.getAttribute('href')),
          label: viewElement.getAttribute('aria-label')
        })
      },
      converterPriority: 'highest'
    });

    conversion.for('dataDowncast').elementToElement({
      model: FOOTNOTES_SECTION,
      view: (modelElement, {writer}) => {
        const placement = modelElement.getAttribute(FOOTNOTE_PLACEMENT)
          ?? FOOTNOTE_PLACEMENT_ARTICLE;
        return writer.createContainerElement('section', {
          'aria-labelledby': FOOTNOTES_HEADING_ID,
          [FOOTNOTE_PLACEMENT_ATTRIBUTE]: placement
        });
      }
    });
    conversion.for('editingDowncast').elementToElement({
      model: FOOTNOTES_SECTION,
      view: (modelElement, {writer}) => writer.createContainerElement('section', {
        class: 'ck-footnotes'
      })
    });
    conversion.for('editingDowncast').elementToElement({
      model: {
        name: FOOTNOTE_ITEM,
        attributes: [FOOTNOTE_NUMBER, FOOTNOTE_PLACEMENT]
      },
      view: (modelElement, {writer}) => {
        const placement = modelElement.getAttribute(FOOTNOTE_PLACEMENT)
          ?? FOOTNOTE_PLACEMENT_ARTICLE;
        const isContent = placement === FOOTNOTE_PLACEMENT_CONTENT;

        return writer.createContainerElement('li', {
          class: `ck-footnote-item ck-footnote-item-${placement}`,
          'data-footnote-group-label': isContent
            ? getFootnotesLabel(
              this.editor,
              'placementContent',
              'After this content element'
            )
            : getFootnotesLabel(
              this.editor,
              'placementArticle',
              'At end of article'
            ),
          'data-footnotes-placement': placement
        });
      }
    });
    conversion.for('dataDowncast').elementToElement({
      model: FOOTNOTES_HEADING,
      view: (modelElement, {writer}) => writer.createEmptyElement('h2', {
        id: FOOTNOTES_HEADING_ID
      })
    });
    conversion.for('editingDowncast').elementToElement({
      model: FOOTNOTES_HEADING,
      view: (modelElement, {writer}) => writer.createContainerElement('h2', {
        'aria-hidden': 'true',
        class: 'ck-footnotes-heading',
      })
    });
    conversion.for('downcast').elementToElement({
      model: FOOTNOTE_LIST,
      view: (modelElement, {writer}) => writer.createContainerElement('ol')
    });
    conversion.for('dataDowncast').elementToElement({
      model: {
        name: FOOTNOTE_ITEM,
        attributes: [FOOTNOTE_NUMBER, FOOTNOTE_PLACEMENT]
      },
      view: (modelElement, {writer}) => {
        const number = modelElement.getAttribute(FOOTNOTE_NUMBER);
        return writer.createContainerElement('li', {
          id: `fn-${number}`,
          [FOOTNOTE_PLACEMENT_ATTRIBUTE]:
            modelElement.getAttribute(FOOTNOTE_PLACEMENT)
              ?? FOOTNOTE_PLACEMENT_ARTICLE,
          role: 'note'
        });
      }
    });
    conversion.for('dataDowncast').attributeToElement({
      model: FOOTNOTE_REFERENCE,
      view: (number, {writer}) => writer.createAttributeElement('a', {
        href: `#fn-${number}`,
        id: `fnref-${number}`,
        'aria-describedby': FOOTNOTES_HEADING_ID
      }, {priority: 10})
    });
    conversion.for('editingDowncast').attributeToElement({
      model: FOOTNOTE_REFERENCE,
      view: (number, {writer}) => writer.createAttributeElement('a', {
        [FOOTNOTE_REFERENCE_ATTRIBUTE]: String(number)
      }, {priority: 10})
    });
    conversion.for('downcast').attributeToElement({
      model: FOOTNOTE_SUPERSCRIPT,
      view: (value, {writer}) => value
        ? writer.createAttributeElement('sup', {}, {priority: 5})
        : null
    });

    model.document.registerPostFixer(writer => {
      const root = model.document.getRoot();

      if (!root) {
        return false;
      }

      let changed = false;

      const list = findElement(root, FOOTNOTE_LIST);

      if (list) {
        const referenceOrder = new Map();
        let referenceIndex = 0;

        for (const {item} of model.createRangeIn(root)) {
          if (
            item.is('$textProxy')
            && item.hasAttribute(FOOTNOTE_REFERENCE)
          ) {
            const number = item.getAttribute(FOOTNOTE_REFERENCE);

            if (!referenceOrder.has(number)) {
              referenceOrder.set(number, referenceIndex);
              referenceIndex += 1;
            }
          }
        }

        const items = Array.from(list.getChildren());
        const itemOrder = new Map(
          items.map((item, index) => [item, index])
        );
        const sortedItems = [...items].sort((left, right) => {
          const leftIsLocal = left.getAttribute(FOOTNOTE_PLACEMENT)
            === FOOTNOTE_PLACEMENT_CONTENT;
          const rightIsLocal = right.getAttribute(FOOTNOTE_PLACEMENT)
            === FOOTNOTE_PLACEMENT_CONTENT;

          if (leftIsLocal !== rightIsLocal) {
            return Number(leftIsLocal) - Number(rightIsLocal);
          }

          const leftReference = referenceOrder.get(
            left.getAttribute(FOOTNOTE_NUMBER)
          ) ?? Number.MAX_SAFE_INTEGER;
          const rightReference = referenceOrder.get(
            right.getAttribute(FOOTNOTE_NUMBER)
          ) ?? Number.MAX_SAFE_INTEGER;

          return leftReference - rightReference
            || itemOrder.get(left) - itemOrder.get(right);
        });

        if (items.some((item, index) => item !== sortedItems[index])) {
          sortedItems.forEach(item => {
            writer.move(writer.createRangeOn(item), list, 'end');
          });
          changed = true;
        }

        const displayNumbers = new Map();
        const counters = {
          [FOOTNOTE_PLACEMENT_ARTICLE]: 0,
          [FOOTNOTE_PLACEMENT_CONTENT]: 0
        };

        for (const item of sortedItems) {
          const placement = item.getAttribute(FOOTNOTE_PLACEMENT)
            ?? FOOTNOTE_PLACEMENT_ARTICLE;
          counters[placement] += 1;
          displayNumbers.set(
            item.getAttribute(FOOTNOTE_NUMBER),
            counters[placement]
          );
        }

        for (const {item, previousPosition} of model.createRangeIn(root)) {
          if (
            !item.is('$textProxy')
            || !item.hasAttribute(FOOTNOTE_REFERENCE)
          ) {
            continue;
          }

          const footnoteNumber = item.getAttribute(FOOTNOTE_REFERENCE);
          const displayNumber = displayNumbers.get(footnoteNumber);

          if (
            displayNumber !== undefined
            && item.data !== `[${displayNumber}]`
          ) {
            const attributes = Object.fromEntries(item.getAttributes());
            const range = writer.createRange(
              previousPosition,
              previousPosition.getShiftedBy(item.data.length)
            );
            writer.remove(range);
            writer.insertText(
              `[${displayNumber}]`,
              attributes,
              previousPosition
            );
            changed = true;
            break;
          }
        }
      }

      for (const {item} of model.createRangeIn(root)) {
        if (
          !item.is('$textProxy')
          || !item.hasAttribute(FOOTNOTE_REFERENCE)
        ) {
          continue;
        }

        if (!item.hasAttribute(FOOTNOTE_SUPERSCRIPT)) {
          writer.setAttribute(FOOTNOTE_SUPERSCRIPT, true, item);
          changed = true;
        }

      }

      return changed;
    });
    const syncEditingReferenceNumbers = () => {
      const root = model.document.getRoot();
      const domRoot = this.editor.editing.view.getDomRoot();

      if (!root || !domRoot) {
        return;
      }

      const list = findElement(root, FOOTNOTE_LIST);

      if (!list) {
        return;
      }

      const referenceOrder = new Map();
      let referenceIndex = 0;

      for (const {item} of model.createRangeIn(root)) {
        if (item.is('$textProxy') && item.hasAttribute(FOOTNOTE_REFERENCE)) {
          const number = item.getAttribute(FOOTNOTE_REFERENCE);

          if (!referenceOrder.has(number)) {
            referenceOrder.set(number, referenceIndex);
            referenceIndex += 1;
          }
        }
      }

      const counters = {
        [FOOTNOTE_PLACEMENT_ARTICLE]: 0,
        [FOOTNOTE_PLACEMENT_CONTENT]: 0
      };
      const displayNumbers = new Map();
      const sortedItems = [...list.getChildren()].sort((left, right) => {
        const leftPlacement = left.getAttribute(FOOTNOTE_PLACEMENT)
          ?? FOOTNOTE_PLACEMENT_ARTICLE;
        const rightPlacement = right.getAttribute(FOOTNOTE_PLACEMENT)
          ?? FOOTNOTE_PLACEMENT_ARTICLE;

        if (leftPlacement !== rightPlacement) {
          return leftPlacement === FOOTNOTE_PLACEMENT_ARTICLE ? -1 : 1;
        }

        return (
          referenceOrder.get(left.getAttribute(FOOTNOTE_NUMBER))
            ?? Number.MAX_SAFE_INTEGER
        ) - (
          referenceOrder.get(right.getAttribute(FOOTNOTE_NUMBER))
            ?? Number.MAX_SAFE_INTEGER
        );
      });

      for (const item of sortedItems) {
        const placement = item.getAttribute(FOOTNOTE_PLACEMENT)
          ?? FOOTNOTE_PLACEMENT_ARTICLE;
        counters[placement] += 1;
        displayNumbers.set(
          item.getAttribute(FOOTNOTE_NUMBER),
          counters[placement]
        );
      }

      for (const anchor of domRoot.querySelectorAll(
        `a[${FOOTNOTE_REFERENCE_ATTRIBUTE}]`
      )) {
        const number = Number.parseInt(
          anchor.getAttribute(FOOTNOTE_REFERENCE_ATTRIBUTE) ?? '',
          10
        );
        const displayNumber = displayNumbers.get(number);

        if (displayNumber !== undefined) {
          anchor.setAttribute('data-footnote-display', String(displayNumber));
        }
      }
    };
    model.document.on('change:data', () => {
      queueMicrotask(syncEditingReferenceNumbers);
    });
    queueMicrotask(syncEditingReferenceNumbers);
    conversion.for('dataDowncast').attributeToElement({
      model: FOOTNOTE_BACKLINK,
      view: (value, {writer}) => {
        if (
          typeof value !== 'object'
          || value === null
          || !Number.isSafeInteger(value.number)
          || typeof value.label !== 'string'
        ) {
          return null;
        }

        return writer.createAttributeElement('a', {
          href: `#fnref-${value.number}`,
          'aria-label': value.label
        });
      }
    });
    conversion.for('editingDowncast').attributeToElement({
      model: FOOTNOTE_BACKLINK,
      view: (value, {writer}) => value
        ? writer.createAttributeElement('span', {
          'aria-hidden': 'true',
          class: 'ck-footnote-backlink'
        })
        : null
    });

    commands.add('insertFootnote', new InsertFootnoteCommand(this.editor));
    commands.add(
      'setFootnotesPlacement',
      new SetFootnotesPlacementCommand(this.editor)
    );
  }
}

class FootnotesUI extends Plugin {
  static get pluginName() {
    return 'FootnotesUI';
  }

  init() {
    const editor = this.editor;

    editor.ui.componentFactory.add('footnote', locale => {
      const insertCommand = editor.commands.get('insertFootnote');
      const placementCommand = editor.commands.get('setFootnotesPlacement');
      const dropdownView = createDropdown(locale);
      const items = new Collection();

      items.add({
        type: 'button',
        model: new ViewModel({
          id: 'insertFootnote',
          label: getFootnotesLabel(editor, 'insert', 'Insert footnote'),
          withText: true
        })
      });
      items.add({type: 'separator'});
      const articlePlacementItem = new ViewModel({
        id: `placement:${FOOTNOTE_PLACEMENT_ARTICLE}`,
        label: getFootnotesLabel(editor, 'placementArticle', 'At end of article'),
        isOn: false,
        isToggleable: true,
        withText: true
      });
      const contentPlacementItem = new ViewModel({
        id: `placement:${FOOTNOTE_PLACEMENT_CONTENT}`,
        label: getFootnotesLabel(
          editor,
          'placementContent',
          'After this content element'
        ),
        isOn: false,
        isToggleable: true,
        withText: true
      });
      items.add({
        type: 'button',
        model: articlePlacementItem
      });
      items.add({
        type: 'button',
        model: contentPlacementItem
      });

      addListToDropdown(dropdownView, items);
      dropdownView.buttonView.set({
        icon: FOOTNOTE_ICON,
        label: getFootnotesLabel(editor, 'insert', 'Insert footnote'),
        tooltip: true,
        withText: false
      });
      dropdownView.bind('isEnabled').to(insertCommand);
      dropdownView.on('execute', event => {
        const itemId = event.source.id;

        if (itemId === 'insertFootnote') {
          editor.execute('insertFootnote');
        } else if (itemId?.startsWith('placement:')) {
          editor.execute(
            'setFootnotesPlacement',
            itemId.slice('placement:'.length)
          );
        }

        editor.editing.view.focus();
      });

      dropdownView.on('change:isOpen', () => {
        placementCommand.refresh();
        articlePlacementItem.set({
          isEnabled: placementCommand.isEnabled,
          isOn: placementCommand.value === FOOTNOTE_PLACEMENT_ARTICLE,
          label: `${getFootnotesLabel(
            editor,
            'placementArticle',
            'At end of article'
          )} — [${placementCommand.placementNumbers[
            FOOTNOTE_PLACEMENT_ARTICLE
          ] ?? '?'}]`
        });
        contentPlacementItem.set({
          isEnabled: placementCommand.isEnabled,
          isOn: placementCommand.value === FOOTNOTE_PLACEMENT_CONTENT,
          label: `${getFootnotesLabel(
            editor,
            'placementContent',
            'After this content element'
          )} — [${placementCommand.placementNumbers[
            FOOTNOTE_PLACEMENT_CONTENT
          ] ?? '?'}]`
        });
      });

      return dropdownView;
    });
  }
}

/**
 * Adds semantic, bidirectionally linked footnotes to CKEditor 5.
 */
export class Footnotes extends Plugin {
  static get pluginName() {
    return 'Footnotes';
  }

  static get requires() {
    return [FootnotesEditing, FootnotesUI];
  }
}

export default Footnotes;
