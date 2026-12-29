'use strict';

// Dependency-free regression tests for root/www/luci-static/resources/menu-ridge.js.
// The theme source is evaluated in a sandbox with minimal DOM, LuCI ui.menu and
// translation stubs; no packages outside the Node standard library are required.

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const themeScript = path.join(
	__dirname, '..', 'root', 'www', 'luci-static', 'resources', 'menu-ridge.js'
);

function makeElement(tag, attributes) {
	const element = {
		tag,
		attributes: {},
		children: [],
		style: {},
		hidden: false,
		listeners: {},
		appendChild(child) {
			element.children.push(child);
			return child;
		},
		replaceChildren(...children) {
			element.children = children;
		},
		addEventListener(type, handler) {
			(element.listeners[type] ??= []).push(handler);
		},
		setAttribute(name, value) {
			element.attributes[name] = String(value);
		},
		getAttribute(name) {
			return element.attributes[name] ?? null;
		},
		focus() {
			element.focused = true;
		}
	};

	// Mirror LuCI's dom.create(): on* keys bind event listeners, everything
	// else becomes an attribute.
	for (const [name, value] of Object.entries(attributes ?? {})) {
		if (name.startsWith('on') && typeof value === 'function')
			element.addEventListener(name.slice(2), value);
		else
			element.setAttribute(name, value);
	}

	return element;
}

// Match LuCI's title and satisfied checks for the nodes used in these fixtures.
function getChildren(tree) {
	return Object.entries(tree.children ?? {})
		.filter(([, child]) => child.satisfied && Object.hasOwn(child, 'title'))
		.map(([name, child]) => ({ ...child, name }));
}

function loadThemeScript({
	elements = {}, menuLoad = null, consoleError = null, reload = null,
	requestpath = [], dispatchpath = []
} = {}) {
	const sandbox = {
		document: {
			querySelector: selector => elements[selector] ?? null,
			createElement: tag => makeElement(tag),
			createElementNS: (ns, tag) => makeElement(tag)
		},
		baseclass: { extend: definition => definition },
		ui: { menu: { load: menuLoad ?? (() => Promise.resolve({})), getChildren } },
		E: (tag, attributes, children) => {
			const element = makeElement(tag, attributes);
			if (children != null)
				element.children.push(...[children].flat());
			return element;
		},
		_: message => message,
		console: { error: consoleError ?? (() => {}) },
		location: { reload: reload ?? (() => {}) },
		L: {
			env: { dispatchpath, requestpath },
			url: (...segments) => `/${segments.join('/')}`,
			media: name => `/luci-static/ridge/${name}`
		}
	};

	const source = fs.readFileSync(themeScript, 'utf8');
	return vm.runInNewContext(`(function() {\n${source}\n})();`, sandbox);
}

function textOf(node) {
	if (typeof node === 'string')
		return node;
	return (node.children ?? []).map(textOf).join('');
}

function findButtons(root) {
	const buttons = [];
	(function walk(node) {
		for (const child of node.children ?? []) {
			if (typeof child !== 'string') {
				if (child.tag === 'button')
					buttons.push(child);
				walk(child);
			}
		}
	})(root);
	return buttons;
}

test('rejected menu load reports the error in the status region with a reload button', async () => {
	const statusRegion = makeElement('div', { id: 'ridge-menu-status', role: 'status' });
	const topmenu = makeElement('ul', { id: 'topmenu' });
	const consoleErrors = [];
	const menu = loadThemeScript({
		elements: { '#ridge-menu-status': statusRegion, '#topmenu': topmenu },
		menuLoad: () => Promise.reject(new Error('menu unavailable')),
		consoleError: (...args) => consoleErrors.push(args)
	});

	menu.__init__();
	await new Promise(resolve => setImmediate(resolve));

	assert.equal(statusRegion.children.length, 1);
	const alert = statusRegion.children[0];
	assert.equal(alert.attributes.class, 'alert-message error');
	assert.ok(textOf(alert).includes('Could not load navigation.'));

	const buttons = findButtons(alert);
	assert.equal(buttons.length, 1);
	const [reload] = buttons;
	assert.equal(textOf(reload), 'Reload page');
	assert.equal(reload.attributes.type, 'button');
	assert.equal(typeof reload.listeners.click[0], 'function');

	assert.equal(consoleErrors.length, 1);
	assert.equal(consoleErrors[0][0].message, 'menu unavailable');

	assert.equal(topmenu.children.length, 0);
	assert.ok(!statusRegion.focused);
	assert.ok(!reload.focused);
});

test('reload button is keyboard-operable and reloads the page', async () => {
	const statusRegion = makeElement('div', { id: 'ridge-menu-status', role: 'status' });
	const reloads = [];
	const menu = loadThemeScript({
		elements: { '#ridge-menu-status': statusRegion },
		menuLoad: () => Promise.reject(new Error('menu unavailable')),
		reload: () => reloads.push(true)
	});

	menu.__init__();
	await new Promise(resolve => setImmediate(resolve));

	const [reload] = findButtons(statusRegion.children[0]);
	assert.equal(reload.attributes.type, 'button');
	assert.equal(typeof reload.listeners.click[0], 'function');

	reload.listeners.click[0]();
	assert.equal(reloads.length, 1);
});

test('render uses the dispatched path through an untitled node to build nested tabs', () => {
	const tabmenu = makeElement('div', { id: 'tabmenu' });
	const topmenu = makeElement('ul', { id: 'topmenu' });
	const modemenu = makeElement('ul', { id: 'modemenu' });
	modemenu.hidden = true; // initial render, as in header.ut
	const menu = loadThemeScript({
		elements: {
			'#tabmenu': tabmenu,
			'#topmenu': topmenu,
			'#modemenu': modemenu,
			'#ridge-toggle': makeElement('button'),
			'#ridge-nav': makeElement('aside')
		},
		requestpath: ['admin', 'services', 'plain'],
		dispatchpath: ['admin', 'services', 'hub', 'alpha', 'delta']
	});

	const tree = {
		name: 'root',
		children: {
			admin: {
				name: 'admin',
				title: 'Administration',
				satisfied: true,
				children: {
					services: {
						name: 'services',
						title: 'Services',
						satisfied: true,
						children: {
							hub: {
								// LuCI omits this untitled node from its visible children.
								satisfied: true,
								children: {
									alpha: {
										name: 'alpha',
										title: 'Alpha',
										satisfied: true,
										children: {
											delta: { title: 'Delta', satisfied: true }
										}
									},
									beta: { title: 'Beta', satisfied: true },
									restricted: { title: 'Restricted', satisfied: false }
								}
							},
							plain: { title: 'Plain', satisfied: true }
						}
					}
				}
			}
		}
	};

	menu.groupLabel = group => [group.title];
	menu.render(tree);

	// The sidebar renders for the mode chosen by the requested path, while the
	// tabs descend through the dispatched path; a single mode keeps #modemenu
	// hidden and empty.
	assert.equal(topmenu.children.length, 1);
	assert.equal(modemenu.children.length, 0);
	assert.equal(modemenu.hidden, true);

	assert.equal(tabmenu.children.length, 2);

	const firstTabs = tabmenu.children[0].children.map(li => li.children[0]);
	assert.deepEqual(
		tabmenu.children[0].children.map(li => li.attributes.class),
		[ 'tabmenu-item-alpha active', 'tabmenu-item-beta' ]
	);
	assert.deepEqual(firstTabs.map(link => link.attributes.href), [
		'/admin/services/hub/alpha',
		'/admin/services/hub/beta'
	]);
	assert.equal(firstTabs[0].attributes['aria-current'], 'page');
	assert.ok(!('aria-current' in firstTabs[1].attributes));

	const secondTabs = tabmenu.children[1].children.map(li => li.children[0]);
	assert.deepEqual(
		tabmenu.children[1].children.map(li => li.attributes.class),
		[ 'tabmenu-item-delta active' ]
	);
	assert.deepEqual(secondTabs.map(link => link.attributes.href), [
		'/admin/services/hub/alpha/delta'
	]);
	assert.equal(secondTabs[0].attributes['aria-current'], 'page');

	assert.equal(tabmenu.style.display, '');
});

test('tab traversal without an active child still renders the tab level', () => {
	const tabmenu = makeElement('div', { id: 'tabmenu' });
	const menu = loadThemeScript({ elements: { '#tabmenu': tabmenu } });

	const tree = {
		name: 'root',
		children: {
			admin: {
				name: 'admin',
				children: {
					status: {
						name: 'status',
						children: {
							hub: {
								name: 'hub',
								children: {
									alpha: { title: 'Alpha', satisfied: true }
								}
							}
						}
					}
				}
			}
		}
	};

	menu.renderTabs(tree, ['admin', 'status', 'hub']);

	assert.equal(tabmenu.children.length, 1);
	assert.deepEqual(
		tabmenu.children[0].children.map(li => li.attributes.class),
		[ 'tabmenu-item-alpha' ]
	);
	assert.deepEqual(
		tabmenu.children[0].children.map(li => li.children[0].attributes.href),
		[ '/admin/status/hub/alpha' ]
	);
	assert.ok(!('aria-current' in tabmenu.children[0].children[0].children[0].attributes));
});

test('tab traversal returns without tabs for a short path', () => {
	const tabmenu = makeElement('div', { id: 'tabmenu' });
	const menu = loadThemeScript({ elements: { '#tabmenu': tabmenu } });

	const tree = {
		name: 'root',
		children: {
			admin: { name: 'admin', children: { status: { name: 'status', children: {} } } }
		}
	};

	menu.renderTabs(tree, ['admin', 'status']);

	assert.equal(tabmenu.children.length, 0);
	assert.ok(!tabmenu.style.display);
});

test('tab traversal returns without tabs when a segment is missing', () => {
	const tabmenu = makeElement('div', { id: 'tabmenu' });
	const menu = loadThemeScript({ elements: { '#tabmenu': tabmenu } });

	const tree = {
		name: 'root',
		children: {
			admin: { name: 'admin', children: { status: { name: 'status', children: {} } } }
		}
	};

	menu.renderTabs(tree, ['admin', 'missing', 'hub']);
	menu.renderTabs(tree, ['admin', 'status', 'missing']);

	assert.equal(tabmenu.children.length, 0);
	assert.ok(!tabmenu.style.display);
});
